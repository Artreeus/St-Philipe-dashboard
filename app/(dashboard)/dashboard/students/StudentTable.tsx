"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { Eye, Pencil, ToggleLeft, ToggleRight, GraduationCap, ChevronLeft, ChevronRight } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { EmptyState } from "@/components/ui/EmptyState"

interface Student {
  id: string
  studentId: string
  name: string
  phone: string | null
  photoUrl: string | null
  isActive: boolean
  admissionDate: Date | string
  class: { id: number; name: string }
  batch: { id: number; name: string } | null
  guardian: { name: string; phone: string } | null
}

interface Props {
  students: Student[]
  total: number
  page: number
  pages: number
}

export function StudentTable({ students, total, page, pages }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [toggling, setToggling] = useState<string | null>(null)

  async function handleToggle(id: string) {
    setToggling(id)
    await fetch(`/api/students/${id}/toggle`, { method: "PATCH" })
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
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">ID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Class / Batch</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Guardian</th>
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
                  <td className="px-4 py-3 font-mono text-xs text-gray-600">{s.studentId}</td>
                  <td className="px-4 py-3">
                    <p className="text-gray-800">{s.class.name}</p>
                    {s.batch && <p className="text-xs text-gray-400">{s.batch.name}</p>}
                  </td>
                  <td className="px-4 py-3">
                    {s.guardian ? (
                      <div>
                        <p className="text-gray-800">{s.guardian.name}</p>
                        <p className="text-xs text-gray-400">{s.guardian.phone}</p>
                      </div>
                    ) : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={s.isActive ? "active" : "inactive"}>{s.isActive ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/dashboard/students/${s.id}`} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100" title="View">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <Link href={`/dashboard/students/${s.id}/edit`} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100" title="Edit">
                        <Pencil className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleToggle(s.id)}
                        disabled={toggling === s.id}
                        className={`p-1.5 rounded hover:bg-gray-100 transition ${s.isActive ? "text-green-500 hover:text-red-500" : "text-gray-300 hover:text-green-500"}`}
                        title={s.isActive ? "Deactivate" : "Activate"}
                      >
                        {s.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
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
