"use client"
import { useState, useTransition } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { AlertCircle, Send, Phone, ChevronLeft, ChevronRight } from "lucide-react"
import { MONTH_NAMES } from "@/lib/receipt"

interface DueStudent {
  id: string
  studentId: string
  name: string
  class: { name: string }
  batch: { name: string } | null
  guardian: { name: string; phone: string } | null
  totalDue: number
  feeCount: number
}

interface Props {
  students: DueStudent[]
  classes: { id: number; name: string; batches: { id: number; name: string }[] }[]
  currentClassId?: number
  currentBatchId?: number
  currentMonth?: number
  currentYear?: number
}

const MONTHS = [{ value: "", label: "All Months" }, ...MONTH_NAMES.map((m, i) => ({ value: i + 1, label: m }))]
const YEARS = [2024, 2025, 2026, 2027].map(y => ({ value: y, label: String(y) }))

export function DuesClient({ students, classes, currentClassId, currentBatchId, currentMonth, currentYear }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [sending, setSending] = useState(false)
  const [sentMap, setSentMap] = useState<Record<string, boolean>>({})

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value); else params.delete(key)
    if (key === "classId") params.delete("batchId")
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  function toggleAll() {
    if (selected.size === students.length) setSelected(new Set())
    else setSelected(new Set(students.map(s => s.id)))
  }

  async function sendSms(ids: string[]) {
    setSending(true)
    const res = await fetch("/api/due-sms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentIds: ids }),
    })
    const data = await res.json()
    setSending(false)
    const map: Record<string, boolean> = {}
    ids.forEach(id => { map[id] = true })
    setSentMap(prev => ({ ...prev, ...map }))
    alert(`SMS sent to ${data.sent} guardian${data.sent !== 1 ? "s" : ""}`)
  }

  const selectedClass = classes.find(c => c.id === currentClassId)

  return (
    <div>
      {/* Filters */}
      {(() => {
        const selCls = "pl-3 pr-9 py-2.5 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 font-medium appearance-none cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] hover:border-gray-400"
        const chevron = <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5"><svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg></div>
        return (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 8h10M10 12h4" /></svg>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filters</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="relative"><select value={currentClassId ?? ""} onChange={e => updateFilter("classId", e.target.value)} className={selCls}><option value="">All Classes</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>{chevron}</div>
              {selectedClass && selectedClass.batches.length > 0 && (
                <div className="relative"><select value={currentBatchId ?? ""} onChange={e => updateFilter("batchId", e.target.value)} className={selCls}><option value="">All Batches</option>{selectedClass.batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select>{chevron}</div>
              )}
              <div className="relative"><select value={currentMonth ?? ""} onChange={e => updateFilter("month", e.target.value)} className={selCls}>{MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select>{chevron}</div>
              <div className="relative"><select value={currentYear ?? ""} onChange={e => updateFilter("year", e.target.value)} className={selCls}>{YEARS.map(y => <option key={y.value} value={y.value}>{y.label}</option>)}</select>{chevron}</div>
            </div>
          </div>
        )
      })()}

      {students.length === 0 ? (
        <EmptyState icon={AlertCircle} title="No outstanding dues" description="All fees are paid for the selected filters." />
      ) : (
        <div className="space-y-3">
          {/* Bulk actions */}
          {selected.size > 0 && (
            <div className="flex items-center gap-3 bg-[#1A2E6B]/5 border border-[#1A2E6B]/20 rounded-xl px-4 py-2">
              <span className="text-sm text-[#1A2E6B] font-medium">{selected.size} selected</span>
              <Button size="sm" onClick={() => sendSms(Array.from(selected))} loading={sending}>
                <Send className="w-3.5 h-3.5" /> Send Due SMS
              </Button>
              <button onClick={() => setSelected(new Set())} className="text-xs text-gray-400 hover:text-gray-600 ml-auto">Clear</button>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3 w-10">
                    <input type="checkbox" checked={selected.size === students.length && students.length > 0}
                      onChange={toggleAll} className="w-4 h-4 rounded text-[#1A2E6B]" />
                  </th>
                  <th className="text-left px-4 py-3">Student</th>
                  <th className="text-left px-4 py-3">Class / Batch</th>
                  <th className="text-left px-4 py-3">Guardian</th>
                  <th className="text-right px-4 py-3">Due (BDT)</th>
                  <th className="text-center px-4 py-3">Fees</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={selected.has(s.id)} onChange={e => {
                        const next = new Set(selected)
                        if (e.target.checked) next.add(s.id); else next.delete(s.id)
                        setSelected(next)
                      }} className="w-4 h-4 rounded text-[#1A2E6B]" />
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/fees/${s.id}`} className="font-medium text-gray-900 hover:text-[#1A2E6B]">{s.name}</Link>
                      <p className="text-xs text-gray-400">{s.studentId}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-700">{s.class.name}</p>
                      {s.batch && <p className="text-xs text-gray-400">{s.batch.name}</p>}
                    </td>
                    <td className="px-4 py-3">
                      {s.guardian ? (
                        <div>
                          <p className="text-gray-700">{s.guardian.name}</p>
                          <p className="text-xs text-gray-400 flex items-center gap-1"><Phone className="w-3 h-3" />{s.guardian.phone}</p>
                        </div>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-red-500">{s.totalDue.toLocaleString()}</td>
                    <td className="px-4 py-3 text-center text-gray-500">{s.feeCount}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/dashboard/fees/${s.id}`}
                          className="text-xs px-2 py-1 rounded text-[#1A2E6B] hover:bg-[#1A2E6B]/5 border border-[#1A2E6B]/20">
                          Ledger
                        </Link>
                        {s.guardian?.phone && !sentMap[s.id] && (
                          <button onClick={() => sendSms([s.id])} disabled={sending}
                            className="p-1.5 text-gray-400 hover:text-[#3DB8E8] rounded hover:bg-gray-100 disabled:opacity-40" title="Send Due SMS">
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {sentMap[s.id] && <span className="text-xs text-green-500">✓ Sent</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
