import { NextResponse } from "next/server"
import type { Session } from "next-auth"
import type { RoleName } from "@prisma/client"
import { auth } from "@/auth"
import { getOrgId } from "@/lib/org"

export interface OrgContext {
  userId: string
  role: RoleName
  orgId: string
}

type RoleResult =
  | { session: Session; userId: string; role: RoleName; error?: undefined }
  | { session?: undefined; userId?: undefined; role?: undefined; error: NextResponse }

type OrgResult =
  | { ctx: OrgContext; error?: undefined }
  | { ctx?: undefined; error: NextResponse }

export async function requireRole(allowedRoles: readonly RoleName[]): Promise<RoleResult> {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  }
  const role = session.user.role
  if (!allowedRoles.includes(role)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) }
  }
  return { session, userId: session.user.id, role }
}

export async function requireOrgAccess(allowedRoles: readonly RoleName[]): Promise<OrgResult> {
  const result = await requireRole(allowedRoles)
  if (result.error) return { error: result.error }

  const orgId = await getOrgId(result.session)
  if (!orgId) {
    return { error: NextResponse.json({ error: "No organization context" }, { status: 403 }) }
  }

  return { ctx: { userId: result.userId, role: result.role, orgId } }
}

export function getClientIp(req: Request): string | undefined {
  const forwarded = req.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0]?.trim() || undefined
  return req.headers.get("x-real-ip") ?? undefined
}

export const ROLES = {
  ALL: ["SUPER_ADMIN", "ADMIN", "TEACHER", "ACCOUNTANT", "RECEPTIONIST", "SMS_MANAGER", "READ_ONLY"] as const,
  SUPER_ADMIN: ["SUPER_ADMIN"] as const,
  ADMIN: ["SUPER_ADMIN", "ADMIN"] as const,
  STUDENTS_WRITE: ["SUPER_ADMIN", "ADMIN", "RECEPTIONIST"] as const,
  GUARDIANS: ["SUPER_ADMIN", "ADMIN", "RECEPTIONIST"] as const,
  EXAMS_READ: ["SUPER_ADMIN", "ADMIN", "TEACHER", "READ_ONLY"] as const,
  EXAMS_WRITE: ["SUPER_ADMIN", "ADMIN", "TEACHER"] as const,
  FINANCE: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"] as const,
  SMS: ["SUPER_ADMIN", "ADMIN", "SMS_MANAGER"] as const,
  REPORTS: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT", "READ_ONLY"] as const,
} satisfies Record<string, readonly RoleName[]>
