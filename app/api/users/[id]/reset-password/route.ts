import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"
import bcrypt from "bcryptjs"

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const access = await requireOrgAccess(ROLES.SUPER_ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const body = await req.json()
  if (!body.password || body.password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 })
  }
  const hashed = await bcrypt.hash(body.password, 12)
  await prisma.user.update({ where: { id, orgId }, data: { password: hashed } })
  await logAction(userId, orgId, "RESET_PASSWORD", "User", id, undefined, getClientIp(req))
  return NextResponse.json({ ok: true })
}
