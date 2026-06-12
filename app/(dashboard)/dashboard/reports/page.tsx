import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { ReportsClient } from "./ReportsClient"

export default async function ReportsPage() {
  const [classes, batches, exams] = await Promise.all([
    prisma.class.findMany({ orderBy: { name: "asc" } }),
    prisma.batch.findMany({ orderBy: { name: "asc" } }),
    prisma.exam.findMany({
      where: { status: { in: ["PUBLISHED", "ARCHIVED"] } },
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
