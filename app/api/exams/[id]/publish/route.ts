import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const examId = Number(id)

  const exam = await prisma.exam.findUnique({
    where: { id: examId, orgId },
    include: { marks: true },
  })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "DRAFT") {
    return NextResponse.json({ error: "Only DRAFT exams can be published" }, { status: 400 })
  }

  // Assign ranks by score (highest first), absent students get no rank
  const scoredMarks = exam.marks
    .filter(m => !m.isAbsent && m.obtainedMarks !== null)
    .sort((a, b) => (b.obtainedMarks ?? 0) - (a.obtainedMarks ?? 0))

  const updates = exam.marks.map(m => {
    const rankPos = scoredMarks.findIndex(s => s.id === m.id)
    const rank = rankPos >= 0 ? rankPos + 1 : null
    return prisma.mark.update({ where: { id: m.id }, data: { rank } })
  })

  await prisma.$transaction([
    ...updates,
    prisma.exam.update({ where: { id: examId }, data: { status: "PUBLISHED" } }),
  ])

  return NextResponse.json({ ok: true })
}
