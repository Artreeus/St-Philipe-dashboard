import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendAndLog, renderTemplate } from "@/lib/mimsms"
import { gradeLabel } from "@/lib/grading"

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params
  const examId = Number(id)
  const body = await req.json()
  const studentIds: string[] | undefined = body.studentIds

  const exam = await prisma.exam.findUnique({ where: { id: examId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Can only send SMS for published exams" }, { status: 400 })
  }

  const template = await prisma.smsTemplate.findFirst({
    where: { name: "exam_result", isActive: true },
  })
  const templateBody =
    template?.body ??
    "Dear {guardian_name}, {student_name} scored {obtained}/{total} ({percentage}%) in {exam_title}. Grade: {grade}. Result: {result}. - St. Philipe Academic"

  const marksWhere: any = { examId }
  if (studentIds?.length) marksWhere.studentId = { in: studentIds }

  const marks = await prisma.mark.findMany({
    where: marksWhere,
    include: {
      student: {
        include: { guardian: true },
      },
    },
  })

  let sent = 0, failed = 0

  for (const mark of marks) {
    const guardian = mark.student.guardian
    if (!guardian?.phone) continue

    const obtained = mark.isAbsent ? 0 : (mark.obtainedMarks ?? 0)
    const percentage = ((obtained / exam.totalMarks) * 100).toFixed(1)
    const passed = obtained >= exam.passMarks
    const grade = mark.grade ? gradeLabel(mark.grade) : "N/A"

    const message = renderTemplate(templateBody, {
      guardian_name: guardian.name,
      student_name: mark.student.name,
      obtained: String(mark.isAbsent ? "Absent" : obtained),
      total: String(exam.totalMarks),
      percentage,
      exam_title: exam.title,
      grade,
      result: mark.isAbsent ? "Absent" : passed ? "Passed" : "Failed",
    })

    await sendAndLog({
      to: guardian.phone,
      message,
      studentId: mark.studentId,
      examId,
    })

    sent++
  }

  return NextResponse.json({ sent, failed })
}
