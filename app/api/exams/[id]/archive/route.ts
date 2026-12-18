import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const exam = await prisma.exam.findUnique({ where: { id: Number(id), orgId } })
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (exam.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Only PUBLISHED exams can be archived" }, { status: 400 })
  }
  await prisma.exam.update({ where: { id: Number(id), orgId }, data: { status: "ARCHIVED" } })
  await logAction(userId, orgId, "ARCHIVE", "Exam", id, exam.title, getClientIp(req))
  return NextResponse.json({ ok: true })
}
