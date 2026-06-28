import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { DuesClient } from "./DuesClient"

interface SearchParams { classId?: string; batchId?: string; month?: string; year?: string }

export default async function DuesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams
  const now = new Date()
  const classId = params.classId ? Number(params.classId) : undefined
  const batchId = params.batchId ? Number(params.batchId) : undefined
  const month = params.month ? Number(params.month) : now.getMonth() + 1
  const year = params.year ? Number(params.year) : new Date().getFullYear()

  const feeWhere: any = { orgId, status: { in: ["PENDING", "PARTIAL", "OVERDUE"] }, month, year }

  const studentWhere: any = { orgId, isActive: true }
  if (classId) studentWhere.classId = classId
  if (batchId) studentWhere.batchId = batchId

  const students = await prisma.student.findMany({
    where: { ...studentWhere, studentFees: { some: feeWhere } },
    include: {
      class: { select: { name: true } },
      batch: { select: { name: true } },
      guardians: { include: { guardian: { select: { name: true, phone: true } } } },
      studentFees: {
        where: feeWhere,
        include: { category: { select: { name: true } }, payments: { select: { amount: true } } },
      },
    },
    orderBy: { name: "asc" },
  })

  const classes = await prisma.class.findMany({
    where: { orgId },
    orderBy: { order: "asc" },
    include: { batches: { where: { isActive: true }, select: { id: true, name: true } } },
  })

  const dueStudents = students.map(s => {
    const primaryGuardian =
      s.guardians.find(g => g.role === "FATHER")?.guardian ??
      s.guardians.find(g => g.role === "MOTHER")?.guardian ??
      s.guardians[0]?.guardian ?? null

    return {
      id: s.id,
      studentId: s.studentId,
      name: s.name,
      class: s.class,
      batch: s.batch,
      guardian: primaryGuardian,
      totalDue: s.studentFees.reduce((sum, f) => {
        const paid = f.payments.reduce((ps, p) => ps + p.amount, 0)
        return sum + Math.max(0, f.amount - f.discount - paid)
      }, 0),
      feeCount: s.studentFees.length,
    }
  })

  const totalDue = dueStudents.reduce((s, d) => s + d.totalDue, 0)

  const smsTemplate = await prisma.smsTemplate.findFirst({ where: { orgId, name: "due_reminder", isActive: true } })

  return (
    <div>
      <PageHeader
        title="Due Report"
        subtitle={`${dueStudents.length} student${dueStudents.length !== 1 ? "s" : ""} with outstanding fees · Total: BDT ${totalDue.toLocaleString()}`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Due Report" }]}
      />
      <DuesClient
        students={dueStudents}
        classes={classes as any}
        currentClassId={classId}
        currentBatchId={batchId}
        currentMonth={month}
        currentYear={year}
        smsTemplate={smsTemplate ? { name: smsTemplate.name, body: smsTemplate.body, variables: smsTemplate.variables } : null}
      />
    </div>
  )
}
