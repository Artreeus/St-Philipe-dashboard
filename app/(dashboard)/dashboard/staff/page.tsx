import { auth } from "@/auth"
import { getOrgId } from "@/lib/org"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { StaffClient } from "./StaffClient"

export default async function StaffPage() {
  const session = await auth()
  const orgId = await getOrgId()
  const isSuperAdmin = session?.user?.role === "SUPER_ADMIN"

  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      where: orgId
        ? {
            role: { name: { not: "SUPER_ADMIN" } },
            OR: [
              { orgId },
              { extraOrgs: { some: { orgId } } },
            ],
          }
        : { role: { name: { not: "SUPER_ADMIN" } } },
      include: {
        role: { select: { id: true, name: true } },
        org: { select: { name: true } },
        extraOrgs: orgId ? { where: { orgId }, select: { orgId: true } } : false,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.role.findMany({
      where: { name: { not: "SUPER_ADMIN" } },
      orderBy: { name: "asc" },
    }),
  ])

  const mapped = users.map(u => ({
    ...u,
    password: undefined,
    isExtra: orgId ? u.orgId !== orgId : false,
  }))

  return (
    <div>
      <PageHeader
        title="Staff & Users"
        subtitle={`${mapped.length} staff member${mapped.length !== 1 ? "s" : ""}`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Staff" }]}
      />
      <StaffClient
        users={mapped as any}
        roles={roles}
        currentUserId={session?.user?.id ?? ""}
        isSuperAdmin={isSuperAdmin}
      />
    </div>
  )
}
