import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

type Params = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.SUPER_ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const body = await req.json()
  const updated = await prisma.user.update({
    where: { id, orgId },
    data: {
      name: body.name,
      roleId: body.roleId ? Number(body.roleId) : undefined,
      isActive: body.isActive,
      phone: body.phone !== undefined ? (body.phone || null) : undefined,
    },
    include: { role: { select: { id: true, name: true } } },
  })
  await logAction(userId, orgId, "UPDATE", "User", updated.id, `${updated.email} (${updated.role.name})`, getClientIp(req))
  return NextResponse.json({ ...updated, password: undefined })
}
