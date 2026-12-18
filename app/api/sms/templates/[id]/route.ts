import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

type Params = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.SMS)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const body = await req.json()
  const updated = await prisma.smsTemplate.update({
    where: { id: Number(id), orgId },
    data: {
      name: body.name,
      body: body.body,
      variables: body.variables ?? [],
      isActive: body.isActive ?? true,
    },
  })
  await logAction(userId, orgId, "UPDATE", "SmsTemplate", id, updated.name, getClientIp(req))
  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.SMS)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  await prisma.smsTemplate.delete({ where: { id: Number(id), orgId } })
  await logAction(userId, orgId, "DELETE", "SmsTemplate", id, undefined, getClientIp(req))
  return NextResponse.json({ ok: true })
}
