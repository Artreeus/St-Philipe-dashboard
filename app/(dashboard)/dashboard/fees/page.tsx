import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { FeesClient } from "./FeesClient"

export default async function FeesPage() {
  const [categories, classes] = await Promise.all([
    prisma.feeCategory.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { studentFees: true } } },
    }),
    prisma.class.findMany({
      orderBy: { order: "asc" },
      include: { batches: { where: { isActive: true }, select: { id: true, name: true } } },
    }),
  ])

  return (
    <div>
      <PageHeader
        title="Fees & Payments"
        subtitle="Manage fee categories and assign monthly fees to students"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Fees" }]}
      />
      <FeesClient categories={categories as any} classes={classes as any} />
    </div>
  )
}
