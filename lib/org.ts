import { auth } from "@/auth"
import { cookies } from "next/headers"

export async function getOrgId(): Promise<string | null> {
  const session = await auth()
  if (!session?.user) return null

  // SUPER_ADMIN and multi-org staff both use the active-org-id cookie
  if (session.user.role === "SUPER_ADMIN" || session.user.isMultiOrg) {
    const store = await cookies()
    return store.get("active-org-id")?.value ?? null
  }

  return session.user.orgId ?? null
}
