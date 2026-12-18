import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.EXAMS_READ)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { id } = await params
  const exam = await prisma.exam.findUnique({
    where: { id: Number(id), orgId },
    include: {
      class: true,
      batch: true,
      createdBy: { select: { name: true } },
      _count: {
        select: {
          marks: true,
          smsLogs: true,
        },
      },
    },
  })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(exam)
}

export async function PUT(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.EXAMS_WRITE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const exam = await prisma.exam.findUnique({ where: { id: Number(id), orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "DRAFT") {
    return NextResponse.json({ error: "Only DRAFT exams can be edited" }, { status: 400 })
  }

  const body = await req.json()
  const updated = await prisma.exam.update({
    where: { id: Number(id), orgId },
    data: {
      title: body.title,
      type: body.type,
      examDate: body.examDate ? new Date(body.examDate) : undefined,
      totalMarks: body.totalMarks ? Number(body.totalMarks) : undefined,
    },
  })
  await logAction(userId, orgId, "UPDATE", "Exam", id, updated.title, getClientIp(req))
  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.EXAMS_WRITE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const exam = await prisma.exam.findUnique({ where: { id: Number(id), orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })

  await prisma.exam.delete({ where: { id: Number(id), orgId } })
  await logAction(userId, orgId, "DELETE", "Exam", id, exam.title, getClientIp(req))
  return NextResponse.json({ ok: true })
}
