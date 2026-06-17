import { prisma } from "./prisma"
import { sendSms, renderTemplate } from "./mimsms"

const DEFAULT_TEACHER_REMINDER =
  "Reminder: {exam_title} ({exam_type}) for {class_name}{batch_name} is on {exam_date}. Total marks: {total_marks}. - St. Philipe Academic"

const TYPE_LABELS: Record<string, string> = {
  WEEKLY: "Weekly", MONTHLY: "Monthly", MODEL_TEST: "Model Test",
  SUBJECT_TEST: "Subject Test", FINAL: "Final",
}

export interface ReminderOutcome {
  ok: boolean
  reason?: string
  recipient?: string
}

/**
 * Send the "exam is tomorrow" reminder SMS to the batch teacher and stamp
 * Exam.reminderSmsAt. Used by both the manual button and the daily cron.
 * Class-wide exams (no batch) have no single teacher, so they are skipped.
 */
export async function sendExamTeacherReminder(examId: number): Promise<ReminderOutcome> {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: {
      class: { select: { name: true } },
      batch: { include: { teacher: { select: { name: true, phone: true } } } },
    },
  })

  if (!exam) return { ok: false, reason: "Exam not found" }
  if (!exam.batch) return { ok: false, reason: "Exam covers an entire class (no batch teacher to notify)" }
  const teacher = exam.batch.teacher
  if (!teacher) return { ok: false, reason: "This batch has no assigned teacher" }
  if (!teacher.phone) return { ok: false, reason: `${teacher.name} has no phone number on file` }

  const template = await prisma.smsTemplate.findFirst({
    where: { name: "exam_teacher_reminder", isActive: true, orgId: exam.orgId },
  })

  const message = renderTemplate(template?.body ?? DEFAULT_TEACHER_REMINDER, {
    teacher_name: teacher.name,
    exam_title: exam.title,
    exam_type: TYPE_LABELS[exam.type] ?? exam.type,
    class_name: exam.class.name,
    batch_name: ` (${exam.batch.name})`,
    exam_date: new Date(exam.examDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    total_marks: String(exam.totalMarks),
  })

  const result = await sendSms([teacher.phone], message)

  await prisma.smsLog.create({
    data: {
      recipient: teacher.phone,
      message,
      examId: exam.id,
      orgId: exam.orgId,
      status: result.success ? "SENT" : "FAILED",
      mimsmsMessageId: result.messageId ?? null,
      sentAt: result.success ? new Date() : null,
      failureReason: result.error ?? null,
    },
  })

  if (!result.success) return { ok: false, reason: result.error ?? "SMS send failed", recipient: teacher.phone }

  await prisma.exam.update({ where: { id: exam.id }, data: { reminderSmsAt: new Date() } })
  return { ok: true, recipient: teacher.phone }
}
