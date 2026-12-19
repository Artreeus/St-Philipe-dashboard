"use client"
import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { CopyResultLinkButton } from "@/components/results/CopyResultLinkButton"
import { Send, Download, MessageSquare, Pencil, FileText, Award } from "lucide-react"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import { loadImageAsDataUrl } from "@/lib/pdf"
import { csvCell, formatOrdinal, getRankStyle, RANK_LEGEND, sortByRank } from "@/lib/rank"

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
  resultPaths?: Record<string, string>
  examSharePath?: string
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

export function ResultClient({
  examId,
  totalMarks,
  status,
  marks,
  examTitle,
  examType,
  examDate,
  orgName,
  smsTemplate,
  resultPaths,
  examSharePath,
}: Props) {
  const router = useRouter()
  const [sending, setSending] = useState(false)
  const [sentCount, setSentCount] = useState<number | null>(null)
  const [showSmsModal, setShowSmsModal] = useState(false)

  const sortedMarks = useMemo(() => sortByRank(marks), [marks])
  const scoredMarks = useMemo(
    () => sortedMarks.filter(m => !m.isAbsent && m.obtainedMarks !== null),
    [sortedMarks]
  )
  const scored = scoredMarks.length
  const absent = sortedMarks.filter(m => m.isAbsent).length

  const avgMarks = scored > 0
    ? scoredMarks.reduce((sum, m) => sum + (m.obtainedMarks ?? 0), 0) / scored
    : null
  const avgPct = avgMarks !== null && totalMarks > 0 ? (avgMarks / totalMarks) * 100 : null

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

  function exportCsv() {
    const header = "Rank,Name,Roll,Marks,Percentage,Status,Remarks"
    const rows = sortedMarks.map(m => {
      const obtained = m.isAbsent ? null : m.obtainedMarks
      const pct = obtained !== null && totalMarks > 0 ? `${((obtained / totalMarks) * 100).toFixed(1)}%` : ""
      const rowStatus = m.isAbsent ? "Absent" : obtained === null ? "Pending" : m.isRetake ? "Retake" : "Scored"
      return [
        m.rank ? formatOrdinal(m.rank) : "",
        m.student.name,
        m.student.roll ?? "",
        obtained ?? "",
        pct,
        rowStatus,
        m.remarks ?? "",
      ].map(csvCell).join(",")
    })
    const csv = [header, ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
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
      // logo optional
    }

    doc.setFontSize(13)
    doc.setTextColor(26, 46, 107)
    doc.text(orgName, 34, 16)
    doc.setFontSize(14)
    doc.setTextColor(0)
    doc.text(examTitle, 34, 23)
    doc.setFontSize(9.5)
    doc.setTextColor(100)
    const avgLabel = avgMarks !== null && avgPct !== null
      ? `  |  Average: ${avgMarks.toFixed(1)}/${totalMarks} (${avgPct.toFixed(1)}%)`
      : ""
    doc.text(`Type: ${examType}  |  Date: ${examDate}  |  Total Marks: ${totalMarks}${avgLabel}`, 34, 29.5)

    const hasAnyRoll = scoredMarks.some(m => Boolean(m.student.roll?.trim()))
    const head = hasAnyRoll
      ? [["Rank", "Student", "Roll", "Marks", "%", "Remarks"]]
      : [["Rank", "Student", "Marks", "%", "Remarks"]]
    const body = scoredMarks.map(m => {
      const pct = totalMarks > 0 ? `${((m.obtainedMarks! / totalMarks) * 100).toFixed(1)}%` : "—"
      return hasAnyRoll
        ? [m.rank ? formatOrdinal(m.rank) : "—", m.student.name, m.student.roll?.trim() || "—", `${m.obtainedMarks} / ${totalMarks}`, pct, m.remarks ?? "—"]
        : [m.rank ? formatOrdinal(m.rank) : "—", m.student.name, `${m.obtainedMarks} / ${totalMarks}`, pct, m.remarks ?? "—"]
    })

    autoTable(doc, {
      startY: 36,
      theme: "grid",
      head,
      body,
      tableLineColor: [71, 85, 105],
      tableLineWidth: 0.35,
      headStyles: {
        fillColor: [26, 46, 107],
        textColor: [255, 255, 255],
        halign: "center",
        valign: "middle",
        lineColor: [51, 65, 85],
        lineWidth: 0.25,
      },
      styles: {
        fontSize: 9,
        cellPadding: 2.4,
        halign: "center",
        valign: "middle",
        lineColor: [148, 163, 184],
        lineWidth: 0.25,
      },
      columnStyles: {
        0: { cellWidth: 16 },
        1: { halign: "left" },
        [hasAnyRoll ? 5 : 4]: { halign: "left" },
      },
      didParseCell(data) {
        if (data.section !== "body") return
        const row = scoredMarks[data.row.index]
        if (!row?.rank) return
        const style = getRankStyle(row.rank)
        if (style.pdfRowFill) {
          data.cell.styles.fillColor = style.pdfRowFill
        }
        if (data.column.index === 0 && style.pdfTextColor) {
          data.cell.styles.textColor = style.pdfTextColor
          data.cell.styles.fontStyle = "bold"
        }
      },
    })

    doc.save(`${examTitle}.pdf`)
  }

  return (
    <div className="space-y-4">
      {/* Print-only header */}
      <div className="hidden print:block mb-5 border-b pb-4">
        <div className="text-xs font-semibold text-[#1A2E6B] uppercase tracking-wide mb-1">{orgName}</div>
        <h2 className="text-xl font-bold text-gray-900 leading-tight mb-2">{examTitle}</h2>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-600">
          <span><strong>Exam Type:</strong> {examType}</span>
          <span><strong>Date:</strong> {examDate}</span>
          <span><strong>Total Marks:</strong> {totalMarks}</span>
          {avgMarks !== null && avgPct !== null && (
            <span><strong>Average:</strong> {avgMarks.toFixed(1)} / {totalMarks} ({avgPct.toFixed(1)}%)</span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: String(sortedMarks.length), sub: null, color: "text-[#1A2E6B]" },
          { label: "Scored", value: String(scored), sub: null, color: "text-emerald-600" },
          { label: "Absent", value: String(absent), sub: null, color: "text-gray-400" },
          {
            label: "Average",
            value: avgMarks !== null ? `${avgMarks.toFixed(1)} / ${totalMarks}` : "—",
            sub: avgPct !== null ? `${avgPct.toFixed(1)}% of scored` : "No marks yet",
            color: "text-[#C8922A]",
          },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            {s.sub && <p className="text-[11px] text-gray-400 mt-0.5">{s.sub}</p>}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-2 flex-wrap print:hidden">
        <div className="flex items-center gap-2 flex-wrap">
          {status === "PUBLISHED" && (
            <>
              <Button size="sm" onClick={() => setShowSmsModal(true)} loading={sending}>
                <Send className="w-3.5 h-3.5" /> Send Result SMS
              </Button>
              {examSharePath && (
                <CopyResultLinkButton
                  path={examSharePath}
                  label="Copy Public Link"
                  title="Copy secret link for this published exam (safe to share in guardians group)"
                />
              )}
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

        {/* Rank color legend */}
        <div className="flex items-center gap-2 flex-wrap" data-print-color>
          {RANK_LEGEND.map(item => (
            <span key={item.label} className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${item.pillClass}`}>
              <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* Print-only legend */}
      <div className="hidden print:flex items-center gap-3 text-xs" data-print-color>
        {RANK_LEGEND.map(item => (
          <span key={item.label} className={`inline-flex items-center gap-1.5 font-medium px-2 py-0.5 rounded-full border ${item.pillClass}`}>
            <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
            {item.label}
          </span>
        ))}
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
            This will send to <span className="font-semibold text-[#1A2E6B]">{sortedMarks.length} guardian{sortedMarks.length !== 1 ? "s" : ""}</span>.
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
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden print:shadow-none" data-print-color>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-center px-3 py-3 w-16">Rank</th>
                <th className="text-left px-4 py-3">Student</th>
                <th className="text-center px-4 py-3">Marks</th>
                <th className="text-center px-4 py-3">%</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Remarks</th>
                {resultPaths && <th className="text-right px-3 py-3 whitespace-nowrap print:hidden">Result Card</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedMarks.map(m => {
                const obtained = m.isAbsent ? null : m.obtainedMarks
                const pct = obtained !== null && totalMarks > 0 ? ((obtained / totalMarks) * 100).toFixed(1) : null
                const rankStyle = getRankStyle(m.rank)
                const sharePath = resultPaths?.[m.student.id]

                return (
                  <tr
                    key={m.id}
                    className={`transition-colors ${m.isAbsent ? "opacity-60 hover:bg-gray-50" : rankStyle.rowClass}`}
                  >
                    <td className="px-3 py-2.5 text-center">
                      {m.rank ? (
                        <span className={`inline-flex items-center justify-center min-w-[2.5rem] h-7 px-2 rounded-full text-xs font-bold ${rankStyle.badgeClass}`}>
                          {formatOrdinal(m.rank)}
                        </span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {m.student.photoUrl ? (
                          <Image src={m.student.photoUrl} alt={m.student.name} width={28} height={28} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#1A2E6B]/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#1A2E6B] text-xs font-bold">{m.student.name.charAt(0)}</span>
                          </div>
                        )}
                        <div>
                          <Link
                            href={`/dashboard/result/student/${m.student.id}`}
                            className="font-medium text-gray-900 hover:text-[#1A2E6B] hover:underline"
                          >
                            {m.student.name}
                          </Link>
                          <p className="text-xs text-gray-400">{m.student.studentId}{m.student.roll ? ` · Roll ${m.student.roll}` : ""}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-center font-mono">
                      {m.isAbsent ? <span className="text-gray-400">Absent</span> : `${obtained ?? "—"} / ${totalMarks}`}
                    </td>
                    <td className="px-4 py-2.5 text-center text-gray-700 font-medium">{pct ? `${pct}%` : "—"}</td>
                    <td className="px-4 py-2.5 text-center">
                      {m.isAbsent
                        ? <Badge variant="inactive">Absent</Badge>
                        : obtained === null
                        ? <Badge variant="warning">Pending</Badge>
                        : m.isRetake
                        ? <Badge variant="secondary">Retake</Badge>
                        : <Badge variant="active">Scored</Badge>}
                    </td>
                    <td className="px-4 py-2.5 text-gray-500 text-xs">{m.remarks || "—"}</td>
                    {resultPaths && (
                      <td className="px-3 py-2.5 text-right whitespace-nowrap print:hidden">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/dashboard/result/student/${m.student.id}`}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#1A2E6B] bg-[#1A2E6B]/8 hover:bg-[#1A2E6B]/15 rounded-md transition"
                            title="View individual result card"
                          >
                            <Award className="w-3.5 h-3.5" /> Card
                          </Link>
                          {sharePath && <CopyResultLinkButton path={sharePath} variant="icon" title="Copy live individual result card link" />}
                        </div>
                      </td>
                    )}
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
