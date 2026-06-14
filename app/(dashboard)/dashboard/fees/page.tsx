import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { FeesClient } from "./FeesClient"

export default async function FeesPage() {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const [categories, classes] = await Promise.all([
    prisma.feeCategory.findMany({
      where: { orgId },
      orderBy: { name: "asc" },
      include: { _count: { select: { studentFees: true } } },
    }),
    prisma.class.findMany({
      where: { orgId },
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
