"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { Input, Select } from "@/components/ui/Input"
import { Plus, Receipt, ChevronDown, ChevronRight } from "lucide-react"
import { monthYearLabel, MONTH_NAMES } from "@/lib/receipt"

interface Payment { id: number; amount: number; method: string; receiptNumber: string; paidAt: string }
interface Fee {
  id: number
  categoryId: number
  amount: number
  discount: number
  month: number | null
  year: number | null
  status: string
  dueDate: string | null
  category: { id: number; name: string; isRecurring: boolean }
  payments: Payment[]
}
interface Category { id: number; name: string; amount: number; isRecurring: boolean }

const STATUS_COLORS: Record<string, string> = {
  PENDING: "warning", PARTIAL: "secondary", PAID: "active", WAIVED: "inactive", OVERDUE: "destructive",
}
const METHOD_LABELS: Record<string, string> = {
  CASH: "Cash", BANK_TRANSFER: "Bank Transfer", MOBILE_BANKING: "Mobile Banking", CHEQUE: "Cheque",
}
const MONTHS = MONTH_NAMES.map((m, i) => ({ value: i + 1, label: m }))
const YEARS = [2024, 2025, 2026, 2027].map(y => ({ value: y, label: String(y) }))

export function LedgerClient({ studentId, fees: initial, categories }: { studentId: string; fees: Fee[]; categories: Category[] }) {
  const router = useRouter()
  const [fees, setFees] = useState(initial)
  const [expanded, setExpanded] = useState<number | null>(null)

  // Add fee modal
  const [showFeeModal, setShowFeeModal] = useState(false)
  const [feeCatId, setFeeCatId] = useState<number>(0)
  const [feeAmount, setFeeAmount] = useState("")
  const [feeMonth, setFeeMonth] = useState<number>(new Date().getMonth() + 1)
  const [feeYear, setFeeYear] = useState<number>(new Date().getFullYear())
  const [feeDue, setFeeDue] = useState("")
  const [feeDiscount, setFeeDiscount] = useState("0")
  const [feeSaving, setFeeSaving] = useState(false)
  const [feeError, setFeeError] = useState("")

  const selectedCat = categories.find(c => c.id === feeCatId)

  async function addFee() {
    if (!feeCatId) { setFeeError("Select a category"); return }
    setFeeSaving(true); setFeeError("")
    const res = await fetch("/api/student-fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId,
        categoryId: feeCatId,
        amount: Number(feeAmount) || selectedCat?.amount,
        month: selectedCat?.isRecurring ? feeMonth : null,
        year: selectedCat?.isRecurring ? feeYear : null,
        dueDate: feeDue || null,
        discount: Number(feeDiscount),
      }),
    })
    const data = await res.json()
    setFeeSaving(false)
    if (!res.ok) { setFeeError(data.error ?? "Failed"); return }
    setShowFeeModal(false)
    router.refresh()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-semibold text-gray-700">Fee Ledger</h3>
        <Button size="sm" variant="outline" onClick={() => { setShowFeeModal(true); setFeeCatId(0); setFeeAmount(""); setFeeError("") }}>
          <Plus className="w-3.5 h-3.5" /> Add Fee
        </Button>
      </div>

      {fees.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm">No fees assigned yet.</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="w-8 px-2 py-3"></th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-left px-4 py-3">Period</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-right px-4 py-3">Discount</th>
                <th className="text-right px-4 py-3">Paid</th>
                <th className="text-right px-4 py-3">Due</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fees.map(fee => {
                const paid = fee.payments.reduce((s, p) => s + p.amount, 0)
                const net = fee.amount - fee.discount
                const due = Math.max(0, net - paid)
                const isOpen = expanded === fee.id

                return (
                  <>
                    <tr key={fee.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-2 py-3 text-center">
                        {fee.payments.length > 0 && (
                          <button onClick={() => setExpanded(isOpen ? null : fee.id)} className="text-gray-400 hover:text-[#1A2E6B]">
                            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">{fee.category.name}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{monthYearLabel(fee.month, fee.year)}</td>
                      <td className="px-4 py-3 text-right font-mono">{fee.amount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-mono text-gray-400">{fee.discount > 0 ? fee.discount.toLocaleString() : "—"}</td>
                      <td className="px-4 py-3 text-right font-mono text-green-600">{paid > 0 ? paid.toLocaleString() : "—"}</td>
                      <td className="px-4 py-3 text-right font-mono text-red-500">{due > 0 ? due.toLocaleString() : "—"}</td>
                      <td className="px-4 py-3">
                        <Badge variant={STATUS_COLORS[fee.status] as any}>{fee.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {fee.status !== "PAID" && fee.status !== "WAIVED" && (
                          <Link href={`/dashboard/payments/new?studentFeeId=${fee.id}`}
                            className="text-xs text-[#3DB8E8] hover:text-[#1A2E6B] font-medium">
                            Pay
                          </Link>
                        )}
                      </td>
                    </tr>
                    {isOpen && fee.payments.map(p => (
                      <tr key={p.id} className="bg-gray-50/50">
                        <td></td>
                        <td className="px-4 py-2 pl-8 text-xs text-gray-400" colSpan={2}>
                          <Link href={`/dashboard/payments/${p.id}`} className="flex items-center gap-1 hover:text-[#1A2E6B]">
                            <Receipt className="w-3 h-3" /> {p.receiptNumber}
                          </Link>
                        </td>
                        <td className="px-4 py-2 text-right text-xs font-mono text-green-600">{p.amount.toLocaleString()}</td>
                        <td className="px-4 py-2 text-xs text-gray-400">{METHOD_LABELS[p.method]}</td>
                        <td className="px-4 py-2 text-xs text-gray-400" colSpan={4}>
                          {new Date(p.paidAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                        </td>
                      </tr>
                    ))}
                  </>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showFeeModal} onClose={() => setShowFeeModal(false)} title="Add Fee">
        <div className="space-y-4">
          <Select label="Fee Category" required value={feeCatId || ""}
            onChange={e => { setFeeCatId(Number(e.target.value)); setFeeAmount(String(categories.find(c => c.id === Number(e.target.value))?.amount ?? "")) }}
            options={categories.map(c => ({ value: c.id, label: `${c.name} (${c.isRecurring ? "Monthly" : "One-time"})` }))}
            placeholder="Select category" />
          <Input label="Amount (BDT)" type="number" value={feeAmount} onChange={e => setFeeAmount(e.target.value)} />
          {selectedCat?.isRecurring && (
            <div className="grid grid-cols-2 gap-4">
              <Select label="Month" value={feeMonth} onChange={e => setFeeMonth(Number(e.target.value))} options={MONTHS} />
              <Select label="Year" value={feeYear} onChange={e => setFeeYear(Number(e.target.value))} options={YEARS} />
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Input label="Due Date (optional)" type="date" value={feeDue} onChange={e => setFeeDue(e.target.value)} />
            <Input label="Discount (BDT)" type="number" min={0} value={feeDiscount} onChange={e => setFeeDiscount(e.target.value)} />
          </div>
          {feeError && <p className="text-sm text-red-600">{feeError}</p>}
          <div className="flex gap-2">
            <Button onClick={addFee} loading={feeSaving}>Add Fee</Button>
            <Button variant="outline" onClick={() => setShowFeeModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
