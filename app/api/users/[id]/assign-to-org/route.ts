import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id: userId } = await params

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, orgId: true } })
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  if (user.orgId === orgId) {
    return NextResponse.json({ error: "User already belongs to this organization" }, { status: 409 })
  }

  const existing = await prisma.userOrganization.findUnique({
    where: { userId_orgId: { userId, orgId } },
  })
  if (existing) {
    return NextResponse.json({ error: "User is already assigned to this organization" }, { status: 409 })
  }

  await prisma.userOrganization.create({ data: { userId, orgId } })
  return NextResponse.json({ ok: true }, { status: 201 })
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id: userId } = await params

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { orgId: true } })
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  if (user.orgId === orgId) {
    return NextResponse.json(
      { error: "Cannot remove a user from their primary organization. Change their primary org first." },
      { status: 409 }
    )
  }

  await prisma.userOrganization.delete({ where: { userId_orgId: { userId, orgId } } })
  return NextResponse.json({ ok: true })
}
