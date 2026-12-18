import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { getOrgId } from "@/lib/org"
import { prisma } from "@/lib/prisma"
import { DashboardChrome } from "@/components/layout/DashboardChrome"
import type { RoleName } from "@prisma/client"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const role = session.user.role as RoleName
  const name = session.user.name ?? "User"
  const email = session.user.email ?? ""
  const isMultiOrg = (session.user as any).isMultiOrg ?? false

  let activeOrgName: string | null = null
  let exitRedirect = "/dashboard/organizations"

  if (role === "SUPER_ADMIN" || isMultiOrg) {
    const activeOrgId = await getOrgId(session)
    if (activeOrgId) {
      const org = await prisma.organization.findUnique({
        where: { id: activeOrgId },
        select: { name: true },
      })
      activeOrgName = org?.name ?? null
    }
    if (isMultiOrg) exitRedirect = "/dashboard/select-org"
  }

  return (
    <DashboardChrome
      role={role}
      name={name}
      email={email}
      activeOrgName={activeOrgName}
      exitRedirect={exitRedirect}
    >
      {children}
    </DashboardChrome>
  )
}
