import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

const schema = z.object({
  name: z.string().min(1).optional(),
  teacherId: z.string().optional().nullable(),
  room: z.string().optional().nullable(),
  days: z.array(z.string()).optional(),
  timeStart: z.string().optional().nullable(),
  timeEnd: z.string().optional().nullable(),
  capacity: z.number().optional().nullable(),
  isActive: z.boolean().optional(),
})

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  const batch = await prisma.batch.update({ where: { id: Number(id), orgId }, data: parsed.data })
  await logAction(userId, orgId, "UPDATE", "Batch", id, batch.name, getClientIp(req))
  return NextResponse.json(batch)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const students = await prisma.student.count({ where: { batchId: Number(id), orgId } })
  if (students > 0) return NextResponse.json({ error: "Batch has students" }, { status: 409 })
  await prisma.batch.delete({ where: { id: Number(id), orgId } })
  await logAction(userId, orgId, "DELETE", "Batch", id, undefined, getClientIp(req))
  return NextResponse.json({ ok: true })
}
