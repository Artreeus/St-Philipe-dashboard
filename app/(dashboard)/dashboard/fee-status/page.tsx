import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { FeeStatusClient } from "./FeeStatusClient"

interface SearchParams { classId?: string; batchId?: string; month?: string; year?: string }

export default async function FeeStatusPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams
  const classId = params.classId ? Number(params.classId) : undefined
  const batchId = params.batchId ? Number(params.batchId) : undefined
  const now = new Date()
  const month = params.month ? Number(params.month) : now.getMonth() + 1
  const year = params.year ? Number(params.year) : now.getFullYear()

  const studentWhere: any = { orgId, isActive: true }
  if (classId) studentWhere.classId = classId
  if (batchId) studentWhere.batchId = batchId

  const students = await prisma.student.findMany({
    where: studentWhere,
    include: {
      class: { select: { id: true, name: true } },
      batch: { select: { id: true, name: true } },
      guardians: { include: { guardian: { select: { name: true, phone: true } } } },
      studentFees: {
        where: { orgId, month, year, category: { isRecurring: true } },
        include: {
          category: { select: { name: true } },
          payments: { select: { amount: true } },
        },
      },
    },
    orderBy: [{ class: { order: "asc" } }, { name: "asc" }],
  })

  const classes = await prisma.class.findMany({
    where: { orgId },
    orderBy: { order: "asc" },
    include: { batches: { where: { isActive: true }, select: { id: true, name: true } } },
  })

  const rows = students.map(s => {
    const fees = s.studentFees
    const primaryGuardian =
      s.guardians.find(g => g.role === "FATHER")?.guardian ??
      s.guardians.find(g => g.role === "MOTHER")?.guardian ??
      s.guardians[0]?.guardian ?? null

    let status: "PAID" | "PARTIAL" | "PENDING" | "OVERDUE" | "NONE" = "NONE"
    let totalDue = 0
    let totalPaid = 0
    let totalAmount = 0

    const feeLines = fees.map(f => {
      const paid = f.payments.reduce((b, p) => b + p.amount, 0)
      const net = f.amount - f.discount
      const due = Math.max(0, net - paid)
      return { id: f.id, categoryName: f.category.name, amount: f.amount, discount: f.discount, net, paid, due, status: f.status }
    })

    if (fees.length > 0) {
      totalAmount = feeLines.reduce((a, f) => a + f.net, 0)
      totalPaid = feeLines.reduce((a, f) => a + f.paid, 0)
      totalDue = feeLines.reduce((a, f) => a + f.due, 0)

      const statuses = fees.map(f => f.status)
      if (statuses.every(s => s === "PAID" || s === "WAIVED")) status = "PAID"
      else if (statuses.some(s => s === "OVERDUE")) status = "OVERDUE"
      else if (statuses.some(s => s === "PARTIAL")) status = "PARTIAL"
      else status = "PENDING"
    }

    return {
      id: s.id,
      studentId: s.studentId,
      name: s.name,
      roll: s.roll,
      class: s.class,
      batch: s.batch,
      guardian: primaryGuardian,
      status,
      totalAmount,
      totalPaid,
      totalDue,
      fees: feeLines,
    }
  })

  const counts = {
    paid: rows.filter(r => r.status === "PAID").length,
    partial: rows.filter(r => r.status === "PARTIAL").length,
    pending: rows.filter(r => r.status === "PENDING").length,
    overdue: rows.filter(r => r.status === "OVERDUE").length,
    none: rows.filter(r => r.status === "NONE").length,
    total: rows.length,
  }

  return (
    <div>
      <PageHeader
        title="Fee Status"
        subtitle="Monthly payment status for all students"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Fee Status" }]}
      />
      <FeeStatusClient
        rows={rows}
        classes={classes as any}
        counts={counts}
        currentClassId={classId}
        currentBatchId={batchId}
        currentMonth={month}
        currentYear={year}
      />
    </div>
  )
}
