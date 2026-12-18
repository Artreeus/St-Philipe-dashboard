import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"
import { sendSms, renderTemplate } from "@/lib/mimsms"

const DEFAULT_BODY =
  "Dear {guardian_name}, {student_name} has been successfully admitted to {class_name}. Student ID: {student_id}. Welcome to St. Philipe Academic!"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.SMS)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const student = await prisma.student.findUnique({
    where: { id, orgId },
    include: {
      class: { select: { name: true } },
      guardians: { include: { guardian: { select: { name: true, phone: true } } } },
    },
  })
  if (!student) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const primaryGuardian =
    student.guardians.find(g => g.role === "FATHER")?.guardian ??
    student.guardians.find(g => g.role === "MOTHER")?.guardian ??
    student.guardians[0]?.guardian ?? null

  const recipient = student.phone || primaryGuardian?.phone || null
  if (!recipient) {
    return NextResponse.json({ error: "No phone number on file for this student or guardian" }, { status: 400 })
  }

  const template = await prisma.smsTemplate.findFirst({
    where: { name: "admission_confirm", isActive: true, orgId },
  })
  const message = renderTemplate(template?.body ?? DEFAULT_BODY, {
    guardian_name: primaryGuardian?.name ?? "Guardian",
    student_name: student.name,
    class_name: student.class.name,
    student_id: student.studentId,
  })

  const result = await sendSms([recipient], message)

  await prisma.smsLog.create({
    data: {
      recipient,
      message,
      studentId: student.id,
      orgId,
      status: result.success ? "SENT" : "FAILED",
      mimsmsMessageId: result.messageId ?? null,
      sentAt: result.success ? new Date() : null,
      failureReason: result.error ?? null,
    },
  })

  if (!result.success) {
    return NextResponse.json({ error: result.error ?? "Failed to send SMS" }, { status: 502 })
  }

  const sentAt = new Date()
  await prisma.student.update({ where: { id: student.id, orgId }, data: { enrollmentSmsAt: sentAt } })
  await logAction(userId, orgId, "SEND_ENROLL_SMS", "Student", student.id, recipient, getClientIp(req))

  return NextResponse.json({ sent: true, sentAt, recipient })
}
