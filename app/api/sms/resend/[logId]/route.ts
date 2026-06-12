import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendSms } from "@/lib/mimsms"

type Params = { params: Promise<{ logId: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const { logId } = await params
  const log = await prisma.smsLog.findUnique({ where: { id: Number(logId) } })
  if (!log) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const result = await sendSms([log.recipient], log.message)

  await prisma.smsLog.create({
    data: {
      recipient: log.recipient,
      message: log.message,
      studentId: log.studentId,
      examId: log.examId,
      status: result.success ? "SENT" : "FAILED",
      mimsmsMessageId: result.messageId ?? null,
      sentAt: result.success ? new Date() : null,
      failureReason: result.error ?? null,
    },
  })

  return NextResponse.json({ ok: true, success: result.success })
}
