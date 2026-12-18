import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"
import { sendExamTeacherReminder } from "@/lib/examReminder"

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.SMS)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const examId = Number(id)

  // Ensure the exam belongs to the active org before sending.
  const exam = await prisma.exam.findUnique({ where: { id: examId, orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const outcome = await sendExamTeacherReminder(examId)
  if (!outcome.ok) return NextResponse.json({ error: outcome.reason }, { status: 400 })

  await logAction(userId, orgId, "SEND_REMINDER_SMS", "Exam", id, `${outcome.recipients?.length ?? 0} recipients`, getClientIp(req))
  return NextResponse.json({ ok: true, recipients: outcome.recipients })
}
