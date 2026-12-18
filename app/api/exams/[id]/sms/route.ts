import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendAndLog, renderTemplate } from "@/lib/mimsms"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.SMS)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const examId = Number(id)
  const body = await req.json()
  const studentIds: string[] | undefined = body.studentIds

  const exam = await prisma.exam.findUnique({ where: { id: examId, orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Can only send SMS for published exams" }, { status: 400 })
  }

  const template = await prisma.smsTemplate.findFirst({
    where: { name: "exam_result", isActive: true, orgId },
  })
  const templateBody =
    template?.body ??
    "Dear {guardian_name}, {student_name} scored {obtained}/{total} ({percentage}%) in {exam_title}. Grade: {grade}. Result: {result}. - St. Philipe Academic"

  const marksWhere: any = { examId, exam: { orgId } }
  if (studentIds?.length) marksWhere.studentId = { in: studentIds }

  const marks = await prisma.mark.findMany({
    where: marksWhere,
    include: {
      student: {
        include: { guardians: { include: { guardian: { select: { name: true, phone: true } } } } },
      },
    },
  })

  let sent = 0, failed = 0

  for (const mark of marks) {
    const primaryGuardian =
      mark.student.guardians.find(g => g.role === "FATHER")?.guardian ??
      mark.student.guardians.find(g => g.role === "MOTHER")?.guardian ??
      mark.student.guardians[0]?.guardian ?? null

    const phone = primaryGuardian?.phone ?? mark.student.phone
    if (!phone) continue

    const obtained = mark.isAbsent ? 0 : (mark.obtainedMarks ?? 0)
    const percentage = ((obtained / exam.totalMarks) * 100).toFixed(1)

    const message = renderTemplate(templateBody, {
      guardian_name: primaryGuardian?.name ?? "Guardian",
      student_name: mark.student.name,
      obtained: String(mark.isAbsent ? "Absent" : obtained),
      total: String(exam.totalMarks),
      percentage,
      exam_title: exam.title,
    })

    await sendAndLog({ to: phone, message, studentId: mark.studentId, examId, orgId })
    sent++
  }

  await logAction(userId, orgId, "SEND_RESULT_SMS", "Exam", id, `sent=${sent}`, getClientIp(req))
  return NextResponse.json({ sent, failed })
}
