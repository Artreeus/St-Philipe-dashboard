import { NextResponse } from "next/server"
import { auth } from "@/auth"

export async function POST() {
  const session = await auth()
  if (session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set("active-org-id", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
  return res
}
