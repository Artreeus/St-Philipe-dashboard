import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendAndLog, renderTemplate } from "@/lib/mimsms"
import { monthYearLabel } from "@/lib/receipt"
import { getOrgId } from "@/lib/org"

export async function POST(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const studentIds: string[] = body.studentIds ?? []

  if (!studentIds.length) {
    return NextResponse.json({ error: "No students selected" }, { status: 400 })
  }

  const template = await prisma.smsTemplate.findFirst({
    where: { name: "due_reminder", isActive: true, orgId },
  })
  const templateBody =
    template?.body ??
    "Dear {guardian_name}, {student_name} has an outstanding fee of BDT {due_amount} for {month_year}. Please pay by {due_date}. Contact: St. Philipe Academic."

  let sent = 0, failed = 0

  for (const studentId of studentIds) {
    const student = await prisma.student.findUnique({
      where: { id: studentId, orgId },
      include: {
        guardians: { include: { guardian: { select: { name: true, phone: true } } } },
        studentFees: {
          where: { status: { in: ["PENDING", "PARTIAL", "OVERDUE"] }, orgId },
          include: { payments: { select: { amount: true } } },
        },
      },
    })
    if (!student) continue

    const primaryGuardian =
      student.guardians.find(g => g.role === "FATHER")?.guardian ??
      student.guardians.find(g => g.role === "MOTHER")?.guardian ??
      student.guardians[0]?.guardian ?? null

    const phone = primaryGuardian?.phone ?? student.phone
    if (!phone) continue

    const totalDue = student.studentFees.reduce((sum, f) => {
      const paid = f.payments.reduce((ps, p) => ps + p.amount, 0)
      return sum + Math.max(0, f.amount - f.discount - paid)
    }, 0)

    if (totalDue <= 0) continue

    const firstFee = student.studentFees[0]
    const monthYear = firstFee ? monthYearLabel(firstFee.month, firstFee.year) : "outstanding"
    const dueDate = firstFee?.dueDate
      ? new Date(firstFee.dueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      : "as soon as possible"

    const message = renderTemplate(templateBody, {
      guardian_name: primaryGuardian?.name ?? "Guardian",
      student_name: student.name,
      due_amount: totalDue.toFixed(0),
      month_year: monthYear,
      due_date: dueDate,
    })

    await sendAndLog({ to: phone, message, studentId, orgId })
    sent++
  }

  return NextResponse.json({ sent, failed })
}
