import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

const schema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().min(1).optional(),
  relation: z.string().min(1).optional(),
  profession: z.string().optional().nullable(),
  altPhone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
})

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.GUARDIANS)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { id } = await params
  const guardian = await prisma.guardian.findUnique({
    where: { id, orgId },
    include: { studentGuardians: { include: { student: { include: { class: true, batch: true } } } } },
  })
  if (!guardian) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(guardian)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.GUARDIANS)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  const guardian = await prisma.guardian.update({ where: { id, orgId }, data: parsed.data })
  await logAction(userId, orgId, "UPDATE", "Guardian", guardian.id, guardian.name, getClientIp(req))
  return NextResponse.json(guardian)
}
