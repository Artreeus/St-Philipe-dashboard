import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendExamTeacherReminder } from "@/lib/examReminder"

export const dynamic = "force-dynamic"

/**
 * Daily cron (configured in vercel.json) that notifies batch teachers about
 * exams happening *tomorrow*. Runs across all organizations. Vercel attaches
 * `Authorization: Bearer <CRON_SECRET>` automatically when CRON_SECRET is set.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Tomorrow's UTC window [start, end). Exam dates are stored at UTC midnight.
  const now = new Date()
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1))
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 2))

  const exams = await prisma.exam.findMany({
    where: {
      examDate: { gte: start, lt: end },
      status: { in: ["DRAFT", "PUBLISHED"] },
      reminderSmsAt: null,
      batchId: { not: null },
    },
    select: { id: true },
  })

  const results = []
  for (const e of exams) {
    const outcome = await sendExamTeacherReminder(e.id)
    results.push({ examId: e.id, ...outcome })
  }

  const sent = results.filter(r => r.ok).length
  return NextResponse.json({ window: { start, end }, checked: exams.length, sent, results })
}
