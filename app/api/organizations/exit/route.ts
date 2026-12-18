import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { ACTIVE_ORG_COOKIE, activeOrgCookieOptions } from "@/lib/org"

export async function POST() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (session.user.role !== "SUPER_ADMIN" && !session.user.isMultiOrg) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set(ACTIVE_ORG_COOKIE, "", activeOrgCookieOptions(0))
  return res
}
