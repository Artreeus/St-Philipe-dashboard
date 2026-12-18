import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"
import { recomputeRanks } from "@/lib/grading"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.EXAMS_READ)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { id } = await params
  const marks = await prisma.mark.findMany({
    where: { examId: Number(id), exam: { orgId } },
    include: {
      student: {
        select: {
          id: true,
          studentId: true,
          name: true,
          photoUrl: true,
          roll: true,
        },
      },
    },
    orderBy: [{ student: { roll: "asc" } }, { student: { name: "asc" } }],
  })
  return NextResponse.json(marks)
}

export async function PUT(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.EXAMS_WRITE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const exam = await prisma.exam.findUnique({ where: { id: Number(id), orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status === "ARCHIVED") {
    return NextResponse.json({ error: "Cannot edit archived exam" }, { status: 400 })
  }

  const body: Array<{
    studentId: string
    obtainedMarks?: number | null
    isAbsent?: boolean
    isRetake?: boolean
    remarks?: string
  }> = await req.json()

  const ops = body.map(entry => {
    const absent = entry.isAbsent ?? false
    const obtained = absent ? null : (entry.obtainedMarks ?? null)

    return prisma.mark.upsert({
      where: { examId_studentId: { examId: Number(id), studentId: entry.studentId } },
      update: {
        obtainedMarks: obtained,
        isAbsent: absent,
        isRetake: entry.isRetake ?? false,
        remarks: entry.remarks ?? null,
      },
      create: {
        examId: Number(id),
        studentId: entry.studentId,
        obtainedMarks: obtained,
        isAbsent: absent,
        isRetake: entry.isRetake ?? false,
        remarks: entry.remarks ?? null,
      },
    })
  })

  await prisma.$transaction(ops)

  // On a published exam, rewriting marks must keep ranks in sync.
  if (exam.status === "PUBLISHED") {
    await recomputeRanks(Number(id))
  }

  await logAction(userId, orgId, "UPDATE_MARKS", "Exam", id, `${body.length} entries`, getClientIp(req))
  return NextResponse.json({ ok: true, reranked: exam.status === "PUBLISHED" })
}
