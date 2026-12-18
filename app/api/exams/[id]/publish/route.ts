import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"
import { recomputeRanks } from "@/lib/grading"

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.EXAMS_WRITE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const examId = Number(id)

  const exam = await prisma.exam.findUnique({ where: { id: examId, orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "DRAFT") {
    return NextResponse.json({ error: "Only DRAFT exams can be published" }, { status: 400 })
  }

  await recomputeRanks(examId)
  await prisma.exam.update({ where: { id: examId }, data: { status: "PUBLISHED" } })
  await logAction(userId, orgId, "PUBLISH", "Exam", id, exam.title, getClientIp(req))

  return NextResponse.json({ ok: true })
}
