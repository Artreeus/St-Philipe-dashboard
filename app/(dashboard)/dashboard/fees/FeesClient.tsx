"use client"
import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import jsPDF from "jspdf"
import { loadImageAsDataUrl } from "@/lib/pdf"
import { MONTH_SHORT } from "@/lib/months"
import { Button } from "@/components/ui/Button"
import { Input, Select } from "@/components/ui/Input"
import { Modal } from "@/components/ui/Modal"
import { EmptyState } from "@/components/ui/EmptyState"
import { Wallet, GraduationCap, ChevronLeft, ChevronRight, CheckCircle2, Download, Copy } from "lucide-react"

interface StudentRow {
  id: string
  name: string
  roll: string | null
  photoUrl: string | null
  class: { id: number; name: string }
  batch: { id: number; name: string } | null
}

interface SearchResult {
  id: string
  name: string
  roll: string | null
  class: { name: string }
  batch: { name: string } | null
}

interface PaymentResult {
  receiptNumber: string
  amount: number
  months: number[]
  year: number
  paidAt: string
  student: { name: string; roll: string | null; class: { name: string }; batch: { name: string } | null }
}

interface Props {
  students: StudentRow[]
  total: number
  page: number
  pages: number
  paidMonths: Record<string, number[]>
  year: number
  todayYear: number
  todayMonth: number
}

const METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "BKASH", label: "bKash" },
  { value: "NAGAD", label: "Nagad" },
  { value: "BANK_TRANSFER", label: "Bank" },
]

function todayIso() {
  return new Date().toISOString().split("T")[0]
}

export function FeesClient({ students, total, page, pages, paidMonths, year, todayYear, todayMonth }: Props) {
  const router = useRouter()

  const [modalOpen, setModalOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<SearchResult | StudentRow | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)

  const [paidAt, setPaidAt] = useState(todayIso())
  const [method, setMethod] = useState("CASH")
  const [amount, setAmount] = useState("")
  const [months, setMonths] = useState<number[]>([])

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<PaymentResult | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!searchQuery.trim() || selectedStudent) {
      setSearchResults([])
      return
    }
    setSearching(true)
    const handle = setTimeout(async () => {
      const res = await fetch(`/api/students?search=${encodeURIComponent(searchQuery)}`)
      const data = await res.json()
      setSearchResults((data.students ?? []).slice(0, 8))
      setSearching(false)
    }, 300)
    return () => clearTimeout(handle)
  }, [searchQuery, selectedStudent])

  function openModal(student: StudentRow | null) {
    setSelectedStudent(student)
    setSearchQuery("")
    setSearchResults([])
    setPaidAt(todayIso())
    setMethod("CASH")
    setAmount("")
    setMonths([])
    setError("")
    setResult(null)
    setCopied(false)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
  }

  function toggleMonth(m: number) {
    setMonths(prev => (prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m].sort((a, b) => a - b)))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedStudent) { setError("Select a student"); return }
    if (!amount || Number(amount) <= 0) { setError("Enter a valid amount"); return }
    if (months.length === 0) { setError("Select at least one month"); return }

    setSaving(true)
    setError("")
    const res = await fetch("/api/fee-payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: selectedStudent.id, amount: Number(amount), method, months, year, paidAt }),
    })
    const data = await res.json()
    setSaving(false)
    if (!res.ok) {
      setError(data.error ?? "Failed to record payment")
      return
    }
    setResult(data)
    router.refresh()
  }

  async function downloadInvoice(payment: PaymentResult) {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a5" })
    const w = doc.internal.pageSize.getWidth()
    const h = doc.internal.pageSize.getHeight()

    doc.setDrawColor(190, 50, 50)
    doc.setLineWidth(0.6)
    doc.rect(6, 6, w - 12, h - 12)

    try {
      const logo = await loadImageAsDataUrl("/St-philipes-main-logo.png")
      doc.saveGraphicsState()
      doc.setGState(new (doc as any).GState({ opacity: 0.08 }))
      const size = 70
      doc.addImage(logo, "PNG", w / 2 - size / 2, h / 2 - size / 2, size, size)
      doc.restoreGraphicsState()
    } catch {
      // watermark optional
    }

    doc.setFont("helvetica", "bold")
    doc.setFontSize(20)
    doc.setTextColor(26, 46, 107)
    doc.text("John Sir's Insights", w / 2, 17, { align: "center" })

    doc.setFontSize(9)
    doc.setTextColor(190, 40, 40)
    doc.text("(Unleash Your Potential, Illuminate Your Path)", w / 2, 23, { align: "center" })

    doc.setTextColor(0, 0, 0)
    doc.text("Mobile: 01959-290578", w / 2, 28, { align: "center" })

    const section = `${payment.student.class.name}${payment.student.batch ? " - " + payment.student.batch.name : ""}`
    const paidDate = new Date(payment.paidAt)
    const dateLabel = `${String(paidDate.getDate()).padStart(2, "0")}.${String(paidDate.getMonth() + 1).padStart(2, "0")}.${String(paidDate.getFullYear()).slice(-2)}`
    const monthsLabel = payment.months.map(m => `${MONTH_SHORT[m - 1]}-${String(payment.year).slice(-2)}`).join(", ")

    let y = 40
    doc.setFont("helvetica", "normal")
    doc.setFontSize(11)
    doc.setTextColor(20, 20, 20)
    doc.text("Dear,", 16, y); y += 7
    doc.text(`Name : ${payment.student.name}`, 16, y); y += 7
    doc.text(`Section : ${section}`, 16, y); y += 7
    doc.text(`Roll : ${payment.student.roll ?? "-"}`, 16, y); y += 7
    doc.text(`Date : ${dateLabel}`, 16, y); y += 9

    doc.setFont("helvetica", "bold")
    const lines = doc.splitTextToSize(`Your Payment for ${monthsLabel} fees has been received.`, w - 32)
    doc.text(lines, 16, y); y += lines.length * 6 + 4

    doc.setFont("helvetica", "normal")
    doc.text("Thanks,", 16, y)

    doc.setFont("helvetica", "italic")
    doc.setFontSize(13)
    doc.text("- John Sir", w - 36, h - 14)

    doc.save(`Invoice-${payment.receiptNumber}.pdf`)
  }

  function paymentText(payment: PaymentResult) {
    const monthsLabel = payment.months.map(m => MONTH_SHORT[m - 1]).join(", ")
    return [
      `Student: ${payment.student.name}`,
      `Payment: BDT ${payment.amount.toLocaleString()}`,
      `For: ${monthsLabel} ${payment.year}`,
      `Receipt: ${payment.receiptNumber}`,
      "- John Sir",
    ].join("\n")
  }

  async function copyPaymentText(payment: PaymentResult) {
    await navigator.clipboard.writeText(paymentText(payment))
    setCopied(true)
  }

  function goPage(p: number) {
    const params = new URLSearchParams(window.location.search)
    params.set("page", String(p))
    router.push(`?${params.toString()}`)
  }

  return (
    <div>
      <div className="flex items-center justify-end mb-4">
        <Button size="sm" onClick={() => openModal(null)}>
          <Wallet className="w-4 h-4" /> Record Payment
        </Button>
      </div>

      {students.length === 0 ? (
        <EmptyState icon={GraduationCap} title="No students found" description="Try adjusting your filters." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[1100px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Student</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Roll</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Class / Batch</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Payment Status ({year})</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {s.photoUrl ? (
                          <Image src={s.photoUrl} alt={s.name} width={32} height={32} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#1A2E6B]/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#1A2E6B] text-xs font-bold">{s.name.charAt(0)}</span>
                          </div>
                        )}
                        <p className="font-medium text-gray-900">{s.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600 whitespace-nowrap">{s.roll ?? "—"}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="text-gray-800">{s.class.name}</p>
                      {s.batch && <p className="text-xs text-gray-400">{s.batch.name}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        {MONTH_SHORT.map((m, i) => {
                          const monthNum = i + 1
                          const paid = (paidMonths[s.id] ?? []).includes(monthNum)
                          const passed = year < todayYear || (year === todayYear && monthNum < todayMonth)
                          const color = paid
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200/85"
                            : passed
                            ? "bg-red-50 text-red-700 border-red-200/85"
                            : "bg-gray-50 text-gray-400 border-gray-200/60"
                          const statusText = paid ? "paid" : passed ? "due" : "upcoming"
                          return (
                            <div
                              key={monthNum}
                              title={`${m} ${year}: ${statusText}`}
                              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg border text-center min-w-[56px] select-none hover:scale-105 transition-transform duration-150 ${color}`}
                            >
                              <span className="text-[10px] font-bold uppercase tracking-wider leading-none">
                                {m}
                              </span>
                              <span className="text-[9px] font-medium mt-1 leading-none">
                                {statusText}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Button size="sm" variant="outline" onClick={() => openModal(s)}>
                        <Wallet className="w-3.5 h-3.5" /> Pay
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <p>Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of {total}</p>
          <div className="flex items-center gap-1">
            <button onClick={() => goPage(page - 1)} disabled={page === 1} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
              const p = page <= 3 ? i + 1 : page + i - 2
              if (p < 1 || p > pages) return null
              return (
                <button key={p} onClick={() => goPage(p)}
                  className={`w-8 h-8 rounded text-sm font-medium ${p === page ? "bg-[#1A2E6B] text-white" : "hover:bg-gray-100"}`}>
                  {p}
                </button>
              )
            })}
            <button onClick={() => goPage(page + 1)} disabled={page === pages} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={closeModal} title={result ? "Payment Recorded" : "Record Payment"}>
        {result ? (
          <div className="space-y-4 text-center py-2">
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Payment of BDT {result.amount.toLocaleString()} recorded for {result.student.name}.
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {result.months.map(m => MONTH_SHORT[m - 1]).join(", ")} {result.year} · Receipt {result.receiptNumber}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-left">
              <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 select-text">{paymentText(result)}</pre>
            </div>
            <div className="flex gap-2 justify-center pt-1">
              <Button size="sm" variant="outline" onClick={() => copyPaymentText(result)}>
                <Copy className="w-3.5 h-3.5" /> {copied ? "Copied" : "Copy Text"}
              </Button>
              <Button size="sm" onClick={() => downloadInvoice(result)}>
                <Download className="w-3.5 h-3.5" /> Download Invoice
              </Button>
              <Button size="sm" variant="outline" onClick={closeModal}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}

            {!selectedStudent ? (
              <div className="space-y-2">
                <Input
                  label="Student Name"
                  placeholder="Start typing a name…"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  autoFocus
                />
                {searching && <p className="text-xs text-gray-400">Searching…</p>}
                {searchResults.length > 0 && (
                  <div className="border border-gray-200 rounded-lg divide-y divide-gray-100 max-h-56 overflow-y-auto">
                    {searchResults.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => { setSelectedStudent(s); setSearchQuery(""); setSearchResults([]) }}
                        className="w-full flex items-center justify-between px-3 py-2 hover:bg-gray-50 text-left"
                      >
                        <span className="text-sm font-medium text-gray-800">{s.name}</span>
                        <span className="text-xs text-gray-400">
                          {s.class?.name}{s.batch ? " · " + s.batch.name : ""}{s.roll ? " · Roll " + s.roll : ""}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{selectedStudent.name}</p>
                  <p className="text-xs text-gray-400">
                    {selectedStudent.class?.name}
                    {selectedStudent.batch ? " · " + selectedStudent.batch.name : ""}
                    {selectedStudent.roll ? " · Roll " + selectedStudent.roll : ""}
                  </p>
                </div>
                <button type="button" onClick={() => setSelectedStudent(null)} className="text-xs font-medium text-[#1A2E6B] hover:underline">
                  Change
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Input label="Date" type="date" value={paidAt} onChange={e => setPaidAt(e.target.value)} required />
              <Select label="Payment Method" value={method} onChange={e => setMethod(e.target.value)} options={METHODS} />
            </div>

            <Input label="Amount (BDT)" type="number" min={1} value={amount} onChange={e => setAmount(e.target.value)} required />

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Payment For ({year})<span className="text-[#C8922A] ml-0.5">*</span>
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {MONTH_SHORT.map((m, i) => {
                  const val = i + 1
                  const active = months.includes(val)
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => toggleMonth(val)}
                      className={`px-2 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                        active ? "bg-[#1A2E6B] text-white border-[#1A2E6B]" : "bg-white text-gray-600 border-gray-300 hover:border-[#1A2E6B]/40"
                      }`}
                    >
                      {m}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <Button type="submit" loading={saving} disabled={!selectedStudent}>Record Payment</Button>
              <Button type="button" variant="outline" onClick={closeModal}>Cancel</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
