"use client"
import { useState } from "react"
import { Plus, Trash2, BookOpen } from "lucide-react"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { EmptyState } from "@/components/ui/EmptyState"

interface Subject { id: number; name: string }
interface ClassWithSubjects { id: number; name: string; subjects: Subject[] }

export function SubjectsClient({ initialClasses }: { initialClasses: ClassWithSubjects[] }) {
  const [classes, setClasses] = useState(initialClasses)
  const [newSubject, setNewSubject] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState<number | null>(null)

  async function handleAdd(classId: number) {
    const name = (newSubject[classId] ?? "").trim()
    if (!name) return
    setLoading(classId)
    const res = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, classId }),
    })
    const data = await res.json()
    setLoading(null)
    if (!res.ok) { alert(data.error ?? "Failed"); return }
    setClasses(cls => cls.map(c => c.id === classId ? { ...c, subjects: [...c.subjects, data].sort((a,b) => a.name.localeCompare(b.name)) } : c))
    setNewSubject(s => ({ ...s, [classId]: "" }))
  }

  async function handleDelete(classId: number, subjectId: number) {
    if (!confirm("Delete this subject?")) return
    await fetch(`/api/subjects?id=${subjectId}`, { method: "DELETE" })
    setClasses(cls => cls.map(c => c.id === classId ? { ...c, subjects: c.subjects.filter(s => s.id !== subjectId) } : c))
  }

  return (
    <div>
      <PageHeader
        title="Subjects"
        subtitle="Manage subjects per class"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Subjects" }]}
      />

      {classes.length === 0 ? (
        <EmptyState icon={BookOpen} title="No classes found" description="Add classes first before managing subjects." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classes.map(cls => (
            <div key={cls.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold text-[#1A2E6B] mb-3">{cls.name}</h3>
              <div className="space-y-1.5 mb-3 min-h-[40px]">
                {cls.subjects.length === 0 && <p className="text-sm text-gray-400">No subjects yet.</p>}
                {cls.subjects.map(s => (
                  <div key={s.id} className="flex items-center justify-between py-1 px-2 rounded hover:bg-gray-50 group">
                    <span className="text-sm text-gray-700">{s.name}</span>
                    <button onClick={() => handleDelete(cls.id, s.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add subject…"
                  value={newSubject[cls.id] ?? ""}
                  onChange={e => setNewSubject(s => ({ ...s, [cls.id]: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && handleAdd(cls.id)}
                  className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]"
                />
                <Button size="sm" onClick={() => handleAdd(cls.id)} loading={loading === cls.id}>
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
