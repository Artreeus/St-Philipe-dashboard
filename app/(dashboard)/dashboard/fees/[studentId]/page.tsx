import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { LedgerClient } from "./LedgerClient"
import { Plus } from "lucide-react"

export default async function StudentLedgerPage({ params }: { params: Promise<{ studentId: string }> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const { studentId } = await params

  const student = await prisma.student.findUnique({
    where: { id: studentId, orgId },
    include: {
      class: { select: { name: true } },
      batch: { select: { name: true } },
    },
  })
  if (!student) notFound()

  const fees = await prisma.studentFee.findMany({
    where: { studentId },
    include: {
      category: { select: { id: true, name: true, isRecurring: true } },
      payments: {
        select: { id: true, amount: true, method: true, receiptNumber: true, paidAt: true },
        orderBy: { paidAt: "desc" },
      },
    },
    orderBy: [{ year: "desc" }, { month: "desc" }, { createdAt: "desc" }],
  })

  const categories = await prisma.feeCategory.findMany({
    where: { orgId, isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, amount: true, isRecurring: true },
  })

  const totalAssigned = fees.reduce((s, f) => s + f.amount - f.discount, 0)
  const totalPaid = fees.reduce((s, f) => s + f.payments.reduce((ps, p) => ps + p.amount, 0), 0)
  const totalDue = Math.max(0, totalAssigned - totalPaid)

  return (
    <div>
      <PageHeader
        title={student.name}
        subtitle={`${student.studentId} · ${student.class.name}${student.batch ? " · " + student.batch.name : ""}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Fees", href: "/dashboard/fees" },
          { label: student.name },
        ]}
        action={
          <Link href={`/dashboard/payments/new?studentId=${student.id}`}>
            <Button size="sm"><Plus className="w-4 h-4" /> Record Payment</Button>
          </Link>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: "Total Assigned", value: totalAssigned, color: "text-[#1A2E6B]" },
          { label: "Total Paid", value: totalPaid, color: "text-green-600" },
          { label: "Total Due", value: totalDue, color: totalDue > 0 ? "text-red-500" : "text-gray-400" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className={`text-xl font-bold ${s.color}`}>BDT {s.value.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <LedgerClient studentId={studentId} fees={fees as any} categories={categories} />
    </div>
  )
}
