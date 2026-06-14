import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { OrgsClient } from "./OrgsClient"

export default async function OrganizationsPage() {
  const session = await auth()
  if (session?.user?.role !== "SUPER_ADMIN") redirect("/dashboard")

  const orgs = await prisma.organization.findMany({
    include: { _count: { select: { users: true, students: true, classes: true } } },
    orderBy: { createdAt: "asc" },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A2E6B]">Organizations</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Manage all coaching centres. Each organization is fully isolated.
        </p>
      </div>
      <OrgsClient orgs={orgs} atLimit={orgs.length >= 3} />
    </div>
  )
}
