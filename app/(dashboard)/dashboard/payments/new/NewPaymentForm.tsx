"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Input, Select } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { Search } from "lucide-react"
import { monthYearLabel } from "@/lib/receipt"

interface StudentOption { id: string; name: string; studentId: string; class: { name: string } }
interface UnpaidFee {
  id: number
  amount: number
  discount: number
  month: number | null
  year: number | null
  status: string
  category: { name: string }
  payments: { amount: number }[]
}

interface Props {
  initialStudent: StudentOption | null
  unpaidFees: UnpaidFee[]
  preselectedFeeId: number | null
}

const METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "MOBILE_BANKING", label: "Mobile Banking" },
  { value: "CHEQUE", label: "Cheque" },
]

export function NewPaymentForm({ initialStudent, unpaidFees: initialFees, preselectedFeeId }: Props) {
  const router = useRouter()
  const [student, setStudent] = useState<StudentOption | null>(initialStudent)
  const [unpaidFees, setUnpaidFees] = useState<UnpaidFee[]>(initialFees)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<StudentOption[]>([])
  const [searching, setSearching] = useState(false)
  const [loadingFees, setLoadingFees] = useState(false)

  const [selectedFeeId, setSelectedFeeId] = useState<number>(preselectedFeeId ?? (initialFees[0]?.id ?? 0))
  const [amount, setAmount] = useState("")
  const [method, setMethod] = useState("CASH")
  const [paidAt, setPaidAt] = useState(new Date().toISOString().split("T")[0])
  const [notes, setNotes] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const selectedFee = unpaidFees.find(f => f.id === selectedFeeId)

  useEffect(() => {
    if (selectedFee) {
      const paid = selectedFee.payments.reduce((s, p) => s + p.amount, 0)
      const remaining = Math.max(0, selectedFee.amount - selectedFee.discount - paid)
      setAmount(String(remaining))
    }
  }, [selectedFeeId])

  async function searchStudents() {
    if (!searchQuery.trim()) return
    setSearching(true)
    const res = await fetch(`/api/students?search=${encodeURIComponent(searchQuery)}&limit=10`)
    const data = await res.json()
    setSearchResults(data.students ?? [])
    setSearching(false)
  }

  async function selectStudent(s: StudentOption) {
    setStudent(s)
    setSearchResults([])
    setSearchQuery("")
    setLoadingFees(true)
    const res = await fetch(`/api/students/${s.id}/fees`)
    const fees = await res.json()
    const unpaid = fees.filter((f: any) => ["PENDING", "PARTIAL", "OVERDUE"].includes(f.status))
    setUnpaidFees(unpaid)
    setSelectedFeeId(unpaid[0]?.id ?? 0)
    setLoadingFees(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedFeeId) { setError("Select a fee to pay"); return }
    if (!amount || Number(amount) <= 0) { setError("Enter a valid amount"); return }
    setSaving(true); setError("")
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentFeeId: selectedFeeId, amount: Number(amount), method, paidAt, notes }),
    })
    const data = await res.json()
    setSaving(false)
    if (!res.ok) { setError(data.error ?? "Failed to record payment"); return }
    router.push(`/dashboard/payments/${data.id}`)
    router.refresh()
  }

  const paid = selectedFee?.payments.reduce((s, p) => s + p.amount, 0) ?? 0
  const net = selectedFee ? selectedFee.amount - selectedFee.discount : 0
  const remaining = Math.max(0, net - paid)

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
      {/* Student selection */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[#1A2E6B] border-b pb-2">Student</h3>
        {student ? (
          <div className="flex items-center justify-between bg-[#1A2E6B]/5 rounded-lg px-3 py-2">
            <div>
              <p className="font-medium text-gray-900">{student.name}</p>
              <p className="text-xs text-gray-500">{student.studentId} · {student.class.name}</p>
            </div>
            <button type="button" onClick={() => { setStudent(null); setUnpaidFees([]); setSelectedFeeId(0) }}
              className="text-xs text-gray-400 hover:text-red-500">Change</button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex gap-2">
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => e.key === "Enter" && (e.preventDefault(), searchStudents())}
                placeholder="Search student name or ID…"
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]" />
              <Button type="button" variant="outline" size="sm" onClick={searchStudents} loading={searching}>
                <Search className="w-4 h-4" />
              </Button>
            </div>
            {searchResults.length > 0 && (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                {searchResults.map(s => (
                  <button key={s.id} type="button" onClick={() => selectStudent(s)}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-gray-50 border-b last:border-0 text-left">
                    <span className="text-sm font-medium">{s.name}</span>
                    <span className="text-xs text-gray-400">{s.studentId} · {s.class.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Fee selection */}
      {student && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#1A2E6B] border-b pb-2">Select Fee</h3>
          {loadingFees ? (
            <p className="text-sm text-gray-400">Loading fees…</p>
          ) : unpaidFees.length === 0 ? (
            <p className="text-sm text-gray-400">No outstanding fees for this student.</p>
          ) : (
            <div className="space-y-2">
              {unpaidFees.map(fee => {
                const p = fee.payments.reduce((s, py) => s + py.amount, 0)
                const rem = Math.max(0, fee.amount - fee.discount - p)
                return (
                  <label key={fee.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${selectedFeeId === fee.id ? "border-[#1A2E6B] bg-[#1A2E6B]/5" : "border-gray-200 hover:border-gray-300"}`}>
                    <input type="radio" name="fee" value={fee.id} checked={selectedFeeId === fee.id}
                      onChange={() => setSelectedFeeId(fee.id)} className="text-[#1A2E6B]" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{fee.category.name} — {monthYearLabel(fee.month, fee.year)}</p>
                      <p className="text-xs text-gray-400">
                        BDT {fee.amount.toLocaleString()}{fee.discount > 0 ? ` - ${fee.discount.toLocaleString()} discount` : ""} · Remaining: <span className="text-red-500 font-medium">{rem.toLocaleString()}</span>
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${fee.status === "OVERDUE" ? "bg-red-50 text-red-600" : fee.status === "PARTIAL" ? "bg-yellow-50 text-yellow-600" : "bg-gray-100 text-gray-500"}`}>{fee.status}</span>
                  </label>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Payment details */}
      {selectedFeeId > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#1A2E6B] border-b pb-2">Payment Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input label={`Amount (BDT) · Remaining: ${remaining.toLocaleString()}`} type="number" min={1}
              max={remaining} value={amount} onChange={e => setAmount(e.target.value)} required />
            <Select label="Payment Method" value={method} onChange={e => setMethod(e.target.value)} options={METHODS} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Payment Date" type="date" value={paidAt} onChange={e => setPaidAt(e.target.value)} />
            <Input label="Notes (optional)" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional remarks" />
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" loading={saving} disabled={!selectedFeeId}>Record Payment</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
