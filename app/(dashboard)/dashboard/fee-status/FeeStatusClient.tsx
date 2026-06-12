"use client"
import { useState, useTransition } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { MonthYearPicker } from "@/components/ui/MonthYearPicker"
import { MONTH_NAMES } from "@/lib/receipt"
import { CheckCircle2, Clock, AlertCircle, XCircle, MinusCircle, Phone, Banknote } from "lucide-react"

type Status = "PAID" | "PARTIAL" | "PENDING" | "OVERDUE" | "NONE"

interface FeeLine {
  id: number
  categoryName: string
  amount: number
  discount: number
  net: number
  paid: number
  due: number
  status: string
}

interface Row {
  id: string
  studentId: string
  name: string
  roll: string | null
  class: { id: number; name: string }
  batch: { id: number; name: string } | null
  guardian: { name: string; phone: string } | null
  status: Status
  totalAmount: number
  totalPaid: number
  totalDue: number
  fees: FeeLine[]
}

interface Counts { paid: number; partial: number; pending: number; overdue: number; none: number; total: number }

interface Props {
  rows: Row[]
  classes: { id: number; name: string; batches: { id: number; name: string }[] }[]
  counts: Counts
  currentClassId?: number
  currentBatchId?: number
  currentMonth: number
  currentYear: number
}

const STATUS_META: Record<Status, { label: string; badge: string; icon: React.ElementType; color: string }> = {
  PAID:    { label: "Paid",       badge: "active",      icon: CheckCircle2, color: "text-green-600"  },
  PARTIAL: { label: "Partial",    badge: "secondary",   icon: Clock,        color: "text-blue-500"   },
  PENDING: { label: "Unpaid",     badge: "warning",     icon: XCircle,      color: "text-yellow-600" },
  OVERDUE: { label: "Overdue",    badge: "destructive", icon: AlertCircle,  color: "text-red-500"    },
  NONE:    { label: "No Record",  badge: "inactive",    icon: MinusCircle,  color: "text-gray-400"   },
}

const METHODS = [
  { value: "CASH",           label: "Cash" },
  { value: "MOBILE_BANKING", label: "Mobile Banking" },
  { value: "BANK_TRANSFER",  label: "Bank Transfer" },
  { value: "CHEQUE",         label: "Cheque" },
]

const SEL = "pl-3 pr-9 py-2 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8]"
const CHV = <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5"><svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg></div>

export function FeeStatusClient({ rows: initial, classes, counts: initialCounts, currentClassId, currentBatchId, currentMonth, currentYear }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()

  // optimistic local state so the table updates instantly after payment
  const [rows, setRows] = useState(initial)

  // collect modal
  const [target, setTarget] = useState<Row | null>(null)
  const [method, setMethod] = useState("CASH")
  const [amounts, setAmounts] = useState<Record<number, string>>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  function openCollect(row: Row) {
    const init: Record<number, string> = {}
    row.fees.forEach(f => { init[f.id] = f.due > 0 ? String(f.due) : "" })
    setAmounts(init)
    setMethod("CASH")
    setError("")
    setSuccess("")
    setTarget(row)
  }

  async function collect() {
    if (!target) return
    const unpaid = target.fees.filter(f => f.due > 0 && Number(amounts[f.id] || 0) > 0)
    if (unpaid.length === 0) { setError("Enter an amount for at least one fee"); return }
    setSaving(true); setError("")
    try {
      for (const fee of unpaid) {
        const res = await fetch("/api/payments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentFeeId: fee.id, amount: Number(amounts[fee.id]), method }),
        })
        if (!res.ok) { const d = await res.json(); throw new Error(d.error ?? "Payment failed") }
      }
      setSuccess("Payment recorded!")
      // update row optimistically
      setRows(prev => prev.map(r => {
        if (r.id !== target.id) return r
        const updatedFees = r.fees.map(f => {
          const paid = Number(amounts[f.id] || 0)
          if (paid <= 0) return f
          const newPaid = f.paid + paid
          const newDue = Math.max(0, f.net - newPaid)
          const newStatus = newDue === 0 ? "PAID" : newPaid > 0 ? "PARTIAL" : f.status
          return { ...f, paid: newPaid, due: newDue, status: newStatus }
        })
        const totalPaid = updatedFees.reduce((a, f) => a + f.paid, 0)
        const totalDue  = updatedFees.reduce((a, f) => a + f.due, 0)
        const statuses  = updatedFees.map(f => f.status)
        let status: Status = "PENDING"
        if (statuses.every(s => s === "PAID" || s === "WAIVED")) status = "PAID"
        else if (statuses.some(s => s === "OVERDUE")) status = "OVERDUE"
        else if (statuses.some(s => s === "PARTIAL")) status = "PARTIAL"
        return { ...r, fees: updatedFees, totalPaid, totalDue, status }
      }))
      setTimeout(() => { setTarget(null); router.refresh() }, 800)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value); else params.delete(key)
    if (key === "classId") params.delete("batchId")
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  function updateMonthYear(m: number, y: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("month", String(m))
    params.set("year", String(y))
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  const selectedClass = classes.find(c => c.id === currentClassId)
  const counts = {
    paid:    rows.filter(r => r.status === "PAID").length,
    partial: rows.filter(r => r.status === "PARTIAL").length,
    pending: rows.filter(r => r.status === "PENDING").length,
    overdue: rows.filter(r => r.status === "OVERDUE").length,
    none:    rows.filter(r => r.status === "NONE").length,
    total:   rows.length,
  }

  const STAT_CARDS = [
    { label: "Paid",      count: counts.paid,    color: "text-green-600",  border: "border-green-400",  bg: "bg-green-50"  },
    { label: "Partial",   count: counts.partial,  color: "text-blue-500",   border: "border-blue-400",   bg: "bg-blue-50"   },
    { label: "Unpaid",    count: counts.pending,  color: "text-yellow-600", border: "border-yellow-400", bg: "bg-yellow-50" },
    { label: "Overdue",   count: counts.overdue,  color: "text-red-500",    border: "border-red-400",    bg: "bg-red-50"    },
    { label: "No Record", count: counts.none,     color: "text-gray-400",   border: "border-gray-300",   bg: "bg-gray-50"   },
  ]

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {STAT_CARDS.map(c => (
          <div key={c.label} className={`rounded-xl border-l-4 ${c.border} ${c.bg} p-4`}>
            <p className={`text-2xl font-bold ${c.color}`}>{c.count}</p>
            <p className="text-xs text-gray-500 mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 8h10M10 12h4" /></svg>
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <select value={currentClassId ?? ""} onChange={e => update("classId", e.target.value)} className={SEL}>
              <option value="">All Classes</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>{CHV}
          </div>
          {selectedClass && selectedClass.batches.length > 0 && (
            <div className="relative">
              <select value={currentBatchId ?? ""} onChange={e => update("batchId", e.target.value)} className={SEL}>
                <option value="">All Batches</option>
                {selectedClass.batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>{CHV}
            </div>
          )}
          <MonthYearPicker month={currentMonth} year={currentYear} onChange={updateMonthYear} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3">Student</th>
                <th className="text-left px-4 py-3">Class / Batch</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Guardian</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Due (BDT)</th>
                <th className="text-right px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map(r => {
                const meta = STATUS_META[r.status]
                const Icon = meta.icon
                const canPay = r.status !== "PAID" && r.status !== "NONE"
                return (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{r.name}</p>
                      <p className="text-xs text-gray-400">{r.studentId}{r.roll ? ` · Roll ${r.roll}` : ""}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-700">{r.class.name}</p>
                      {r.batch && <p className="text-xs text-gray-400">{r.batch.name}</p>}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {r.guardian ? (
                        <div>
                          <p className="text-gray-700 text-xs">{r.guardian.name}</p>
                          <p className="text-xs text-gray-400 flex items-center gap-1"><Phone className="w-3 h-3" />{r.guardian.phone}</p>
                        </div>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <Icon className={`w-4 h-4 ${meta.color}`} />
                        <Badge variant={meta.badge as any}>{meta.label}</Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold">
                      {r.totalDue > 0
                        ? <span className="text-red-500">{r.totalDue.toLocaleString()}</span>
                        : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {canPay && (
                          <button onClick={() => openCollect(r)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-[#1A2E6B] text-white hover:bg-[#1A2E6B]/90 font-medium transition-colors">
                            <Banknote className="w-3.5 h-3.5" /> Collect
                          </button>
                        )}
                        <Link href={`/dashboard/fees/${r.id}`}
                          className="text-xs px-2 py-1 rounded border border-gray-200 text-gray-500 hover:border-[#1A2E6B]/30 hover:text-[#1A2E6B]">
                          Ledger
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">No students found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collect payment modal */}
      <Modal open={!!target} onClose={() => setTarget(null)} title="Collect Payment" size="md">
        {target && (
          <div className="space-y-4">
            {/* Student info */}
            <div className="flex items-center gap-3 bg-[#1A2E6B]/5 rounded-lg px-4 py-3">
              <div className="w-9 h-9 rounded-full bg-[#1A2E6B] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {target.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{target.name}</p>
                <p className="text-xs text-gray-500">{target.studentId} · {target.class.name}{target.batch ? ` · ${target.batch.name}` : ""}</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs text-gray-400">Month</p>
                <p className="text-sm font-semibold text-[#1A2E6B]">{MONTH_NAMES[currentMonth - 1]} {currentYear}</p>
              </div>
            </div>

            {/* Fee lines */}
            <div className="space-y-2">
              {target.fees.map(f => (
                <div key={f.id} className={`rounded-lg border px-4 py-3 ${f.due <= 0 ? "border-green-200 bg-green-50 opacity-60" : "border-gray-200 bg-white"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-800">{f.categoryName}</span>
                    {f.due <= 0
                      ? <span className="text-xs text-green-600 font-semibold">✓ Paid</span>
                      : <span className="text-xs text-red-500 font-semibold">Due: ৳{f.due.toLocaleString()}</span>}
                  </div>
                  {f.due > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 w-24">Amount (BDT)</span>
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-mono">৳</span>
                        <input
                          type="number"
                          min={0}
                          max={f.due}
                          value={amounts[f.id] ?? ""}
                          onChange={e => setAmounts(prev => ({ ...prev, [f.id]: e.target.value }))}
                          className="w-full pl-7 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] font-mono"
                          placeholder={String(f.due)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Payment method */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                {METHODS.map(m => (
                  <button key={m.value} onClick={() => setMethod(m.value)}
                    className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${method === m.value ? "border-[#1A2E6B] bg-[#1A2E6B]/5 text-[#1A2E6B]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Total being collected */}
            {(() => {
              const total = target.fees.reduce((a, f) => a + (Number(amounts[f.id] || 0)), 0)
              return total > 0 ? (
                <div className="flex items-center justify-between bg-[#1A2E6B]/5 rounded-lg px-4 py-2.5">
                  <span className="text-sm text-gray-600">Total collecting</span>
                  <span className="text-lg font-bold text-[#1A2E6B] font-mono">৳{total.toLocaleString()}</span>
                </div>
              ) : null
            })()}

            {error && <p className="text-sm text-red-600 bg-red-50 rounded px-3 py-2">{error}</p>}
            {success && <p className="text-sm text-green-600 bg-green-50 rounded px-3 py-2">✓ {success}</p>}

            <div className="flex gap-2 pt-1">
              <Button onClick={collect} loading={saving} className="flex-1">
                <Banknote className="w-4 h-4" /> Confirm Collection
              </Button>
              <Button variant="outline" onClick={() => setTarget(null)}>Cancel</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
