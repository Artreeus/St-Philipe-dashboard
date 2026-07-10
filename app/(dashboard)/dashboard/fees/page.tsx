import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { FeesFilters } from "./FeesFilters"
import { FeesClient } from "./FeesClient"

interface SearchParams {
  classId?: string
  batchId?: string
  year?: string
  page?: string
}

export default async function FeesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const now = new Date()
  const todayYear = now.getFullYear()
  const todayMonth = now.getMonth() + 1

  const params = await searchParams
  const classId = params.classId ? Number(params.classId) : undefined
  const batchId = params.batchId ? Number(params.batchId) : undefined
  const year = params.year ? Number(params.year) : todayYear
  const page = Math.max(1, Number(params.page ?? "1"))
  const limit = 20

  const where = {
    AND: [
      { orgId },
      classId ? { classId } : {},
      batchId ? { batchId } : {},
    ],
  }

  const [students, total, classes, org, earliestPaymentAgg] = await Promise.all([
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
    prisma.organization.findUnique({ where: { id: orgId }, select: { createdAt: true } }),
    prisma.feePayment.aggregate({ where: { orgId }, _min: { year: true } }),
  ])

  const feePayments = await prisma.feePayment.findMany({
    where: { orgId, year, studentId: { in: students.map(s => s.id) } },
    select: { studentId: true, months: true },
  })
  const paidMonths: Record<string, number[]> = {}
  for (const p of feePayments) {
    const set = new Set(paidMonths[p.studentId] ?? [])
    p.months.forEach(m => set.add(m))
    paidMonths[p.studentId] = Array.from(set)
  }

  // Continuous range: from whichever is earlier (org's founding, or its earliest recorded
  // payment) through a couple of years ahead, so the list grows on its own over time and
  // is never artificially capped.
  const orgCreatedYear = org?.createdAt.getFullYear() ?? todayYear
  const earliestDataYear = earliestPaymentAgg._min.year ?? todayYear
  const minYear = Math.min(orgCreatedYear, earliestDataYear, todayYear)
  const maxYear = todayYear + 2
  const yearOptions = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i)

  return (
    <div>
      <PageHeader
        title="Fees & Payments"
        subtitle={`${total} student${total !== 1 ? "s" : ""} · record a payment for any student`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Fees & Payments" }]}
      />
      <FeesFilters classes={classes} currentClassId={classId} currentBatchId={batchId} currentYear={year} yearOptions={yearOptions} />
      <FeesClient
        students={students}
        total={total}
        page={page}
        pages={Math.ceil(total / limit)}
        paidMonths={paidMonths}
        year={year}
        todayYear={todayYear}
        todayMonth={todayMonth}
      />
    </div>
  )
}
