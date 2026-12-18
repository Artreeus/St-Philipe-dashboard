"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { Eye, Pencil, Trash2, RotateCcw, GraduationCap, ChevronLeft, ChevronRight, Award } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { EmptyState } from "@/components/ui/EmptyState"
import { CopyResultLinkButton } from "@/components/results/CopyResultLinkButton"

interface Student {
  id: string
  studentId: string
  roll: string | null
  name: string
  phone: string | null
  photoUrl: string | null
  isActive: boolean
  admissionDate: Date | string
  class: { id: number; name: string }
  batch: { id: number; name: string } | null
}

interface Props {
  students: Student[]
  total: number
  page: number
  pages: number
  resultPaths?: Record<string, string>
}

export function StudentTable({ students, total, page, pages, resultPaths }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [toggling, setToggling] = useState<string | null>(null)

  async function handleSoftDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to delete student "${name}" and move them to the Previous Students list?`)) return
    setToggling(id)
    await fetch(`/api/students/${id}/toggle`, { method: "PATCH" })
    setToggling(null)
    router.refresh()
  }

  async function handleRestore(id: string, name: string) {
    if (!confirm(`Are you sure you want to restore student "${name}" to the Current Students list?`)) return
    setToggling(id)
    await fetch(`/api/students/${id}/toggle`, { method: "PATCH" })
    setToggling(null)
    router.refresh()
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to permanently delete student "${name}"? This action is irreversible and will delete all marks and records.`)) return
    setToggling(id)
    await fetch(`/api/students/${id}`, { method: "DELETE" })
    setToggling(null)
    router.refresh()
  }

  function goPage(p: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("page", String(p))
    router.push(`${pathname}?${params.toString()}`)
  }

  if (students.length === 0) {
    return <EmptyState icon={GraduationCap} title="No students found" description="Try adjusting your search or filters." />
  }

  return (
    <div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Student</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Roll</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Class / Batch</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map(s => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {s.photoUrl ? (
                        <Image src={s.photoUrl} alt={s.name} width={32} height={32} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#1A2E6B]/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-[#1A2E6B] text-xs font-bold">{s.name.charAt(0)}</span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{s.name}</p>
                        {s.phone && <p className="text-xs text-gray-400">{s.phone}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-600">{s.roll ?? "—"}</td>
                  <td className="px-4 py-3">
                    <p className="text-gray-800">{s.class.name}</p>
                    {s.batch && <p className="text-xs text-gray-400">{s.batch.name}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={s.isActive ? "active" : "inactive"}>{s.isActive ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/dashboard/students/${s.id}#results`} className="p-1.5 text-gray-400 hover:text-[#C8922A] rounded hover:bg-amber-50" title="View Result Card">
                        <Award className="w-3.5 h-3.5" />
                      </Link>
                      {resultPaths?.[s.id] && (
                        <CopyResultLinkButton path={resultPaths[s.id]} variant="icon" title="Copy live result link" />
                      )}
                      <Link href={`/dashboard/students/${s.id}`} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100" title="View">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <Link href={`/dashboard/students/${s.id}/edit`} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100" title="Edit">
                        <Pencil className="w-3.5 h-3.5" />
                      </Link>
                      {s.isActive ? (
                        <button
                          onClick={() => handleSoftDelete(s.id, s.name)}
                          disabled={toggling === s.id}
                          className="p-1.5 text-red-500 hover:text-red-700 rounded hover:bg-red-50 disabled:opacity-40 transition"
                          title="Delete (Move to Previous Students)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleRestore(s.id, s.name)}
                            disabled={toggling === s.id}
                            className="p-1.5 text-green-600 hover:text-green-800 rounded hover:bg-green-50 disabled:opacity-40 transition"
                            title="Restore Student"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(s.id, s.name)}
                            disabled={toggling === s.id}
                            className="p-1.5 text-red-600 hover:text-red-800 rounded hover:bg-red-50 disabled:opacity-40 transition"
                            title="Delete Permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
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
    </div>
  )
}
