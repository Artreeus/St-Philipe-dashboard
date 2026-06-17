"use client"
import { useState, useTransition } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Badge } from "@/components/ui/Badge"
import { EmptyState } from "@/components/ui/EmptyState"
import { Button } from "@/components/ui/Button"
import { ClipboardList, Eye, Pencil, Send, Archive, Trash2, ChevronLeft, ChevronRight, CheckCircle, BellRing } from "lucide-react"

interface Exam {
  id: number
  title: string
  type: string
  status: string
  examDate: string
  totalMarks: number
  reminderSmsAt: string | null
  class: { id: number; name: string }
  batch: { id: number; name: string; teacher: { name: string; phone: string | null } | null } | null
  createdBy: { name: string }
  _count: { marks: number }
}

interface Props {
  exams: Exam[]
  total: number
  page: number
  pages: number
  classes: { id: number; name: string; batches: { id: number; name: string }[] }[]
  currentClassId?: number
  currentBatchId?: number
  currentStatus?: string
  currentType?: string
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

export function ExamsClient({ exams, total, page, pages, classes, currentClassId, currentBatchId, currentStatus, currentType }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()
  const [acting, setActing] = useState<number | null>(null)

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value); else params.delete(key)
    params.delete("page")
    if (key === "classId") params.delete("batchId")
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  function goPage(p: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("page", String(p))
    router.push(`${pathname}?${params.toString()}`)
  }

  async function publish(id: number) {
    if (!confirm("Publish this exam? Ranks will be calculated and editing will be locked.")) return
    setActing(id)
    await fetch(`/api/exams/${id}/publish`, { method: "POST" })
    setActing(null)
    router.refresh()
  }

  async function archive(id: number) {
    if (!confirm("Archive this exam? It will become read-only.")) return
    setActing(id)
    await fetch(`/api/exams/${id}/archive`, { method: "POST" })
    setActing(null)
    router.refresh()
  }

  async function deleteExam(id: number) {
    if (!confirm("Delete this exam? This cannot be undone.")) return
    setActing(id)
    await fetch(`/api/exams/${id}`, { method: "DELETE" })
    setActing(null)
    router.refresh()
  }

  async function remind(exam: Exam) {
    const teacher = exam.batch?.teacher
    if (!confirm(`Send an exam reminder SMS to ${teacher?.name ?? "the batch teacher"} (${teacher?.phone ?? "no phone"})?`)) return
    setActing(exam.id)
    const res = await fetch(`/api/exams/${exam.id}/remind`, { method: "POST" })
    const data = await res.json().catch(() => ({}))
    setActing(null)
    if (!res.ok) { alert(data.error ?? "Failed to send reminder"); return }
    router.refresh()
  }

  const selectedClass = classes.find(c => c.id === currentClassId)

  const selCls = "pl-3 pr-9 py-2.5 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 font-medium appearance-none cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] hover:border-gray-400"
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
          {selectedClass && selectedClass.batches.length > 0 && (
            <div className="relative"><select value={currentBatchId ?? ""} onChange={e => updateFilter("batchId", e.target.value)} className={selCls}><option value="">All Batches</option>{selectedClass.batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select>{chevron}</div>
          )}
          <div className="relative"><select value={currentType ?? ""} onChange={e => updateFilter("type", e.target.value)} className={selCls}><option value="">All Types</option>{Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>{chevron}</div>
          <div className="relative"><select value={currentStatus ?? ""} onChange={e => updateFilter("status", e.target.value)} className={selCls}><option value="">All Status</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select>{chevron}</div>
        </div>
      </div>

      {exams.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No exams found" description="Create your first exam to get started." action={<Link href="/dashboard/exams/new"><Button size="sm"><ClipboardList className="w-4 h-4" /> Create Exam</Button></Link>} />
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
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {exams.map(exam => (
                  <tr key={exam.id} className="hover:bg-gray-50 transition-colors">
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
                      <Badge variant={STATUS_COLORS[exam.status] as any}>{exam.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/dashboard/exams/${exam.id}`} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100" title="View / Enter Marks">
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        {(exam.status === "DRAFT" || exam.status === "PUBLISHED") && exam.batch?.teacher?.phone && (
                          <button onClick={() => remind(exam)} disabled={acting === exam.id}
                            className={`p-1.5 rounded hover:bg-gray-100 ${exam.reminderSmsAt ? "text-green-500" : "text-gray-400 hover:text-[#C8922A]"}`}
                            title={exam.reminderSmsAt
                              ? `Teacher reminder sent ${new Date(exam.reminderSmsAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} — click to resend`
                              : `Send reminder to ${exam.batch.teacher.name}`}>
                            <BellRing className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {exam.status === "DRAFT" && (
                          <>
                            <Link href={`/dashboard/exams/${exam.id}/edit`} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100" title="Edit">
                              <Pencil className="w-3.5 h-3.5" />
                            </Link>
                            <button onClick={() => publish(exam.id)} disabled={acting === exam.id}
                              className="p-1.5 text-gray-400 hover:text-green-600 rounded hover:bg-gray-100" title="Publish">
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => deleteExam(exam.id)} disabled={acting === exam.id}
                              className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100" title="Delete">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        {exam.status === "PUBLISHED" && (
                          <>
                            <Link href={`/dashboard/exams/${exam.id}/result`} className="p-1.5 text-gray-400 hover:text-[#C8922A] rounded hover:bg-gray-100" title="View Results">
                              <ClipboardList className="w-3.5 h-3.5" />
                            </Link>
                            <Link href={`/dashboard/exams/${exam.id}`} className="p-1.5 text-gray-400 hover:text-[#1A2E6B] rounded hover:bg-gray-100" title="Edit Marks">
                              <Pencil className="w-3.5 h-3.5" />
                            </Link>
                            <Link href={`/dashboard/exams/${exam.id}/result`} className="p-1.5 text-gray-400 hover:text-[#3DB8E8] rounded hover:bg-gray-100" title="Send Result SMS">
                              <Send className="w-3.5 h-3.5" />
                            </Link>
                            <button onClick={() => archive(exam.id)} disabled={acting === exam.id}
                              className="p-1.5 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100" title="Archive">
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        {exam.status === "ARCHIVED" && (
                          <Link href={`/dashboard/exams/${exam.id}/result`} className="p-1.5 text-gray-400 hover:text-[#C8922A] rounded hover:bg-gray-100" title="View Results">
                            <ClipboardList className="w-3.5 h-3.5" />
                          </Link>
                        )}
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
                <button onClick={() => goPage(page - 1)} disabled={page === 1} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => goPage(page + 1)} disabled={page === pages} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
