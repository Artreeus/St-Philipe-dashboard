import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

const schema = z.object({ name: z.string().min(1).optional(), order: z.number().optional() })

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.ALL)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { id } = await params
  const cls = await prisma.class.findUnique({
    where: { id: Number(id), orgId },
    include: { batches: { include: { teacher: { select: { id: true, name: true } } } }, subjects: true },
  })
  if (!cls) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(cls)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  const cls = await prisma.class.update({ where: { id: Number(id), orgId }, data: parsed.data })
  await logAction(userId, orgId, "UPDATE", "Class", id, cls.name, getClientIp(req))
  return NextResponse.json(cls)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const students = await prisma.student.count({ where: { classId: Number(id), orgId } })
  if (students > 0) return NextResponse.json({ error: "Class has students" }, { status: 409 })
  await prisma.class.delete({ where: { id: Number(id), orgId } })
  await logAction(userId, orgId, "DELETE", "Class", id, undefined, getClientIp(req))
  return NextResponse.json({ ok: true })
}
