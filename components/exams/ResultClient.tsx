"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { Send, Download, MessageSquare, Pencil, FileText } from "lucide-react"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import { loadImageAsDataUrl } from "@/lib/pdf"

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
  examType: string
  examDate: string
  orgName: string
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

export function ResultClient({ examId, totalMarks, status, marks, examTitle, examType, examDate, orgName, smsTemplate }: Props) {
  const router = useRouter()
  const [sending, setSending] = useState(false)
  const [sentCount, setSentCount] = useState<number | null>(null)
  const [showSmsModal, setShowSmsModal] = useState(false)

  const scored = marks.filter(m => !m.isAbsent && m.obtainedMarks !== null).length
  const absent = marks.filter(m => m.isAbsent).length

  async function sendSms() {
    setSending(true)
    setShowSmsModal(false)
    const res = await fetch(`/api/exams/${examId}/sms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    })
    const data = await res.json().catch(() => ({}))
    setSending(false)
    if (!res.ok) {
      alert(data.error ?? "Failed to send SMS")
      return
    }
    setSentCount(data.sent ?? 0)
    router.refresh()
  }

  const scoredMarks = marks.filter(m => !m.isAbsent && m.obtainedMarks !== null)

  function exportCsv() {
    const header = "Rank,Name,Roll,Marks,Percentage,Remarks"
    const rows = scoredMarks.map(m => {
      const pct = ((m.obtainedMarks! / totalMarks) * 100).toFixed(1) + "%"
      return [m.rank ?? "", m.student.name, m.student.roll ?? "", m.obtainedMarks, pct, m.remarks ?? ""].join(",")
    })
    const csv = [header, ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a"); a.href = url; a.download = `${examTitle}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  async function exportPdf() {
    const doc = new jsPDF()

    try {
      const logoDataUrl = await loadImageAsDataUrl("/St-philipes-main-logo.png")
      doc.addImage(logoDataUrl, "PNG", 14, 9, 16, 14)
    } catch {
      // logo optional — continue without it if it fails to load
    }

    doc.setFontSize(13)
    doc.setTextColor(26, 46, 107)
    doc.text(orgName, 34, 17)
    doc.setFontSize(14)
    doc.setTextColor(0)
    doc.text(examTitle, 34, 25)
    doc.setFontSize(10)
    doc.setTextColor(120)
    doc.text(`Type: ${examType}  |  Date: ${examDate}  |  Total Marks: ${totalMarks}`, 34, 31)

    autoTable(doc, {
      startY: 36,
      head: [["Rank", "Student", "Roll", "Marks", "%", "Remarks"]],
      body: scoredMarks.map(m => [
        m.rank ?? "—",
        m.student.name,
        m.student.roll ?? "—",
        `${m.obtainedMarks} / ${totalMarks}`,
        `${((m.obtainedMarks! / totalMarks) * 100).toFixed(1)}%`,
        m.remarks ?? "—",
      ]),
      headStyles: { fillColor: [26, 46, 107] },
      styles: { fontSize: 9 },
    })

    doc.save(`${examTitle}.pdf`)
  }

  return (
    <div className="space-y-4">
      {/* Print-only header */}
      <div className="hidden print:block mb-6 border-b pb-4">
        <div className="text-xs font-semibold text-[#1A2E6B] uppercase tracking-wide mb-1">{orgName}</div>
        <h2 className="text-xl font-bold text-gray-900 leading-tight mb-2">{examTitle}</h2>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-600">
          <span><strong>Exam Type:</strong> {examType}</span>
          <span><strong>Date:</strong> {examDate}</span>
          <span><strong>Total Marks:</strong> {totalMarks}</span>
        </div>
      </div>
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
        {status === "PUBLISHED" && (
          <>
            <Button size="sm" onClick={() => setShowSmsModal(true)} loading={sending}>
              <Send className="w-3.5 h-3.5" /> Send Result SMS
            </Button>
            <Button size="sm" variant="outline" onClick={() => router.push(`/dashboard/result/${examId}/marks`)}>
              <Pencil className="w-3.5 h-3.5" /> Edit Marks
            </Button>
          </>
        )}
        <Button size="sm" variant="outline" onClick={exportCsv}>
          <Download className="w-3.5 h-3.5" /> Export CSV
        </Button>
        <Button size="sm" variant="outline" onClick={exportPdf}>
          <FileText className="w-3.5 h-3.5" /> Export PDF
        </Button>
        <Button size="sm" variant="outline" onClick={() => window.print()}>
          Print
        </Button>
        {sentCount !== null && (
          <span className="text-sm text-green-600 font-medium">✓ Sent to {sentCount} guardian{sentCount !== 1 ? "s" : ""}</span>
        )}
      </div>

      {/* SMS modal */}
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
