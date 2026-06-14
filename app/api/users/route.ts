import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { getOrgId } from "@/lib/org"
import bcrypt from "bcryptjs"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const users = await prisma.user.findMany({
    where: {
      orgId,
      role: { name: { not: "SUPER_ADMIN" } },
    },
    include: { role: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  })
  return NextResponse.json(users.map(u => ({ ...u, password: undefined })))
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const { name, email, password, roleId } = body
  if (!name || !email || !password || !roleId) {
    return NextResponse.json({ error: "name, email, password, roleId required" }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return NextResponse.json({ error: "Email already in use" }, { status: 409 })

  const hashed = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { name, email, password: hashed, roleId: Number(roleId), orgId },
    include: { role: { select: { id: true, name: true } } },
  })

  return NextResponse.json({ ...user, password: undefined }, { status: 201 })
}
