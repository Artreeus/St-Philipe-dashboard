import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"
import { recomputeRanks } from "@/lib/grading"

type Params = { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const examId = Number(id)

  const exam = await prisma.exam.findUnique({ where: { id: examId, orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "DRAFT") {
    return NextResponse.json({ error: "Only DRAFT exams can be published" }, { status: 400 })
  }

  await recomputeRanks(examId)
  await prisma.exam.update({ where: { id: examId }, data: { status: "PUBLISHED" } })

  return NextResponse.json({ ok: true })
}
