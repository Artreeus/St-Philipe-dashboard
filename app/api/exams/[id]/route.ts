import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const exam = await prisma.exam.findUnique({
    where: { id: Number(id) },
    include: {
      class: true,
      batch: true,
      createdBy: { select: { name: true } },
      _count: {
        select: {
          marks: true,
          smsLogs: true,
        },
      },
    },
  })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(exam)
}

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = await params
  const exam = await prisma.exam.findUnique({ where: { id: Number(id) } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "DRAFT") {
    return NextResponse.json({ error: "Only DRAFT exams can be edited" }, { status: 400 })
  }

  const body = await req.json()
  const updated = await prisma.exam.update({
    where: { id: Number(id) },
    data: {
      title: body.title,
      type: body.type,
      examDate: body.examDate ? new Date(body.examDate) : undefined,
      totalMarks: body.totalMarks ? Number(body.totalMarks) : undefined,
      passMarks: body.passMarks ? Number(body.passMarks) : undefined,
    },
  })
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const exam = await prisma.exam.findUnique({ where: { id: Number(id) } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "DRAFT") {
    return NextResponse.json({ error: "Only DRAFT exams can be deleted" }, { status: 400 })
  }
  await prisma.exam.delete({ where: { id: Number(id) } })
  return NextResponse.json({ ok: true })
}
