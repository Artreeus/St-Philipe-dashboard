"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { Input, Select, Textarea } from "@/components/ui/Input"
import { Badge } from "@/components/ui/Badge"
import { Plus, Pencil, Trash2, RefreshCw } from "lucide-react"
import { MONTH_NAMES } from "@/lib/receipt"

interface FeeCategory {
  id: number
  name: string
  amount: number
  isRecurring: boolean
  description: string | null
  isActive: boolean
  _count: { studentFees: number }
}
interface Batch { id: number; name: string }
interface Class { id: number; name: string; batches: Batch[] }

const MONTHS = MONTH_NAMES.map((m, i) => ({ value: i + 1, label: m }))
const YEARS = [2024, 2025, 2026, 2027].map(y => ({ value: y, label: String(y) }))

export function FeesClient({ categories: initial, classes }: { categories: FeeCategory[]; classes: Class[] }) {
  const router = useRouter()
  const [tab, setTab] = useState<"categories" | "assign">("categories")
  const [categories, setCategories] = useState(initial)

  // Category modal state
  const [showCatModal, setShowCatModal] = useState(false)
  const [editingCat, setEditingCat] = useState<FeeCategory | null>(null)
  const [catName, setCatName] = useState("")
  const [catAmount, setCatAmount] = useState("")
  const [catRecurring, setCatRecurring] = useState(true)
  const [catDesc, setCatDesc] = useState("")
  const [catSaving, setCatSaving] = useState(false)
  const [catError, setCatError] = useState("")

  function openCreate() {
    setEditingCat(null); setCatName(""); setCatAmount(""); setCatRecurring(true); setCatDesc(""); setCatError("")
    setShowCatModal(true)
  }
  function openEdit(c: FeeCategory) {
    setEditingCat(c); setCatName(c.name); setCatAmount(String(c.amount)); setCatRecurring(c.isRecurring); setCatDesc(c.description ?? ""); setCatError("")
    setShowCatModal(true)
  }

  async function saveCat() {
    if (!catName || !catAmount) { setCatError("Name and amount required"); return }
    setCatSaving(true); setCatError("")
    if (editingCat) {
      const res = await fetch(`/api/fee-categories/${editingCat.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: catName, amount: Number(catAmount), isRecurring: catRecurring, description: catDesc }),
      })
      const data = await res.json()
      if (!res.ok) { setCatError(data.error ?? "Failed"); setCatSaving(false); return }
      setCategories(prev => prev.map(c => c.id === editingCat.id ? { ...c, ...data } : c))
    } else {
      const res = await fetch("/api/fee-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: catName, amount: Number(catAmount), isRecurring: catRecurring, description: catDesc }),
      })
      const data = await res.json()
      if (!res.ok) { setCatError(data.error ?? "Failed"); setCatSaving(false); return }
      setCategories(prev => [...prev, { ...data, _count: { studentFees: 0 } }])
    }
    setCatSaving(false); setShowCatModal(false); router.refresh()
  }

  async function deleteCat(id: number) {
    if (!confirm("Delete this category?")) return
    const res = await fetch(`/api/fee-categories/${id}`, { method: "DELETE" })
    const data = await res.json()
    if (!res.ok) { alert(data.error); return }
    setCategories(prev => prev.filter(c => c.id !== id))
  }

  // Bulk assign state
  const [assignClassId, setAssignClassId] = useState<number>(0)
  const [assignBatchId, setAssignBatchId] = useState<number | null>(null)
  const [assignCatId, setAssignCatId] = useState<number>(0)
  const [assignMonth, setAssignMonth] = useState<number>(new Date().getMonth() + 1)
  const [assignYear, setAssignYear] = useState<number>(new Date().getFullYear())
  const [assignDueDate, setAssignDueDate] = useState("")
  const [assignDiscount, setAssignDiscount] = useState("0")
  const [assigning, setAssigning] = useState(false)
  const [assignResult, setAssignResult] = useState<{ created: number; skipped: number } | null>(null)
  const [assignError, setAssignError] = useState("")

  const selectedClass = classes.find(c => c.id === assignClassId)

  async function bulkAssign(e: React.FormEvent) {
    e.preventDefault()
    if (!assignClassId || !assignCatId) { setAssignError("Class and category required"); return }
    setAssigning(true); setAssignError(""); setAssignResult(null)
    const res = await fetch("/api/student-fees/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classId: assignClassId,
        batchId: assignBatchId,
        categoryId: assignCatId,
        month: assignMonth,
        year: assignYear,
        dueDate: assignDueDate || null,
        discount: Number(assignDiscount),
      }),
    })
    const data = await res.json()
    setAssigning(false)
    if (!res.ok) { setAssignError(data.error ?? "Failed"); return }
    setAssignResult(data)
  }

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-5 bg-gray-100 rounded-xl p-1 w-fit">
        {(["categories", "assign"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${tab === t ? "bg-white text-[#1A2E6B] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            {t === "categories" ? "Fee Categories" : "Assign Monthly Fee"}
          </button>
        ))}
      </div>

      {/* Fee Categories tab */}
      {tab === "categories" && (
        <div>
          <div className="flex justify-end mb-3">
            <Button size="sm" onClick={openCreate}><Plus className="w-4 h-4" /> New Category</Button>
          </div>
          {categories.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">No fee categories yet.</div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <th className="text-left px-4 py-3">Category</th>
                    <th className="text-left px-4 py-3">Amount (BDT)</th>
                    <th className="text-left px-4 py-3">Type</th>
                    <th className="text-left px-4 py-3">Assigned</th>
                    <th className="text-left px-4 py-3">Status</th>
                    <th className="text-right px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categories.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{c.name}</p>
                        {c.description && <p className="text-xs text-gray-400">{c.description}</p>}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-[#1A2E6B]">{c.amount.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant={c.isRecurring ? "secondary" : "accent"}>{c.isRecurring ? "Monthly" : "One-time"}</Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{c._count.studentFees} students</td>
                      <td className="px-4 py-3">
                        <Badge variant={c.isActive ? "active" : "inactive"}>{c.isActive ? "Active" : "Inactive"}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openEdit(c)} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100"><Pencil className="w-3.5 h-3.5" /></button>
                          <button onClick={() => deleteCat(c.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Assign tab */}
      {tab === "assign" && (
        <form onSubmit={bulkAssign} className="max-w-lg space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#1A2E6B] border-b pb-2">Bulk Assign Monthly Fee</h3>
            <p className="text-xs text-gray-400">Assigns the selected fee category to all active students in the chosen class/batch for a specific month. Existing assignments are skipped.</p>

            <div className="grid grid-cols-2 gap-4">
              <Select label="Class" required value={assignClassId || ""} onChange={e => { setAssignClassId(Number(e.target.value)); setAssignBatchId(null) }}
                options={classes.map(c => ({ value: c.id, label: c.name }))} placeholder="Select class" />
              <Select label="Batch (optional)" value={assignBatchId ?? ""} onChange={e => setAssignBatchId(e.target.value ? Number(e.target.value) : null)}
                options={selectedClass?.batches.map(b => ({ value: b.id, label: b.name })) ?? []} placeholder="All batches" disabled={!assignClassId} />
            </div>

            <Select label="Fee Category" required value={assignCatId || ""}
              onChange={e => setAssignCatId(Number(e.target.value))}
              options={categories.filter(c => c.isActive).map(c => ({ value: c.id, label: `${c.name} — BDT ${c.amount.toLocaleString()}` }))}
              placeholder="Select category" />

            <div className="grid grid-cols-2 gap-4">
              <Select label="Month" value={assignMonth} onChange={e => setAssignMonth(Number(e.target.value))} options={MONTHS} />
              <Select label="Year" value={assignYear} onChange={e => setAssignYear(Number(e.target.value))} options={YEARS} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input label="Due Date (optional)" type="date" value={assignDueDate} onChange={e => setAssignDueDate(e.target.value)} />
              <Input label="Discount (BDT)" type="number" min={0} value={assignDiscount} onChange={e => setAssignDiscount(e.target.value)} />
            </div>
          </div>

          {assignError && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{assignError}</p>}
          {assignResult && (
            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700">
              ✓ Created <strong>{assignResult.created}</strong> fee assignments · Skipped <strong>{assignResult.skipped}</strong> (already existed)
            </div>
          )}

          <Button type="submit" loading={assigning}><RefreshCw className="w-4 h-4" /> Assign Fees</Button>
        </form>
      )}

      {/* Category modal */}
      <Modal open={showCatModal} onClose={() => setShowCatModal(false)} title={editingCat ? "Edit Category" : "New Fee Category"}>
        <div className="space-y-4">
          <Input label="Category Name" value={catName} onChange={e => setCatName(e.target.value)} required placeholder="e.g. Monthly Tuition" />
          <Input label="Default Amount (BDT)" type="number" min={0} value={catAmount} onChange={e => setCatAmount(e.target.value)} required />
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setCatRecurring(true)}
              className={`flex-1 py-2 text-sm rounded-lg border font-medium transition ${catRecurring ? "bg-[#1A2E6B] text-white border-[#1A2E6B]" : "bg-white text-gray-500 border-gray-300"}`}>
              Monthly (Recurring)
            </button>
            <button type="button" onClick={() => setCatRecurring(false)}
              className={`flex-1 py-2 text-sm rounded-lg border font-medium transition ${!catRecurring ? "bg-[#C8922A] text-white border-[#C8922A]" : "bg-white text-gray-500 border-gray-300"}`}>
              One-time
            </button>
          </div>
          <Textarea label="Description (optional)" value={catDesc} onChange={e => setCatDesc(e.target.value)} placeholder="e.g. Monthly tuition fee for all students" />
          {catError && <p className="text-sm text-red-600">{catError}</p>}
          <div className="flex gap-2 pt-1">
            <Button onClick={saveCat} loading={catSaving}>{editingCat ? "Save Changes" : "Create"}</Button>
            <Button variant="outline" onClick={() => setShowCatModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
