import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

const schema = z.object({ name: z.string().min(1), classId: z.number() })

export async function GET(req: Request) {
  const access = await requireOrgAccess(ROLES.EXAMS_READ)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { searchParams } = new URL(req.url)
  const classId = searchParams.get("classId")
  const subjects = await prisma.subject.findMany({
    where: classId ? { classId: Number(classId), orgId } : { orgId },
    include: { class: { select: { id: true, name: true } } },
    orderBy: { name: "asc" },
  })
  return NextResponse.json(subjects)
}

export async function POST(req: Request) {
  const access = await requireOrgAccess(ROLES.ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  try {
    const subject = await prisma.subject.create({ data: { ...parsed.data, orgId } })
    await logAction(userId, orgId, "CREATE", "Subject", String(subject.id), subject.name, getClientIp(req))
    return NextResponse.json(subject, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Subject already exists for this class" }, { status: 409 })
  }
}

export async function DELETE(req: Request) {
  const access = await requireOrgAccess(ROLES.ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  await prisma.subject.delete({ where: { id: Number(id), orgId } })
  await logAction(userId, orgId, "DELETE", "Subject", id, undefined, getClientIp(req))
  return NextResponse.json({ ok: true })
}
