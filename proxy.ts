import { auth } from "@/auth"
import { NextResponse } from "next/server"
import type { RoleName } from "@prisma/client"

const ROLE_ROUTES: Record<string, RoleName[]> = {
  "/dashboard/fees":       ["SUPER_ADMIN", "ACCOUNTANT"],
  "/dashboard/payments":   ["SUPER_ADMIN", "ACCOUNTANT"],
  "/dashboard/dues":       ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
  "/dashboard/settings":   ["SUPER_ADMIN"],
  "/dashboard/staff":      ["SUPER_ADMIN"],
  "/dashboard/notices":    ["SUPER_ADMIN", "ADMIN", "SMS_MANAGER"],
  "/dashboard/reports":    ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT", "READ_ONLY"],
  "/dashboard/sms":        ["SUPER_ADMIN", "ADMIN", "SMS_MANAGER"],
  "/dashboard/students":   ["SUPER_ADMIN", "ADMIN", "RECEPTIONIST", "READ_ONLY"],
  "/dashboard/classes":    ["SUPER_ADMIN", "ADMIN", "TEACHER", "READ_ONLY"],
  "/dashboard/exams":      ["SUPER_ADMIN", "ADMIN", "TEACHER", "READ_ONLY"],
  "/dashboard/marks":      ["SUPER_ADMIN", "ADMIN", "TEACHER"],
  "/dashboard/guardians":  ["SUPER_ADMIN", "ADMIN", "RECEPTIONIST"],
  "/dashboard/fee-status": ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
  "/dashboard/expenses":   ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
}

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth
  const isLoginPage = nextUrl.pathname === "/login"
  const isDashboard = nextUrl.pathname.startsWith("/dashboard")
  const isOrgsPage = nextUrl.pathname.startsWith("/dashboard/organizations")
  const isSelectOrgPage = nextUrl.pathname === "/dashboard/select-org"

  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl))
  }

  if (!isLoggedIn && isDashboard) {
    return NextResponse.redirect(new URL("/login", nextUrl))
  }

  if (isLoggedIn && isDashboard) {
    const role = req.auth?.user?.role as RoleName
    const isMultiOrg = (req.auth?.user as any)?.isMultiOrg ?? false

    // Only SUPER_ADMIN may access /dashboard/organizations
    if (isOrgsPage && role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/unauthorized", nextUrl))
    }

    // SUPER_ADMIN must have an active org cookie for all non-org-management pages
    if (!isOrgsPage && !isSelectOrgPage && role === "SUPER_ADMIN") {
      const activeOrgId = req.cookies.get("active-org-id")?.value
      if (!activeOrgId) {
        return NextResponse.redirect(new URL("/dashboard/organizations", nextUrl))
      }
    }

    // Multi-org regular users must pick an org before accessing other dashboard pages
    if (!isOrgsPage && !isSelectOrgPage && role !== "SUPER_ADMIN" && isMultiOrg) {
      const activeOrgId = req.cookies.get("active-org-id")?.value
      if (!activeOrgId) {
        return NextResponse.redirect(new URL("/dashboard/select-org", nextUrl))
      }
    }

    // Role-based route access control for non-SUPER_ADMIN
    if (role !== "SUPER_ADMIN") {
      for (const [path, allowed] of Object.entries(ROLE_ROUTES)) {
        if (nextUrl.pathname.startsWith(path) && !allowed.includes(role)) {
          return NextResponse.redirect(new URL("/unauthorized", nextUrl))
        }
      }
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
