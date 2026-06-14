import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { Sidebar } from "@/components/layout/Sidebar"
import { Topbar } from "@/components/layout/Topbar"
import { OrgContextBanner } from "@/components/layout/OrgContextBanner"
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
    const cookieStore = await cookies()
    const activeOrgId = cookieStore.get("active-org-id")?.value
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
    <div className="flex h-screen overflow-hidden">
      <Sidebar role={role} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar userName={name} userEmail={email} role={role} />
        {activeOrgName && <OrgContextBanner orgName={activeOrgName} exitRedirect={exitRedirect} />}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-background">
          {children}
        </main>
      </div>
    </div>
  )
}
