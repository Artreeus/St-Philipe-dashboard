import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const exam = await prisma.exam.findUnique({ where: { id: Number(id), orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Only PUBLISHED exams can be archived" }, { status: 400 })
  }
  await prisma.exam.update({ where: { id: Number(id), orgId }, data: { status: "ARCHIVED" } })
  return NextResponse.json({ ok: true })
}
