import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { ACTIVE_ORG_COOKIE, activeOrgCookieOptions, userHasOrgAccess } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { role, isMultiOrg, id: userId } = session.user
  if (role !== "SUPER_ADMIN" && !isMultiOrg) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const org = await prisma.organization.findUnique({ where: { id }, select: { id: true } })
  if (!org) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (role !== "SUPER_ADMIN") {
    const allowed = await userHasOrgAccess(userId, id)
    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set(ACTIVE_ORG_COOKIE, id, activeOrgCookieOptions(60 * 60 * 8)) // 8 hours
  return res
}
