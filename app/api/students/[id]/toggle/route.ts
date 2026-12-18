import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.STUDENTS_WRITE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const student = await prisma.student.findUnique({ where: { id, orgId } })
  if (!student) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const updated = await prisma.student.update({
    where: { id, orgId },
    data: { isActive: !student.isActive },
  })
  await logAction(userId, orgId, updated.isActive ? "RESTORE" : "ARCHIVE", "Student", id, student.studentId, getClientIp(req))
  return NextResponse.json({ isActive: updated.isActive })
}
