import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"
import { z } from "zod"

type Params = { params: Promise<{ id: string }> }

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and hyphens only").optional(),
  isActive: z.boolean().optional(),
})

export async function GET(_req: NextRequest, { params }: Params) {
  const access = await requireRole(ROLES.SUPER_ADMIN)
  if (access.error) return access.error

  const { id } = await params
  const org = await prisma.organization.findUnique({
    where: { id },
    include: { _count: { select: { users: true, students: true, classes: true } } },
  })
  if (!org) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(org)
}

export async function PUT(req: NextRequest, { params }: Params) {
  const access = await requireRole(ROLES.SUPER_ADMIN)
  if (access.error) return access.error

  const { id } = await params
  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  if (parsed.data.slug) {
    const existing = await prisma.organization.findUnique({ where: { slug: parsed.data.slug } })
    if (existing && existing.id !== id) {
      return NextResponse.json({ error: "An organization with this slug already exists" }, { status: 409 })
    }
  }

  const org = await prisma.organization.update({
    where: { id },
    data: parsed.data,
  })
  await logAction(access.userId, org.id, "UPDATE", "Organization", org.id, org.name, getClientIp(req))
  return NextResponse.json(org)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const access = await requireRole(ROLES.SUPER_ADMIN)
  if (access.error) return access.error

  const { id } = await params
  const counts = await prisma.organization.findUnique({
    where: { id },
    include: { _count: { select: { students: true, users: true } } },
  })
  if (!counts) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (counts._count.students > 0 || counts._count.users > 0) {
    return NextResponse.json(
      { error: "Cannot delete an organization that has students or users. Remove them first." },
      { status: 409 }
    )
  }

  await prisma.organization.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
