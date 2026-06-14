import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendAndLog, renderTemplate } from "@/lib/mimsms"
import { getOrgId } from "@/lib/org"

export async function POST(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const { target, classId, batchId, message, templateId } = body

  if (!message && !templateId) {
    return NextResponse.json({ error: "message or templateId required" }, { status: 400 })
  }

  let templateBody = message as string
  if (templateId && !message) {
    const tmpl = await prisma.smsTemplate.findUnique({ where: { id: Number(templateId), orgId } })
    templateBody = tmpl?.body ?? ""
  }

  const studentWhere: any = { isActive: true, orgId }
  if (target === "class" && classId) studentWhere.classId = Number(classId)
  if (target === "batch" && batchId) studentWhere.batchId = Number(batchId)

  const students = await prisma.student.findMany({
    where: studentWhere,
    include: {
      guardian: { select: { name: true, phone: true } },
      class: { select: { name: true } },
    },
  })

  let sent = 0, failed = 0

  for (const student of students) {
    const phone = student.guardian?.phone ?? student.phone
    if (!phone) continue

    const rendered = renderTemplate(templateBody, {
      student_name: student.name,
      guardian_name: student.guardian?.name ?? "Guardian",
      class_name: student.class.name,
    })

    await sendAndLog({ to: phone, message: rendered, studentId: student.id, orgId })
    sent++
  }

  return NextResponse.json({ sent, failed, total: students.length })
}
