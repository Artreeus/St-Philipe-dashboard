"use client"
import { useState, useTransition } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { Badge } from "@/components/ui/Badge"
import { MonthYearPicker } from "@/components/ui/MonthYearPicker"
import { Plus, Pencil, Trash2, TrendingDown, Tag } from "lucide-react"

interface Expense {
  id: number
  title: string
  amount: number
  category: string
  month: number
  year: number
  date: string
  notes: string | null
  createdBy: { name: string }
}

interface Props {
  expenses: Expense[]
  byCategory: Record<string, number>
  total: number
  currentMonth: number
  currentYear: number
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]

export const EXPENSE_CATEGORIES = [
  "Rent",
  "Utilities",
  "Staff Salary",
  "Teacher Salary",
  "Maintenance",
  "Supplies",
  "Marketing",
  "Transport",
  "Other",
]

const CATEGORY_COLORS: Record<string, string> = {
  "Rent":            "bg-purple-100 text-purple-700",
  "Utilities":       "bg-blue-100 text-blue-700",
  "Staff Salary":    "bg-green-100 text-green-700",
  "Teacher Salary":  "bg-teal-100 text-teal-700",
  "Maintenance":     "bg-orange-100 text-orange-700",
  "Supplies":        "bg-yellow-100 text-yellow-700",
  "Marketing":       "bg-pink-100 text-pink-700",
  "Transport":       "bg-cyan-100 text-cyan-700",
  "Other":           "bg-gray-100 text-gray-600",
}

const SEL = "pl-3 pr-9 py-2 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8]"
const CHV = <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5"><svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg></div>

function blank() { return { title: "", amount: "", category: "Rent", date: new Date().toISOString().slice(0, 10), notes: "" } }

export function ExpensesClient({ expenses: initial, byCategory: initByCat, total: initTotal, currentMonth, currentYear }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()

  const [expenses, setExpenses] = useState(initial)
  const [byCategory, setByCategory] = useState(initByCat)
  const [total, setTotal] = useState(initTotal)

  // modal state
  const [mode, setMode] = useState<"add" | "edit" | null>(null)
  const [editTarget, setEditTarget] = useState<Expense | null>(null)
  const [form, setForm] = useState(blank())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [deleting, setDeleting] = useState<number | null>(null)

  function updateMonthYear(m: number, y: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("month", String(m))
    params.set("year", String(y))
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  function openAdd() {
    setForm(blank())
    setError("")
    setMode("add")
  }

  function openEdit(e: Expense) {
    setForm({ title: e.title, amount: String(e.amount), category: e.category, date: e.date.slice(0, 10), notes: e.notes ?? "" })
    setEditTarget(e)
    setError("")
    setMode("edit")
  }

  function rebuildTotals(list: Expense[]) {
    const cat: Record<string, number> = {}
    list.forEach(e => { cat[e.category] = (cat[e.category] ?? 0) + e.amount })
    setByCategory(cat)
    setTotal(list.reduce((s, e) => s + e.amount, 0))
  }

  async function save() {
    if (!form.title.trim()) { setError("Title is required"); return }
    if (!form.amount || Number(form.amount) <= 0) { setError("Enter a valid amount"); return }
    setSaving(true); setError("")

    const payload = {
      title: form.title.trim(),
      amount: Number(form.amount),
      category: form.category,
      month: currentMonth,
      year: currentYear,
      date: form.date || new Date().toISOString().slice(0, 10),
      notes: form.notes.trim() || null,
    }

    try {
      if (mode === "add") {
        const res = await fetch("/api/expenses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        if (!res.ok) { const d = await res.json(); throw new Error(d.error ?? "Failed") }
        const created = await res.json()
        const next = [created, ...expenses]
        setExpenses(next); rebuildTotals(next)
      } else if (editTarget) {
        const res = await fetch(`/api/expenses/${editTarget.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        if (!res.ok) { const d = await res.json(); throw new Error(d.error ?? "Failed") }
        const updated = await res.json()
        const next = expenses.map(e => e.id === editTarget.id ? updated : e)
        setExpenses(next); rebuildTotals(next)
      }
      setMode(null)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this expense?")) return
    setDeleting(id)
    await fetch(`/api/expenses/${id}`, { method: "DELETE" })
    const next = expenses.filter(e => e.id !== id)
    setExpenses(next); rebuildTotals(next)
    setDeleting(null)
  }

  const sortedCats = Object.entries(byCategory).sort((a, b) => b[1] - a[1])
  const maxCat = sortedCats[0]?.[1] ?? 1

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-1 bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
            <TrendingDown className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Total This Month</p>
            <p className="text-2xl font-bold text-gray-900 font-mono">৳{total.toLocaleString()}</p>
            <p className="text-xs text-gray-400">{MONTHS[currentMonth - 1]} {currentYear}</p>
          </div>
        </div>

        {/* Category breakdown bars */}
        <div className="sm:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" /> By Category
          </p>
          {sortedCats.length === 0 ? (
            <p className="text-sm text-gray-400">No expenses yet</p>
          ) : (
            <div className="space-y-2">
              {sortedCats.map(([cat, amt]) => (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-xs text-gray-600 w-32 truncate">{cat}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div className="bg-[#1A2E6B] h-2 rounded-full transition-all" style={{ width: `${(amt / maxCat) * 100}%` }} />
                  </div>
                  <span className="text-xs font-mono text-gray-700 w-20 text-right">৳{amt.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filters + Add */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-center gap-3">
        <MonthYearPicker month={currentMonth} year={currentYear} onChange={updateMonthYear} />
        <div className="ml-auto">
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-3.5 h-3.5" /> Add Expense
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Date</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Notes</th>
                <th className="text-right px-4 py-3">Amount (BDT)</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {expenses.map(e => (
                <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{e.title}</p>
                    <p className="text-xs text-gray-400">by {e.createdBy.name}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLORS[e.category] ?? "bg-gray-100 text-gray-600"}`}>
                      {e.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs hidden md:table-cell">
                    {new Date(e.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs hidden lg:table-cell max-w-[200px] truncate">
                    {e.notes || "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-gray-800">
                    {e.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(e)}
                        className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => remove(e.id)} disabled={deleting === e.id}
                        className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100 disabled:opacity-40">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">
                  No expenses recorded for {MONTHS[currentMonth - 1]} {currentYear}.
                </td></tr>
              )}
            </tbody>
            {expenses.length > 0 && (
              <tfoot>
                <tr className="bg-gray-50 border-t border-gray-200">
                  <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-gray-600">Total</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-gray-900">৳{total.toLocaleString()}</td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Add / Edit modal */}
      <Modal open={!!mode} onClose={() => setMode(null)} title={mode === "add" ? "Add Expense" : "Edit Expense"}>
        <div className="space-y-4">
          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Office rent, Electricity bill"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8]"
            />
          </div>

          {/* Category + Amount */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Category *</label>
              <div className="relative">
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className={SEL + " w-full"}>
                  {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>{CHV}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Amount (BDT) *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">৳</span>
                <input
                  type="number"
                  min={0}
                  value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  placeholder="0"
                  className="w-full pl-7 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] font-mono"
                />
              </div>
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8]"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Notes (optional)</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Any additional details..."
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] resize-none"
            />
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 rounded px-3 py-2">{error}</p>}

          <div className="flex gap-2 pt-1">
            <Button onClick={save} loading={saving} className="flex-1">
              {mode === "add" ? "Add Expense" : "Save Changes"}
            </Button>
            <Button variant="outline" onClick={() => setMode(null)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
