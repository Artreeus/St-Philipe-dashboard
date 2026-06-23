import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"
import { sendExamTeacherReminder } from "@/lib/examReminder"

type Params = { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const examId = Number(id)

  // Ensure the exam belongs to the active org before sending.
  const exam = await prisma.exam.findUnique({ where: { id: examId, orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const outcome = await sendExamTeacherReminder(examId)
  if (!outcome.ok) return NextResponse.json({ error: outcome.reason }, { status: 400 })

  return NextResponse.json({ ok: true, recipients: outcome.recipients })
}
