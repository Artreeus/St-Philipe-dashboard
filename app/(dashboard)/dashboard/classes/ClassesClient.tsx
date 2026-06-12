"use client"
import { useState } from "react"
import { Plus, BookOpen, Users, Layers, Pencil, Trash2, ChevronDown, ChevronRight } from "lucide-react"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { EmptyState } from "@/components/ui/EmptyState"
import { useRouter } from "next/navigation"

interface ClassData {
  id: number
  name: string
  order: number
  _count: { students: number; batches: number; subjects: number }
}

interface Teacher { id: string; name: string }

interface Props {
  initialClasses: ClassData[]
  teachers: Teacher[]
}

export function ClassesClient({ initialClasses, teachers }: Props) {
  const router = useRouter()
  const [classes, setClasses] = useState(initialClasses)
  const [addOpen, setAddOpen] = useState(false)
  const [editClass, setEditClass] = useState<ClassData | null>(null)
  const [deleteClass, setDeleteClass] = useState<ClassData | null>(null)
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleAdd() {
    if (!name.trim()) return
    setLoading(true); setError("")
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), order: classes.length }),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) { setError(data.error ?? "Failed"); return }
    setClasses([...classes, { ...data, _count: { students: 0, batches: 0, subjects: 0 } }])
    setName(""); setAddOpen(false)
  }

  async function handleEdit() {
    if (!editClass || !name.trim()) return
    setLoading(true); setError("")
    const res = await fetch(`/api/classes/${editClass.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) { setError(data.error ?? "Failed"); return }
    setClasses(classes.map(c => c.id === editClass.id ? { ...c, name: data.name } : c))
    setEditClass(null); setName("")
  }

  async function handleDelete() {
    if (!deleteClass) return
    setLoading(true)
    const res = await fetch(`/api/classes/${deleteClass.id}`, { method: "DELETE" })
    setLoading(false)
    if (!res.ok) {
      const data = await res.json()
      alert(data.error ?? "Cannot delete"); return
    }
    setClasses(classes.filter(c => c.id !== deleteClass.id))
    setDeleteClass(null)
  }

  return (
    <div>
      <PageHeader
        title="Classes & Batches"
        subtitle={`${classes.length} class${classes.length !== 1 ? "es" : ""} configured`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Classes" }]}
        action={
          <Button onClick={() => { setName(""); setAddOpen(true) }} size="sm">
            <Plus className="w-4 h-4" /> Add Class
          </Button>
        }
      />

      {classes.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No classes yet"
          description="Add your first class to get started."
          action={<Button onClick={() => setAddOpen(true)} size="sm"><Plus className="w-4 h-4" /> Add Class</Button>}
        />
      ) : (
        <div className="space-y-3">
          {classes.map(cls => (
            <ClassRow
              key={cls.id}
              cls={cls}
              teachers={teachers}
              onEdit={() => { setName(cls.name); setEditClass(cls) }}
              onDelete={() => setDeleteClass(cls)}
              onRefresh={() => router.refresh()}
            />
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Class">
        <div className="space-y-4">
          <Input label="Class Name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. SSC, HSC, Class 8" required />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} loading={loading}>Add Class</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editClass} onClose={() => setEditClass(null)} title="Edit Class">
        <div className="space-y-4">
          <Input label="Class Name" value={name} onChange={e => setName(e.target.value)} required />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setEditClass(null)}>Cancel</Button>
            <Button onClick={handleEdit} loading={loading}>Save</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteClass} onClose={() => setDeleteClass(null)} title="Delete Class" size="sm">
        <p className="text-sm text-gray-600 mb-4">
          Are you sure you want to delete <strong>{deleteClass?.name}</strong>? This cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => setDeleteClass(null)}>Cancel</Button>
          <Button variant="destructive" onClick={handleDelete} loading={loading}>Delete</Button>
        </div>
      </Modal>
    </div>
  )
}

function ClassRow({ cls, teachers, onEdit, onDelete, onRefresh }: {
  cls: ClassData; teachers: Teacher[]
  onEdit: () => void; onDelete: () => void; onRefresh: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [batches, setBatches] = useState<any[]>([])
  const [batchLoaded, setBatchLoaded] = useState(false)
  const [addBatchOpen, setAddBatchOpen] = useState(false)
  const [batchForm, setBatchForm] = useState({ name: "", teacherId: "", room: "", timeStart: "", timeEnd: "", days: [] as string[], capacity: "" })
  const [loading, setLoading] = useState(false)

  const DAYS = ["SAT","SUN","MON","TUE","WED","THU","FRI"]

  async function loadBatches() {
    if (batchLoaded) return
    const res = await fetch(`/api/classes/${cls.id}/batches`)
    if (res.ok) { setBatches(await res.json()); setBatchLoaded(true) }
  }

  async function handleExpand() {
    if (!expanded) await loadBatches()
    setExpanded(!expanded)
  }

  async function handleAddBatch() {
    setLoading(true)
    const res = await fetch(`/api/classes/${cls.id}/batches`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...batchForm,
        capacity: batchForm.capacity ? Number(batchForm.capacity) : null,
        teacherId: batchForm.teacherId || null,
      }),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) { alert(data.error ?? "Failed"); return }
    setBatches([...batches, { ...data, _count: { students: 0 } }])
    setAddBatchOpen(false)
    setBatchForm({ name: "", teacherId: "", room: "", timeStart: "", timeEnd: "", days: [], capacity: "" })
    onRefresh()
  }

  async function toggleBatch(batchId: number, isActive: boolean) {
    await fetch(`/api/batches/${batchId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    })
    setBatches(batches.map(b => b.id === batchId ? { ...b, isActive: !isActive } : b))
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <button onClick={handleExpand} className="text-gray-400 hover:text-[#1A2E6B]">
            {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          <div>
            <p className="font-semibold text-[#1A2E6B]">{cls.name}</p>
            <p className="text-xs text-gray-400">
              {cls._count.batches} batch{cls._count.batches !== 1 ? "es" : ""} · {cls._count.students} student{cls._count.students !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onEdit} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100"><Pencil className="w-3.5 h-3.5" /></button>
          <button onClick={onDelete} className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-4 py-3 space-y-2 bg-gray-50">
          {batches.length === 0 && !addBatchOpen && (
            <p className="text-sm text-gray-400 py-2">No batches yet.</p>
          )}
          {batches.map(b => (
            <div key={b.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-gray-100">
              <div>
                <span className="text-sm font-medium text-gray-800">{b.name}</span>
                {b.timeStart && <span className="text-xs text-gray-400 ml-2">{b.timeStart}–{b.timeEnd}</span>}
                {b.teacher && <span className="text-xs text-gray-400 ml-2">· {b.teacher.name}</span>}
                <span className="text-xs text-gray-400 ml-2">· {b._count?.students ?? 0} students</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={b.isActive ? "active" : "inactive"}>{b.isActive ? "Active" : "Inactive"}</Badge>
                <button onClick={() => toggleBatch(b.id, b.isActive)} className="text-xs text-gray-400 hover:text-[#1A2E6B] underline">
                  {b.isActive ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          ))}

          {addBatchOpen ? (
            <div className="bg-white rounded-lg border border-[#3DB8E8]/30 p-3 space-y-3">
              <p className="text-sm font-medium text-[#1A2E6B]">New Batch</p>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Batch Name" value={batchForm.name} onChange={e => setBatchForm({...batchForm, name: e.target.value})} placeholder="Morning" required />
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Teacher</label>
                  <select value={batchForm.teacherId} onChange={e => setBatchForm({...batchForm, teacherId: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]">
                    <option value="">No teacher</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <Input label="Room" value={batchForm.room} onChange={e => setBatchForm({...batchForm, room: e.target.value})} placeholder="Room 101" />
                <Input label="Capacity" type="number" value={batchForm.capacity} onChange={e => setBatchForm({...batchForm, capacity: e.target.value})} />
                <Input label="Time Start" type="time" value={batchForm.timeStart} onChange={e => setBatchForm({...batchForm, timeStart: e.target.value})} />
                <Input label="Time End" type="time" value={batchForm.timeEnd} onChange={e => setBatchForm({...batchForm, timeEnd: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">Days</label>
                <div className="flex gap-1.5 flex-wrap">
                  {DAYS.map(d => (
                    <button key={d} type="button"
                      onClick={() => setBatchForm(f => ({ ...f, days: f.days.includes(d) ? f.days.filter(x => x !== d) : [...f.days, d] }))}
                      className={`px-2.5 py-1 rounded text-xs font-medium border transition ${batchForm.days.includes(d) ? "bg-[#1A2E6B] text-white border-[#1A2E6B]" : "bg-white text-gray-600 border-gray-300"}`}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setAddBatchOpen(false)}>Cancel</Button>
                <Button size="sm" onClick={handleAddBatch} loading={loading}>Add Batch</Button>
              </div>
            </div>
          ) : (
            <button onClick={() => setAddBatchOpen(true)} className="flex items-center gap-1.5 text-sm text-[#3DB8E8] hover:text-[#1A2E6B] font-medium">
              <Plus className="w-3.5 h-3.5" /> Add Batch
            </button>
          )}
        </div>
      )}
    </div>
  )
}
