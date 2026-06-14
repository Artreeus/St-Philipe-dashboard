import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { NoticesClient } from "./NoticesClient"

export default async function NoticesPage() {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const [classes, batches, templates] = await Promise.all([
    prisma.class.findMany({ where: { orgId }, orderBy: { name: "asc" } }),
    prisma.batch.findMany({ where: { orgId }, orderBy: { name: "asc" } }),
    prisma.smsTemplate.findMany({ where: { orgId }, orderBy: { name: "asc" } }),
  ])

  return (
    <div>
      <PageHeader
        title="Broadcast Notices"
        subtitle="Send SMS notifications to students and guardians"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Notices" }]}
      />
      <NoticesClient classes={classes} batches={batches} templates={templates} />
    </div>
  )
}
