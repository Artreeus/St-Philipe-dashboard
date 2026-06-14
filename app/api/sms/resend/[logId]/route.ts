import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendSms } from "@/lib/mimsms"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ logId: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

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

  return NextResponse.json({ ok: true, success: result.success })
}
