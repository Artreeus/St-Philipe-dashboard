import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { getOrgId } from "@/lib/org"
import bcrypt from "bcryptjs"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  // ?mode=available → return all users NOT already in this org (for assign-to-org modal)
  const mode = req.nextUrl.searchParams.get("mode")
  if (mode === "available" && session.user.role === "SUPER_ADMIN") {
    const users = await prisma.user.findMany({
      where: {
        role: { name: { not: "SUPER_ADMIN" } },
        // Exclude users already in this org (primary or extra)
        NOT: {
          OR: [
            { orgId },
            { extraOrgs: { some: { orgId } } },
          ],
        },
      },
      include: {
        role: { select: { id: true, name: true } },
        org: { select: { name: true } },
      },
      orderBy: { name: "asc" },
    })
    return NextResponse.json(users.map(u => ({ ...u, password: undefined })))
  }

  // Default: list users in current org (primary + extra)
  const users = await prisma.user.findMany({
    where: {
      role: { name: { not: "SUPER_ADMIN" } },
      OR: [
        { orgId },
        { extraOrgs: { some: { orgId } } },
      ],
    },
    include: {
      role: { select: { id: true, name: true } },
      extraOrgs: { where: { orgId }, select: { orgId: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(
    users.map(u => ({
      ...u,
      password: undefined,
      isExtra: u.orgId !== orgId,
    }))
  )
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const { name, email, password, roleId, phone } = body
  if (!name || !email || !password || !roleId) {
    return NextResponse.json({ error: "name, email, password, roleId required" }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return NextResponse.json({ error: "Email already in use" }, { status: 409 })

  const hashed = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { name, email, password: hashed, roleId: Number(roleId), orgId, phone: phone || null },
    include: { role: { select: { id: true, name: true } } },
  })

  return NextResponse.json({ ...user, password: undefined, isExtra: false }, { status: 201 })
}
