"use client"
import { useState, useTransition } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { Badge } from "@/components/ui/Badge"
import { EmptyState } from "@/components/ui/EmptyState"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import { BarChart2, ChevronLeft, ChevronRight, ArrowRight, Trash2 } from "lucide-react"

interface Exam {
  id: number
  title: string
  type: string
  status: string
  examDate: string
  totalMarks: number
  class: { id: number; name: string }
  batch: { id: number; name: string } | null
  _count: { marks: number }
}

interface Props {
  exams: Exam[]
  total: number
  page: number
  pages: number
  classes: { id: number; name: string }[]
  currentClassId?: number
  currentStatus?: string
  currentDateFrom?: string
  currentDateTo?: string
}

const TYPE_LABELS: Record<string, string> = {
  WEEKLY: "Weekly", MONTHLY: "Monthly", MODEL_TEST: "Model Test",
  SUBJECT_TEST: "Subject Test", FINAL: "Final",
}
const TYPE_COLORS: Record<string, string> = {
  WEEKLY: "secondary", MONTHLY: "primary", MODEL_TEST: "accent",
  SUBJECT_TEST: "warning", FINAL: "destructive",
}
const STATUS_COLORS: Record<string, string> = {
  DRAFT: "inactive", PUBLISHED: "active", ARCHIVED: "secondary",
}
const STATUS_ACTIONS: Record<string, string> = {
  DRAFT: "Enter Marks",
  PUBLISHED: "View Results",
  ARCHIVED: "View Results",
}

export function ResultListClient({ exams, total, page, pages, classes, currentClassId, currentStatus, currentDateFrom, currentDateTo }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    await fetch(`/api/exams/${deleteTarget.id}`, { method: "DELETE" })
    setDeleting(false)
    setDeleteTarget(null)
    router.refresh()
  }

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value); else params.delete(key)
    params.delete("page")
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  function goPage(p: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("page", String(p))
    router.push(`${pathname}?${params.toString()}`)
  }

  const selCls = "pl-3 pr-9 py-2.5 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 font-medium appearance-none cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] hover:border-gray-400"
  const dateCls = "px-3 py-2.5 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 font-medium cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] hover:border-gray-400"
  const chevron = <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5"><svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg></div>

  return (
    <div>
      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 8h10M10 12h4" /></svg>
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative"><select value={currentClassId ?? ""} onChange={e => updateFilter("classId", e.target.value)} className={selCls}><option value="">All Classes</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>{chevron}</div>
          <div className="relative"><select value={currentStatus ?? ""} onChange={e => updateFilter("status", e.target.value)} className={selCls}>
            <option value="">All Status</option>
            <option value="DRAFT">Draft — Enter Marks</option>
            <option value="PUBLISHED">Published — Send SMS</option>
            <option value="ARCHIVED">Archived</option>
          </select>{chevron}</div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400 whitespace-nowrap">From</span>
            <input type="date" value={currentDateFrom ?? ""} onChange={e => updateFilter("dateFrom", e.target.value)} className={dateCls} />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400 whitespace-nowrap">To</span>
            <input type="date" value={currentDateTo ?? ""} onChange={e => updateFilter("dateTo", e.target.value)} className={dateCls} />
          </div>
        </div>
      </div>

      {exams.length === 0 ? (
        <EmptyState icon={BarChart2} title="No exams found" description="Create an exam in Examinations first." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Exam</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Class / Batch</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Students</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {exams.map(exam => (
                  <tr
                    key={exam.id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => router.push(`/dashboard/result/${exam.id}`)}
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{exam.title}</p>
                      <p className="text-xs text-gray-400">{exam.totalMarks} marks</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={TYPE_COLORS[exam.type] as any}>{TYPE_LABELS[exam.type]}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-800">{exam.class.name}</p>
                      {exam.batch && <p className="text-xs text-gray-400">{exam.batch.name}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {new Date(exam.examDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{exam._count.marks}</td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_COLORS[exam.status] as any}>
                        {exam.status.charAt(0) + exam.status.slice(1).toLowerCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1A2E6B]">
                          {STATUS_ACTIONS[exam.status]} <ArrowRight className="w-3 h-3" />
                        </span>
                        <button
                          onClick={e => { e.preventDefault(); e.stopPropagation(); setDeleteTarget(exam) }}
                          className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100 transition-colors"
                          title="Delete exam"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm text-gray-500">
              <span>Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of {total}</span>
              <div className="flex items-center gap-1">
                <button onClick={() => goPage(page - 1)} disabled={page === 1} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
                <button onClick={() => goPage(page + 1)} disabled={page === pages} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} title="Delete Exam" size="sm">
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-gray-700">
              Are you sure you want to delete <span className="font-semibold">{deleteTarget.title}</span>?
              {deleteTarget.status === "PUBLISHED" && " This exam is published and its results may already be visible to guardians."}
              {" "}This will permanently remove the exam and all {deleteTarget._count.marks} recorded result{deleteTarget._count.marks !== 1 ? "s" : ""}. This cannot be undone.
            </p>
            <div className="flex gap-2">
              <Button variant="destructive" size="sm" className="flex-1" onClick={confirmDelete} loading={deleting}>
                Yes, Delete
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
