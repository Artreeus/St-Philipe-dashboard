import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"
import type { Session } from "next-auth"

export const ACTIVE_ORG_COOKIE = "active-org-id"

export function activeOrgCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  }
}

export async function userHasOrgAccess(userId: string, orgId: string): Promise<boolean> {
  const member = await prisma.user.findFirst({
    where: {
      id: userId,
      isActive: true,
      OR: [
        { orgId },
        { extraOrgs: { some: { orgId } } },
      ],
    },
    select: { id: true },
  })
  return Boolean(member)
}

export async function getOrgId(existingSession?: Session | null): Promise<string | null> {
  const session = existingSession === undefined ? await auth() : existingSession
  if (!session?.user?.id) return null

  if (session.user.role === "SUPER_ADMIN") {
    const store = await cookies()
    const activeOrgId = store.get(ACTIVE_ORG_COOKIE)?.value
    if (!activeOrgId) return null
    const org = await prisma.organization.findUnique({
      where: { id: activeOrgId },
      select: { id: true },
    })
    return org ? activeOrgId : null
  }

  if (session.user.isMultiOrg) {
    const store = await cookies()
    const activeOrgId = store.get(ACTIVE_ORG_COOKIE)?.value
    if (!activeOrgId) return null
    return (await userHasOrgAccess(session.user.id, activeOrgId)) ? activeOrgId : null
  }

  return session.user.orgId ?? null
}
