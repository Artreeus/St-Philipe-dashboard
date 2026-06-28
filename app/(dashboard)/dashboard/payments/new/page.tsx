import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { NewPaymentForm } from "./NewPaymentForm"

interface SearchParams { studentId?: string; studentFeeId?: string }

export default async function NewPaymentPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams

  let student = null
  let unpaidFees: any[] = []
  let preselectedFee = null

  if (params.studentId) {
    student = await prisma.student.findUnique({
      where: { id: params.studentId, orgId },
      select: { id: true, name: true, studentId: true, class: { select: { name: true } } },
    })
    if (student) {
      unpaidFees = await prisma.studentFee.findMany({
        where: {
          studentId: params.studentId,
          status: { in: ["PENDING", "PARTIAL", "OVERDUE"] },
        },
        include: {
          category: { select: { name: true } },
          payments: { select: { amount: true } },
        },
        orderBy: [{ year: "asc" }, { month: "asc" }],
      })
    }
  }

  if (params.studentFeeId) {
    preselectedFee = await prisma.studentFee.findUnique({
      where: { id: Number(params.studentFeeId) },
      include: {
        student: { select: { id: true, name: true, studentId: true, orgId: true, class: { select: { name: true } } } },
        category: { select: { name: true } },
        payments: { select: { amount: true } },
      },
    })
    // Verify the fee's student belongs to the current org
    if (preselectedFee && (preselectedFee.student as any).orgId !== orgId) {
      preselectedFee = null
    }
    if (preselectedFee && !student) {
      student = preselectedFee.student
      unpaidFees = await prisma.studentFee.findMany({
        where: { studentId: preselectedFee.studentId, status: { in: ["PENDING", "PARTIAL", "OVERDUE"] } },
        include: { category: { select: { name: true } }, payments: { select: { amount: true } } },
        orderBy: [{ year: "asc" }, { month: "asc" }],
      })
    }
  }

  return (
    <div>
      <PageHeader
        title="Record Payment"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Fees", href: "/dashboard/fees" },
          ...(student ? [{ label: student.name, href: `/dashboard/fees/${student.id}` }] : []),
          { label: "Record Payment" },
        ]}
      />
      <NewPaymentForm
        initialStudent={student as any}
        unpaidFees={unpaidFees as any}
        preselectedFeeId={params.studentFeeId ? Number(params.studentFeeId) : null}
      />
    </div>
  )
}
