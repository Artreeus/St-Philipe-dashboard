"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { Input, Textarea } from "@/components/ui/Input"
import { Badge } from "@/components/ui/Badge"
import { Plus, Pencil, Trash2 } from "lucide-react"

interface Template {
  id: number
  name: string
  body: string
  variables: string[]
  isActive: boolean
}

const DEFAULT_VARS = [
  "guardian_name", "student_name", "obtained", "total", "percentage",
  "exam_title", "grade", "result",
]

export function TemplatesClient({ templates: initial }: { templates: Template[] }) {
  const router = useRouter()
  const [templates, setTemplates] = useState(initial)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Template | null>(null)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState("")
  const [body, setBody] = useState("")
  const [isActive, setIsActive] = useState(true)

  function openCreate() {
    setEditing(null)
    setName(""); setBody(""); setIsActive(true)
    setShowModal(true)
  }

  function openEdit(t: Template) {
    setEditing(t)
    setName(t.name); setBody(t.body); setIsActive(t.isActive)
    setShowModal(true)
  }

  async function save() {
    setSaving(true)
    const vars = (body.match(/\{(\w+)\}/g) ?? []).map(v => v.slice(1, -1))
    if (editing) {
      const res = await fetch(`/api/sms/templates/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, body, variables: vars, isActive }),
      })
      const updated = await res.json()
      setTemplates(prev => prev.map(t => t.id === editing.id ? updated : t))
    } else {
      const res = await fetch("/api/sms/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, body, variables: vars }),
      })
      const created = await res.json()
      setTemplates(prev => [...prev, created])
    }
    setSaving(false)
    setShowModal(false)
    router.refresh()
  }

  async function del(id: number) {
    if (!confirm("Delete this template?")) return
    await fetch(`/api/sms/templates/${id}`, { method: "DELETE" })
    setTemplates(prev => prev.filter(t => t.id !== id))
  }

  const varsInBody = body ? (body.match(/\{(\w+)\}/g) ?? []).map(v => v.slice(1, -1)) : []

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={openCreate}><Plus className="w-4 h-4" /> New Template</Button>
      </div>

      {templates.length === 0 ? (
        <div className="bg-[#3DB8E8]/10 border border-[#3DB8E8]/30 rounded-xl p-4 text-sm text-[#1A2E6B]">
          No templates yet. The default <code className="bg-white/60 px-1 rounded">exam_result</code> template is used automatically if none is created.
        </div>
      ) : (
        <div className="space-y-3">
          {templates.map(t => (
            <div key={t.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <code className="text-sm font-mono font-semibold text-[#1A2E6B] bg-[#1A2E6B]/5 px-2 py-0.5 rounded">{t.name}</code>
                    <Badge variant={t.isActive ? "active" : "inactive"}>{t.isActive ? "Active" : "Inactive"}</Badge>
                  </div>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{t.body}</p>
                  {t.variables.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {t.variables.map(v => (
                        <span key={v} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-mono">{`{${v}}`}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(t)} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => del(t.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? "Edit Template" : "New Template"} size="lg">
        <div className="space-y-4">
          <Input label="Template Name" value={name} onChange={e => setName(e.target.value)}
            placeholder="e.g. exam_result" helpText="Used internally to identify this template" />
          <Textarea label="Message Body" value={body} onChange={e => setBody(e.target.value)}
            placeholder="Dear {guardian_name}, {student_name} scored..." />

          {varsInBody.length > 0 && (
            <div>
              <p className="text-xs text-gray-500 mb-1">Variables detected:</p>
              <div className="flex flex-wrap gap-1">
                {varsInBody.map(v => (
                  <span key={v} className={`text-xs px-1.5 py-0.5 rounded font-mono border ${DEFAULT_VARS.includes(v) ? "bg-green-50 text-green-700 border-green-200" : "bg-yellow-50 text-yellow-700 border-yellow-200"}`}>
                    {`{${v}}`}
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1">Green = valid variable · Yellow = custom/unknown</p>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input type="checkbox" id="isActive" checked={isActive} onChange={e => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded text-[#1A2E6B]" />
            <label htmlFor="isActive" className="text-sm text-gray-700">Active</label>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={save} loading={saving}>{editing ? "Save Changes" : "Create Template"}</Button>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
