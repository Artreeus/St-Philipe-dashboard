import { auth } from "@/auth"
import { cookies } from "next/headers"

/**
 * Returns the orgId for the current request.
 * SUPER_ADMIN: reads the active-org-id cookie (null if not entered an org).
 * Regular users: returns their permanent orgId from session.
 */
export async function getOrgId(): Promise<string | null> {
  const session = await auth()
  if (!session?.user) return null

  if (session.user.role === "SUPER_ADMIN") {
    const store = await cookies()
    return store.get("active-org-id")?.value ?? null
  }

  return session.user.orgId ?? null
}
