import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendSms } from "@/lib/mimsms"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

type Params = { params: Promise<{ logId: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.SMS)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { logId } = await params
  const log = await prisma.smsLog.findUnique({ where: { id: Number(logId), orgId } })
  if (!log) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const result = await sendSms([log.recipient], log.message)

  await prisma.smsLog.create({
    data: {
      recipient: log.recipient,
      message: log.message,
      studentId: log.studentId,
      examId: log.examId,
      orgId,
      status: result.success ? "SENT" : "FAILED",
      mimsmsMessageId: result.messageId ?? null,
      sentAt: result.success ? new Date() : null,
      failureReason: result.error ?? null,
    },
  })

  await logAction(userId, orgId, "RESEND_SMS", "SmsLog", logId, log.recipient, getClientIp(req))
  return NextResponse.json({ ok: true, success: result.success })
}
