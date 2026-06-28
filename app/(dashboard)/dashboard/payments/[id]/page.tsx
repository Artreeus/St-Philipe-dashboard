import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { monthYearLabel, MONTH_NAMES } from "@/lib/receipt"
import { Printer } from "lucide-react"
import { PrintButton } from "./PrintButton"

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const { id } = await params
  const payment = await prisma.payment.findUnique({
    where: { id: Number(id) },
    include: {
      studentFee: {
        include: {
          student: {
            include: {
              class: { select: { name: true } },
              batch: { select: { name: true } },
              guardians: { include: { guardian: { select: { name: true, phone: true } } } },
            },
          },
          category: true,
        },
      },
      collectedBy: { select: { name: true } },
    },
  })
  if (!payment) notFound()
  // Verify this payment belongs to the current org via its student
  if (payment.studentFee.student.orgId !== orgId) notFound()

  const { studentFee: fee, collectedBy } = payment
  const student = fee.student
  const primaryGuardian =
    student.guardians.find((g: any) => g.role === "FATHER")?.guardian ??
    student.guardians.find((g: any) => g.role === "MOTHER")?.guardian ??
    student.guardians[0]?.guardian ?? null
  const METHOD_LABELS: Record<string, string> = {
    CASH: "Cash", BANK_TRANSFER: "Bank Transfer", MOBILE_BANKING: "Mobile Banking", CHEQUE: "Cheque",
  }

  return (
    <div>
      <PageHeader
        title="Payment Receipt"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Fees", href: "/dashboard/fees" },
          { label: student.name, href: `/dashboard/fees/${student.id}` },
          { label: payment.receiptNumber },
        ]}
        action={<PrintButton />}
      />

      {/* Receipt card */}
      <div id="receipt" className="max-w-lg bg-white rounded-xl border border-gray-200 overflow-hidden print:shadow-none print:border-0">
        {/* Header */}
        <div className="bg-[#1A2E6B] text-white px-6 py-5 print:bg-[#1A2E6B]">
          <h1 className="text-lg font-bold">St. Philipe Academic</h1>
          <p className="text-[#3DB8E8] text-sm">Payment Receipt</p>
          <p className="text-white/60 text-xs mt-1 italic">Unleash Your Potential, Illuminate Your Path</p>
        </div>

        <div className="px-6 py-4 space-y-4">
          {/* Receipt meta */}
          <div className="flex items-start justify-between border-b border-dashed border-gray-200 pb-3">
            <div>
              <p className="text-xs text-gray-400">Receipt Number</p>
              <p className="font-mono font-bold text-[#1A2E6B] text-lg">{payment.receiptNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">Date</p>
              <p className="font-medium">{new Date(payment.paidAt).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })}</p>
            </div>
          </div>

          {/* Student info */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-400">Student Name</p>
              <p className="font-medium">{student.name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Student ID</p>
              <p className="font-mono">{student.studentId}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Class</p>
              <p className="font-medium">{student.class.name}{student.batch ? ` · ${student.batch.name}` : ""}</p>
            </div>
            {primaryGuardian && (
              <div>
                <p className="text-xs text-gray-400">Guardian</p>
                <p className="font-medium">{primaryGuardian.name}</p>
              </div>
            )}
          </div>

          {/* Payment details */}
          <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Fee Category</span>
              <span className="font-medium">{fee.category.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Period</span>
              <span className="font-medium">{monthYearLabel(fee.month, fee.year)}</span>
            </div>
            {fee.discount > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-500">Discount</span>
                <span className="text-green-600">- BDT {fee.discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Payment Method</span>
              <span className="font-medium">{METHOD_LABELS[payment.method]}</span>
            </div>
          </div>

          {/* Amount */}
          <div className="bg-[#1A2E6B]/5 rounded-lg px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-[#1A2E6B]">Amount Paid</span>
            <span className="text-2xl font-bold text-[#1A2E6B]">BDT {payment.amount.toLocaleString()}</span>
          </div>

          {payment.notes && (
            <div>
              <p className="text-xs text-gray-400">Notes</p>
              <p className="text-sm text-gray-600">{payment.notes}</p>
            </div>
          )}

          <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between text-xs text-gray-400">
            <span>Collected by: {collectedBy.name}</span>
            <span>Generated by Management System</span>
          </div>
        </div>
      </div>
    </div>
  )
}
