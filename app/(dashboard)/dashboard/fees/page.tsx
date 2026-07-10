import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { FeesFilters } from "./FeesFilters"
import { FeesClient } from "./FeesClient"

interface SearchParams {
  classId?: string
  batchId?: string
  page?: string
}

export default async function FeesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams
  const classId = params.classId ? Number(params.classId) : undefined
  const batchId = params.batchId ? Number(params.batchId) : undefined
  const page = Math.max(1, Number(params.page ?? "1"))
  const limit = 20

  const where = {
    AND: [
      { orgId },
      classId ? { classId } : {},
      batchId ? { batchId } : {},
    ],
  }

  const [students, total, classes] = await Promise.all([
    prisma.student.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        batch: { select: { id: true, name: true } },
      },
      orderBy: { name: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.student.count({ where }),
    prisma.class.findMany({
      where: { orgId },
      include: { batches: { where: { isActive: true }, select: { id: true, name: true } } },
      orderBy: { order: "asc" },
    }),
  ])

  return (
    <div>
      <PageHeader
        title="Fees & Payments"
        subtitle={`${total} student${total !== 1 ? "s" : ""} · record a payment for any student`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Fees & Payments" }]}
      />
      <FeesFilters classes={classes} currentClassId={classId} currentBatchId={batchId} />
      <FeesClient students={students} total={total} page={page} pages={Math.ceil(total / limit)} />
    </div>
  )
}
