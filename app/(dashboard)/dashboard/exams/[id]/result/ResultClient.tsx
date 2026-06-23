"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { Send, Download, MessageSquare, Pencil, CheckCircle } from "lucide-react"

interface MarkRow {
  id: number
  studentId: string
  obtainedMarks: number | null
  isAbsent: boolean
  isRetake: boolean
  rank: number | null
  remarks: string | null
  student: { id: string; studentId: string; name: string; photoUrl: string | null; roll: string | null }
}

interface SmsTemplate { name: string; body: string; variables: string[] }

interface Props {
  examId: number
  totalMarks: number
  status: string
  marks: MarkRow[]
  examTitle: string
  smsTemplate: SmsTemplate | null
}

function renderPreview(body: string, examTitle: string, totalMarks: number) {
  return body
    .replace(/\{guardian_name\}/g, "Mr. Mohammad Hasan")
    .replace(/\{student_name\}/g, "Sazzad Hossain")
    .replace(/\{obtained\}/g, "85")
    .replace(/\{total\}/g, String(totalMarks))
    .replace(/\{percentage\}/g, "85.0")
    .replace(/\{exam_title\}/g, examTitle)
    .replace(/\{result\}/g, "—")
}

export function ResultClient({ examId, totalMarks, status, marks, examTitle, smsTemplate }: Props) {
  const router = useRouter()
  const [sending, setSending] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [sentCount, setSentCount] = useState<number | null>(null)
  const [showSmsModal, setShowSmsModal] = useState(false)

  const scored = marks.filter(m => !m.isAbsent && m.obtainedMarks !== null).length
  const absent = marks.filter(m => m.isAbsent).length

  async function publishExam() {
    if (!confirm("Publish this exam? Ranks will be calculated and marks will be locked.")) return
    setPublishing(true)
    await fetch(`/api/exams/${examId}/publish`, { method: "POST" })
    setPublishing(false)
    router.refresh()
  }

  async function sendSms() {
    setSending(true)
    setShowSmsModal(false)
    const res = await fetch(`/api/exams/${examId}/sms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    })
    const data = await res.json()
    setSending(false)
    setSentCount(data.sent ?? 0)
    router.refresh()
  }

  function exportCsv() {
    const header = "Rank,Name,Student ID,Roll,Marks,Percentage,Remarks"
    const rows = marks.map(m => {
      const obtained = m.isAbsent ? "Absent" : (m.obtainedMarks ?? "")
      const pct = m.isAbsent || m.obtainedMarks === null ? "" : ((m.obtainedMarks / totalMarks) * 100).toFixed(1) + "%"
      return [m.rank ?? "", m.student.name, m.student.studentId, m.student.roll ?? "", obtained, pct, m.remarks ?? ""].join(",")
    })
    const csv = [header, ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a"); a.href = url; a.download = `${examTitle}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total", value: marks.length, color: "text-[#1A2E6B]" },
          { label: "Scored", value: scored, color: "text-green-600" },
          { label: "Absent", value: absent, color: "text-gray-400" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-wrap">
        {status === "DRAFT" && (
          <Button size="sm" onClick={publishExam} loading={publishing}>
            <CheckCircle className="w-3.5 h-3.5" /> Publish Results
          </Button>
        )}
        {status === "PUBLISHED" && (
          <>
            <Button size="sm" onClick={() => setShowSmsModal(true)} loading={sending}>
              <Send className="w-3.5 h-3.5" /> Send Result SMS
            </Button>
            <Button size="sm" variant="outline" onClick={() => router.push(`/dashboard/exams/${examId}?tab=marks`)}>
              <Pencil className="w-3.5 h-3.5" /> Edit Marks
            </Button>
          </>
        )}
        {status !== "DRAFT" && (
          <>
            <Button size="sm" variant="outline" onClick={exportCsv}>
              <Download className="w-3.5 h-3.5" /> Export CSV
            </Button>
            <Button size="sm" variant="outline" onClick={() => window.print()}>
              Print
            </Button>
          </>
        )}
        {sentCount !== null && (
          <span className="text-sm text-green-600 font-medium">✓ Sent to {sentCount} guardian{sentCount !== 1 ? "s" : ""}</span>
        )}
      </div>

      {/* Draft notice */}
      {status === "DRAFT" && (
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
          <span className="font-bold mt-0.5">!</span>
          <span>Enter marks in the <strong>Marks</strong> tab, then click <strong>Publish Results</strong> above to calculate ranks and lock the exam.</span>
        </div>
      )}

      {/* SMS preview modal */}
      <Modal open={showSmsModal} onClose={() => setShowSmsModal(false)} title="Send Result SMS">
        <div className="space-y-4">
          {smsTemplate ? (
            <>
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#3DB8E8]" />
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Template</span>
                <span className="ml-1 px-2 py-0.5 rounded bg-[#1A2E6B]/10 text-[#1A2E6B] text-xs font-mono">{smsTemplate.name}</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Template body</p>
                <div className="bg-gray-50 rounded-lg p-3 text-sm font-mono whitespace-pre-wrap text-gray-700 border border-gray-200">
                  {smsTemplate.body.split(/(\{[^}]+\})/g).map((part, i) =>
                    /^\{[^}]+\}$/.test(part)
                      ? <span key={i} className="bg-[#3DB8E8]/20 text-[#1A2E6B] rounded px-0.5 font-semibold">{part}</span>
                      : <span key={i}>{part}</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Sample message</p>
                <div className="bg-green-50 rounded-lg p-3 text-sm text-gray-800 border border-green-200 whitespace-pre-wrap">
                  {renderPreview(smsTemplate.body, examTitle, totalMarks)}
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
              <span className="font-bold">!</span>
              <span>No active <span className="font-mono">exam_result</span> SMS template found. Create one in Settings → SMS Templates.</span>
            </div>
          )}
          <p className="text-sm text-gray-600">
            This will send to <span className="font-semibold text-[#1A2E6B]">{marks.length} guardian{marks.length !== 1 ? "s" : ""}</span>.
          </p>
          <div className="flex gap-2 pt-1">
            <Button onClick={sendSms} loading={sending} disabled={!smsTemplate}>
              <Send className="w-3.5 h-3.5" /> Confirm &amp; Send
            </Button>
            <Button variant="outline" onClick={() => setShowSmsModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Result table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden print:shadow-none">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-center px-3 py-3 w-12">Rank</th>
                <th className="text-left px-4 py-3">Student</th>
                <th className="text-center px-4 py-3">Marks</th>
                <th className="text-center px-4 py-3">%</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {marks.map(m => {
                const obtained = m.isAbsent ? null : m.obtainedMarks
                const pct = obtained !== null ? ((obtained / totalMarks) * 100).toFixed(1) : null

                return (
                  <tr key={m.id} className={`hover:bg-gray-50 transition-colors ${m.isAbsent ? "opacity-60" : ""}`}>
                    <td className="px-3 py-2.5 text-center">
                      {m.rank ? (
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold
                          ${m.rank === 1 ? "bg-yellow-400 text-yellow-900" : m.rank === 2 ? "bg-gray-300 text-gray-700" : m.rank === 3 ? "bg-orange-300 text-orange-800" : "bg-gray-100 text-gray-600"}`}>
                          {m.rank}
                        </span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {m.student.photoUrl ? (
                          <Image src={m.student.photoUrl} alt={m.student.name} width={28} height={28} className="w-7 h-7 rounded-full object-cover" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#1A2E6B]/10 flex items-center justify-center">
                            <span className="text-[#1A2E6B] text-xs font-bold">{m.student.name.charAt(0)}</span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900">{m.student.name}</p>
                          <p className="text-xs text-gray-400">{m.student.studentId}{m.student.roll ? ` · Roll ${m.student.roll}` : ""}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-center font-mono">
                      {m.isAbsent ? <span className="text-gray-400">Absent</span> : `${obtained ?? "—"} / ${totalMarks}`}
                    </td>
                    <td className="px-4 py-2.5 text-center text-gray-600">{pct ? `${pct}%` : "—"}</td>
                    <td className="px-4 py-2.5 text-center">
                      {m.isAbsent
                        ? <Badge variant="inactive">Absent</Badge>
                        : m.isRetake
                        ? <Badge variant="secondary">Retake</Badge>
                        : <Badge variant="active">Scored</Badge>}
                    </td>
                    <td className="px-4 py-2.5 text-gray-500 text-xs">{m.remarks || "—"}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
