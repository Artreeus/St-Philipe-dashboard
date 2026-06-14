import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { ReportsClient } from "./ReportsClient"

export default async function ReportsPage() {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const [classes, batches, exams] = await Promise.all([
    prisma.class.findMany({ where: { orgId }, orderBy: { name: "asc" } }),
    prisma.batch.findMany({ where: { orgId }, orderBy: { name: "asc" } }),
    prisma.exam.findMany({
      where: { orgId, status: { in: ["PUBLISHED", "ARCHIVED"] } },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, status: true, createdAt: true },
    }),
  ])

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Generate and export data reports"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Reports" }]}
      />
      <ReportsClient classes={classes} batches={batches} exams={exams} />
    </div>
  )
}
