import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

export async function GET(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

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
  const avgMarks = scored.length > 0
    ? (scored.reduce((s, m) => s + (m.obtainedMarks ?? 0), 0) / scored.length).toFixed(1)
    : "0.0"

  return NextResponse.json({
    exam,
    stats: { total, absent, scored: scored.length, avgMarks },
  })
}
