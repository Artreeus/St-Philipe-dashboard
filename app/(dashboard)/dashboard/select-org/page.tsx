import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { SelectOrgClient } from "./SelectOrgClient"

export default async function SelectOrgPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  // Only multi-org staff use this page
  if (session.user.role === "SUPER_ADMIN") redirect("/dashboard/organizations")
  if (!(session.user as any).isMultiOrg) redirect("/dashboard")

  const userId = session.user.id
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      org: { select: { id: true, name: true, slug: true, isActive: true } },
      extraOrgs: {
        select: { org: { select: { id: true, name: true, slug: true, isActive: true } } },
      },
    },
  })

  const orgs: { id: string; name: string; slug: string; isActive: boolean }[] = []
  if (user?.org) orgs.push(user.org)
  for (const uo of user?.extraOrgs ?? []) {
    if (!orgs.find(o => o.id === uo.org.id)) orgs.push(uo.org)
  }

  return <SelectOrgClient orgs={orgs} />
}
