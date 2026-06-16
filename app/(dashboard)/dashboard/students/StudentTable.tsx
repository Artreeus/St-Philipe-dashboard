"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { Eye, Pencil, ToggleLeft, ToggleRight, GraduationCap, ChevronLeft, ChevronRight, MessageSquare, CheckCircle2, Send } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { EmptyState } from "@/components/ui/EmptyState"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"

interface Student {
  id: string
  studentId: string
  name: string
  phone: string | null
  photoUrl: string | null
  isActive: boolean
  admissionDate: Date | string
  enrollmentSmsAt: Date | string | null
  enrollRecipient: string | null
  enrollPreview: string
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
  const [smsTarget, setSmsTarget] = useState<Student | null>(null)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  async function handleToggle(id: string) {
    setToggling(id)
    await fetch(`/api/students/${id}/toggle`, { method: "PATCH" })
    setToggling(null)
    router.refresh()
  }

  async function handleSendEnroll() {
    if (!smsTarget) return
    setSending(true)
    setSendError(null)
    const res = await fetch(`/api/students/${smsTarget.id}/enroll-sms`, { method: "POST" })
    setSending(false)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setSendError(data.error ?? "Failed to send SMS")
      return
    }
    setSmsTarget(null)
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
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Enrollment SMS</th>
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
                    {s.enrollmentSmsAt ? (
                      <span className="inline-flex items-center gap-1.5 text-green-600" title={`Sent ${new Date(s.enrollmentSmsAt).toLocaleDateString()}`}>
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-xs font-medium">Sent</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => { setSmsTarget(s); setSendError(null) }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                        title="Send enrollment SMS"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Not sent — Send
                      </button>
                    )}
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

      <Modal open={!!smsTarget} onClose={() => !sending && setSmsTarget(null)} title="Send Enrollment SMS">
        {smsTarget && (
          <div className="space-y-4">
            {smsTarget.enrollRecipient ? (
              <>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Recipient</p>
                  <p className="text-sm text-gray-800">
                    {smsTarget.name} <span className="text-gray-400">·</span>{" "}
                    <span className="font-mono">{smsTarget.enrollRecipient}</span>
                    {!smsTarget.phone && smsTarget.guardian && (
                      <span className="text-xs text-gray-400"> (guardian {smsTarget.guardian.name})</span>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Message</p>
                  <div className="text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg p-3 whitespace-pre-wrap">
                    {smsTarget.enrollPreview}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">
                <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                No phone number on file for this student or their guardian. Add a phone number first.
              </div>
            )}

            {sendError && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{sendError}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button variant="outline" size="sm" onClick={() => setSmsTarget(null)} disabled={sending}>Cancel</Button>
              <Button size="sm" onClick={handleSendEnroll} disabled={sending || !smsTarget.enrollRecipient}>
                <Send className="w-3.5 h-3.5" /> {sending ? "Sending…" : "Send SMS"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
