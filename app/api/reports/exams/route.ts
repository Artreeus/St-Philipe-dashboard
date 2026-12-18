import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, ROLES } from "@/lib/authz"

export async function GET(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.REPORTS)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { searchParams } = req.nextUrl
  const examId = searchParams.get("examId") ? Number(searchParams.get("examId")) : undefined

  if (!examId) {
    const exams = await prisma.exam.findMany({
      where: { status: { in: ["PUBLISHED", "ARCHIVED"] }, orgId },
      include: { class: { select: { name: true } }, batch: { select: { name: true } } },
      orderBy: { examDate: "desc" },
    })
    return NextResponse.json(exams)
  }

  const exam = await prisma.exam.findUnique({
    where: { id: examId, orgId },
    include: { class: true, batch: true },
  })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const marks = await prisma.mark.findMany({ where: { examId } })
  const total = marks.length
  const absent = marks.filter(m => m.isAbsent).length
  const scored = marks.filter(m => !m.isAbsent && m.obtainedMarks !== null)
  const percentages = scored.map(mark => ((mark.obtainedMarks ?? 0) / exam.totalMarks) * 100)
  const passed = percentages.filter(percentage => percentage >= 33).length
  const failed = percentages.length - passed
  const gradeDist = { "A+": 0, A: 0, "A-": 0, B: 0, C: 0, D: 0, F: 0 }

  for (const percentage of percentages) {
    const grade: keyof typeof gradeDist = percentage >= 80 ? "A+"
      : percentage >= 70 ? "A"
      : percentage >= 60 ? "A-"
      : percentage >= 50 ? "B"
      : percentage >= 40 ? "C"
      : percentage >= 33 ? "D"
      : "F"
    gradeDist[grade]++
  }

  const avgMarks = scored.length > 0
    ? (scored.reduce((s, m) => s + (m.obtainedMarks ?? 0), 0) / scored.length).toFixed(1)
    : "0.0"
  const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : "0.0"

  return NextResponse.json({
    exam,
    total,
    absent,
    scored: scored.length,
    passed,
    failed,
    passRate,
    gradeDist,
    avgMarks,
    totalMarks: exam.totalMarks,
  })
}
