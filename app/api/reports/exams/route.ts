import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { gradeLabel } from "@/lib/grading"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const examId = searchParams.get("examId") ? Number(searchParams.get("examId")) : undefined

  if (!examId) {
    const exams = await prisma.exam.findMany({
      where: { status: { in: ["PUBLISHED", "ARCHIVED"] } },
      include: { class: { select: { name: true } }, batch: { select: { name: true } } },
      orderBy: { examDate: "desc" },
    })
    return NextResponse.json(exams)
  }

  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { class: true, batch: true },
  })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const marks = await prisma.mark.findMany({ where: { examId } })
  const total = marks.length
  const absent = marks.filter(m => m.isAbsent).length
  const scored = marks.filter(m => !m.isAbsent && m.obtainedMarks !== null)
  const passed = scored.filter(m => (m.obtainedMarks ?? 0) >= exam.passMarks).length
  const avgMarks = scored.length > 0
    ? (scored.reduce((s, m) => s + (m.obtainedMarks ?? 0), 0) / scored.length).toFixed(1)
    : "0.0"

  const gradeDist: Record<string, number> = {}
  for (const m of marks) {
    if (m.grade) {
      const label = gradeLabel(m.grade)
      gradeDist[label] = (gradeDist[label] ?? 0) + 1
    }
  }

  return NextResponse.json({
    exam,
    stats: {
      total, absent, scored: scored.length, passed,
      failed: scored.length - passed,
      passRate: scored.length > 0 ? ((passed / scored.length) * 100).toFixed(1) : "0.0",
      avgMarks,
      gradeDist,
    },
  })
}
