"use client"
import { useState } from "react"
import { Building2, Users, GraduationCap, BookOpen, LogIn, Plus, AlertTriangle, Pencil } from "lucide-react"
import { Button } from "@/components/ui/Button"

interface Org {
  id: string
  name: string
  slug: string
  isActive: boolean
  createdAt: Date
  _count: { users: number; students: number; classes: number }
}

interface Props {
  orgs: Org[]
  atLimit: boolean
}

export function OrgsClient({ orgs: initialOrgs, atLimit: initialAtLimit }: Props) {
  const [orgs, setOrgs] = useState(initialOrgs)
  const [atLimit, setAtLimit] = useState(initialAtLimit)
  const [entering, setEntering] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: "", slug: "" })
  const [createError, setCreateError] = useState<string | null>(null)
  const [createLoading, setCreateLoading] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ name: "", slug: "" })
  const [editError, setEditError] = useState<string | null>(null)
  const [editLoading, setEditLoading] = useState(false)

  async function handleEnter(id: string) {
    setEntering(id)
    try {
      const res = await fetch(`/api/organizations/${id}/enter`, { method: "POST" })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        alert(data.error ?? "Unable to enter organization")
        setEntering(null)
        return
      }
      window.location.href = "/dashboard"
    } catch {
      alert("Network error. Please try again.")
      setEntering(null)
    }
  }

  function toSlug(name: string) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  }

  function startEdit(org: Org) {
    setEditing(org.id)
    setEditForm({ name: org.name, slug: toSlug(org.name) })
    setEditError(null)
  }

  async function handleEditSave(id: string, e: React.FormEvent) {
    e.preventDefault()
    setEditError(null)
    setEditLoading(true)
    const res = await fetch(`/api/organizations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    })
    const data = await res.json()
    setEditLoading(false)
    if (!res.ok) {
      setEditError(data.error?.formErrors?.[0] ?? data.error ?? "Failed to update organization")
      return
    }
    setOrgs(orgs.map(o => (o.id === id ? { ...o, name: data.name, slug: data.slug } : o)))
    setEditing(null)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setCreateError(null)
    setCreateLoading(true)
    const res = await fetch("/api/organizations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setCreateLoading(false)
    if (!res.ok) {
      if (res.status === 503) {
        setCreateError(data.message)
      } else {
        setCreateError(data.error?.formErrors?.[0] ?? data.error ?? "Failed to create organization")
      }
      return
    }
    const updated = [...orgs, { ...data, _count: { users: 0, students: 0, classes: 0 } }]
    setOrgs(updated)
    setAtLimit(updated.length >= 3)
    setCreating(false)
    setForm({ name: "", slug: "" })
  }

  return (
    <div className="space-y-5">
      {/* Neon limit banner */}
      {atLimit && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">NeonDbError: branch limit exceeded</p>
            <p className="text-sm text-red-600 mt-0.5">
              Your free Neon database plan does not support more than 3 database branches.
              Please upgrade your plan at{" "}
              <span className="font-mono text-xs bg-red-100 px-1 rounded">console.neon.tech</span>{" "}
              to create additional organizations.
            </p>
            <p className="text-xs text-red-400 mt-1 font-mono">Error code: P5010</p>
          </div>
        </div>
      )}

      {/* Org cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {orgs.map(org => {
          const isEditing = editing === org.id

          return (
            <div
              key={org.id}
              className={`bg-white rounded-xl border p-5 space-y-4 transition-colors ${isEditing ? "border-[#1A2E6B]/30" : "border-gray-200"}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#1A2E6B]/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-[#1A2E6B]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{org.name}</p>
                    <p className="text-xs text-gray-400 font-mono truncate">{org.slug}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${org.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {org.isActive ? "Active" : "Inactive"}
                  </span>
                  <button
                    onClick={() => (isEditing ? setEditing(null) : startEdit(org))}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-[#1A2E6B] hover:bg-[#1A2E6B]/5 transition-colors"
                    title="Edit organization"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {isEditing ? (
                <form onSubmit={e => handleEditSave(org.id, e)} className="space-y-3">
                  {editError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="text-xs text-red-600">{editError}</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
                    <input
                      type="text"
                      required
                      value={editForm.name}
                      onChange={e => setEditForm(f => ({ ...f, name: e.target.value, slug: toSlug(e.target.value) }))}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Slug</label>
                    <input
                      type="text"
                      required
                      disabled
                      value={editForm.slug}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-500 font-mono cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-400 mt-1">Auto-generated from the name</p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" className="flex-1" disabled={editLoading}>
                      {editLoading ? "Saving…" : "Save"}
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => setEditing(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-gray-50 rounded-lg p-2">
                      <div className="flex items-center justify-center gap-1 text-[#1A2E6B]">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span className="text-sm font-bold">{org._count.students}</span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5">Students</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <div className="flex items-center justify-center gap-1 text-[#3DB8E8]">
                        <Users className="w-3.5 h-3.5" />
                        <span className="text-sm font-bold">{org._count.users}</span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5">Staff</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <div className="flex items-center justify-center gap-1 text-[#C8922A]">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span className="text-sm font-bold">{org._count.classes}</span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5">Classes</p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => handleEnter(org.id)}
                    disabled={entering === org.id}
                  >
                    <LogIn className="w-4 h-4" />
                    {entering === org.id ? "Entering…" : "Enter Organization"}
                  </Button>
                </>
              )}
            </div>
          )
        })}

        {/* Create new card */}
        {!atLimit && !creating && (
          <button
            onClick={() => setCreating(true)}
            className="border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-[#1A2E6B]/30 hover:text-[#1A2E6B] transition-colors min-h-[200px]"
          >
            <Plus className="w-8 h-8" />
            <span className="text-sm font-medium">Create Organization</span>
          </button>
        )}

        {/* Create form inline */}
        {creating && (
          <form onSubmit={handleCreate} className="bg-white rounded-xl border border-[#1A2E6B]/30 p-5 space-y-4">
            <p className="font-semibold text-gray-900 text-sm">New Organization</p>

            {createError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-xs text-red-600">{createError}</p>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: toSlug(e.target.value) }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30"
                  placeholder="e.g. St. Philipe - Mirpur"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Slug</label>
                <input
                  type="text"
                  required
                  disabled
                  value={form.slug}
                  placeholder="e.g. st-philipe-mirpur"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-500 font-mono cursor-not-allowed"
                />
                <p className="text-xs text-gray-400 mt-1">Auto-generated from the name</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm" className="flex-1" disabled={createLoading}>
                {createLoading ? "Creating…" : "Create"}
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => { setCreating(false); setCreateError(null) }}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>

      {orgs.length === 0 && !creating && (
        <div className="text-center py-16 text-gray-400">
          <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium text-gray-600">No organizations yet</p>
          <p className="text-sm mt-1">Create your first organization to get started.</p>
        </div>
      )}
    </div>
  )
}
