"use client"
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Building2, Users, GraduationCap, BookOpen, LogIn, Plus, AlertTriangle } from "lucide-react"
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

export function OrgsClient({ orgs, atLimit }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [acting, setActing] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: "", slug: "" })
  const [error, setError] = useState<string | null>(null)

  async function handleEnter(id: string) {
    setActing(id)
    await fetch(`/api/organizations/${id}/enter`, { method: "POST" })
    setActing(null)
    startTransition(() => router.push("/dashboard"))
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const res = await fetch("/api/organizations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) {
      if (res.status === 503) {
        setError(data.message)
      } else {
        setError(data.error?.formErrors?.[0] ?? data.error ?? "Failed to create organization")
      }
      return
    }
    setCreating(false)
    setForm({ name: "", slug: "" })
    router.refresh()
  }

  function toSlug(name: string) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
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
        {orgs.map(org => (
          <div key={org.id} className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#1A2E6B]/10 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-[#1A2E6B]" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{org.name}</p>
                  <p className="text-xs text-gray-400 font-mono">{org.slug}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${org.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                {org.isActive ? "Active" : "Inactive"}
              </span>
            </div>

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
              disabled={acting === org.id || pending}
            >
              <LogIn className="w-4 h-4" />
              {acting === org.id ? "Entering…" : "Enter Organization"}
            </Button>
          </div>
        ))}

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

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-xs text-red-600">{error}</p>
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
                  value={form.slug}
                  onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30 font-mono"
                  placeholder="e.g. st-philipe-mirpur"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm" className="flex-1">Create</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => { setCreating(false); setError(null) }}>Cancel</Button>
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
