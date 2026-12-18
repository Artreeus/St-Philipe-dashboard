import { prisma } from "./prisma"

const API_KEY = process.env.MIMSMS_API_KEY ?? ""
const API_SECRET = process.env.MIMSMS_API_SECRET ?? ""
const API_BASE = "https://mimsms.com/api/send"

export interface SmsResult {
  success: boolean
  messageId?: string
  error?: string
}

export async function sendSms(to: string[], message: string): Promise<SmsResult> {
  if (!API_KEY || !API_SECRET) {
    return { success: false, error: "MiMSMS credentials not configured" }
  }

  const reqId = `SP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const msisdn = to.join(",")

  try {
    const url = new URL(API_BASE)
    url.searchParams.set("api_key", API_KEY)
    url.searchParams.set("api_secret", API_SECRET)
    url.searchParams.set("req_id", reqId)
    url.searchParams.set("msisdn", msisdn)
    url.searchParams.set("sms", message)
    url.searchParams.set("type", "0")

    const res = await fetch(url.toString())
    const data = await res.json()

    if (data.status === "success" || data.status === "0") {
      return { success: true, messageId: data.message_id ?? reqId }
    }
    return { success: false, error: data.message ?? "Unknown error from MiMSMS" }
  } catch (err) {
    const raw = err instanceof Error ? err.message : "SMS request failed"
    const sanitized = raw
      .replaceAll(API_KEY, "[REDACTED]")
      .replaceAll(API_SECRET, "[REDACTED]")
    return { success: false, error: sanitized }
  }
}

export function renderTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `{${key}}`)
}

export async function sendAndLog(opts: {
  to: string
  message: string
  studentId?: string
  examId?: number
  orgId: string
}): Promise<void> {
  const result = await sendSms([opts.to], opts.message)

  await prisma.smsLog.create({
    data: {
      recipient: opts.to,
      message: opts.message,
      studentId: opts.studentId ?? null,
      examId: opts.examId ?? null,
      orgId: opts.orgId,
      status: result.success ? "SENT" : "FAILED",
      mimsmsMessageId: result.messageId ?? null,
      sentAt: result.success ? new Date() : null,
      failureReason: result.error ?? null,
    },
  })
}
