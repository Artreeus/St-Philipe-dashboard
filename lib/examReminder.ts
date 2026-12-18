import { prisma } from "./prisma"
import { sendSms, renderTemplate } from "./mimsms"

const DEFAULT_REMINDER =
  "Reminder: {exam_title} ({exam_type}) for {class_name}{batch_name} is tomorrow ({exam_date}). Total marks: {total_marks}. - St. Philipe Academic"

const TYPE_LABELS: Record<string, string> = {
  WEEKLY: "Weekly", MONTHLY: "Monthly", MODEL_TEST: "Model Test",
  SUBJECT_TEST: "Subject Test", FINAL: "Final",
}

export interface ReminderOutcome {
  ok: boolean
  reason?: string
  recipients?: string[]
}

/**
 * Send "exam is tomorrow" reminder SMS to:
 *   1. All SUPER_ADMIN / ADMIN users of the org who have a phone number
 *   2. The batch teacher (if this exam is tied to a batch)
 *
 * Stamps Exam.reminderSmsAt when at least one message is sent successfully.
 */
export async function sendExamReminders(examId: number): Promise<ReminderOutcome> {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: {
      class: { select: { name: true } },
      batch: { include: { teacher: { select: { name: true, phone: true } } } },
    },
  })
  if (!exam) return { ok: false, reason: "Exam not found" }

  const template = await prisma.smsTemplate.findFirst({
    where: { name: "exam_teacher_reminder", isActive: true, orgId: exam.orgId },
  })

  const vars = {
    exam_title: exam.title,
    exam_type: TYPE_LABELS[exam.type] ?? exam.type,
    class_name: exam.class.name,
    batch_name: exam.batch ? ` (${exam.batch.name})` : "",
    exam_date: new Date(exam.examDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    total_marks: String(exam.totalMarks),
    teacher_name: exam.batch?.teacher?.name ?? "",
  }

  const message = renderTemplate(template?.body ?? DEFAULT_REMINDER, vars)

  // Collect all recipients: admins + batch teacher (deduplicated)
  const phones = new Set<string>()

  // Org admins (primary + multi-org ADMIN) and SUPER_ADMIN (unscoped or assigned to this org)
  const admins = await prisma.user.findMany({
    where: {
      isActive: true,
      phone: { not: null },
      OR: [
        {
          role: { name: "SUPER_ADMIN" },
          OR: [
            { orgId: null },
            { orgId: exam.orgId },
            { extraOrgs: { some: { orgId: exam.orgId } } },
          ],
        },
        {
          role: { name: "ADMIN" },
          OR: [
            { orgId: exam.orgId },
            { extraOrgs: { some: { orgId: exam.orgId } } },
          ],
        },
      ],
    },
    select: { phone: true },
  })
  admins.forEach(a => { if (a.phone) phones.add(a.phone) })

  // Batch teacher (if applicable)
  const teacher = exam.batch?.teacher
  if (teacher?.phone) phones.add(teacher.phone)

  if (phones.size === 0) return { ok: false, reason: "No recipients with phone numbers found" }

  const recipients = [...phones]
  const result = await sendSms(recipients, message)

  // Log one entry per recipient
  await Promise.all(
    recipients.map(phone =>
      prisma.smsLog.create({
        data: {
          recipient: phone,
          message,
          examId: exam.id,
          orgId: exam.orgId,
          status: result.success ? "SENT" : "FAILED",
          mimsmsMessageId: result.messageId ?? null,
          sentAt: result.success ? new Date() : null,
          failureReason: result.error ?? null,
        },
      })
    )
  )

  if (!result.success) return { ok: false, reason: result.error ?? "SMS send failed", recipients }

  await prisma.exam.update({ where: { id: exam.id }, data: { reminderSmsAt: new Date() } })
  return { ok: true, recipients }
}

// Keep old export for any manual /remind API that calls it by the old name
export { sendExamReminders as sendExamTeacherReminder }
