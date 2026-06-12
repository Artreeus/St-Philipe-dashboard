import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { NoticesClient } from "./NoticesClient"

export default async function NoticesPage() {
  const [classes, batches, templates] = await Promise.all([
    prisma.class.findMany({ orderBy: { name: "asc" } }),
    prisma.batch.findMany({ orderBy: { name: "asc" } }),
    prisma.smsTemplate.findMany({ orderBy: { name: "asc" } }),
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
