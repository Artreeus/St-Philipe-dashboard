import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { PageHeader } from "@/components/ui/PageHeader"
import { StaffClient } from "./StaffClient"

export default async function StaffPage() {
  const session = await auth()
  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      include: { role: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ])

  return (
    <div>
      <PageHeader
        title="Staff & Users"
        subtitle={`${users.length} user${users.length !== 1 ? "s" : ""} in the system`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Staff" }]}
      />
      <StaffClient
        users={users.map(u => ({ ...u, password: undefined })) as any}
        roles={roles}
        currentUserId={session?.user?.id ?? ""}
      />
    </div>
  )
}
