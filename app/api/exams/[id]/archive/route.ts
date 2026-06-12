import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const exam = await prisma.exam.findUnique({ where: { id: Number(id) } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Only PUBLISHED exams can be archived" }, { status: 400 })
  }
  await prisma.exam.update({ where: { id: Number(id) }, data: { status: "ARCHIVED" } })
  return NextResponse.json({ ok: true })
}
