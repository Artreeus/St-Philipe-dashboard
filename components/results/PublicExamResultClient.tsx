"use client"
import { useMemo } from "react"
import Image from "next/image"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import { FileText, Printer } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { loadImageAsDataUrl } from "@/lib/pdf"
import {
  EXAM_TYPE_LABELS,
  formatOrdinal,
  formatShortDate,
  getRankStyle,
  RANK_LEGEND,
  sortByRank,
} from "@/lib/rank"
import type { PublicExamResultData } from "@/lib/resultLink"

export function PublicExamResultClient({ data }: { data: PublicExamResultData }) {
  const { institute, exam, marks, lastUpdated } = data
  const examTypeLabel = EXAM_TYPE_LABELS[exam.type] ?? exam.type
  const examDateLabel = formatShortDate(exam.examDate)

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
  const avgPct = avgMarks !== null && exam.totalMarks > 0 ? (avgMarks / exam.totalMarks) * 100 : null

  async function downloadPdf() {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })

    try {
      const logo = await loadImageAsDataUrl("/St-philipes-main-logo.png")
      doc.addImage(logo, "PNG", 14, 9, 16, 14)
    } catch {
      // logo optional
    }

    doc.setFont("helvetica", "bold")
    doc.setFontSize(13)
    doc.setTextColor(26, 46, 107)
    doc.text(institute.name, 34, 15.5)

    doc.setFontSize(13.5)
    doc.setTextColor(0)
    doc.text(exam.title, 34, 22)

    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(100)
    const classLabel = `${exam.className}${exam.batchName ? ` (${exam.batchName})` : ""}`
    const avgLabel = avgMarks !== null && avgPct !== null
      ? `  |  Average: ${avgMarks.toFixed(1)}/${exam.totalMarks} (${avgPct.toFixed(1)}%)`
      : ""
    doc.text(`${classLabel}  |  ${examTypeLabel}  |  ${examDateLabel}  |  Total: ${exam.totalMarks}${avgLabel}`, 34, 28)

    autoTable(doc, {
      startY: 34,
      head: [["Rank", "Student", "Roll", "Marks", "%", "Remarks"]],
      body: scoredMarks.map(m => [
        m.rank ? formatOrdinal(m.rank) : "—",
        m.student.name,
        m.student.roll ?? "—",
        `${m.obtainedMarks} / ${exam.totalMarks}`,
        exam.totalMarks > 0 ? `${((m.obtainedMarks! / exam.totalMarks) * 100).toFixed(1)}%` : "—",
        m.remarks ?? "—",
      ]),
      headStyles: { fillColor: [26, 46, 107], textColor: [255, 255, 255] },
      styles: { fontSize: 9 },
      didParseCell(hook) {
        if (hook.section !== "body") return
        const row = scoredMarks[hook.row.index]
        if (!row?.rank) return
        const style = getRankStyle(row.rank)
        if (style.pdfRowFill) hook.cell.styles.fillColor = style.pdfRowFill
        if (hook.column.index === 0 && style.pdfTextColor) {
          hook.cell.styles.textColor = style.pdfTextColor
          hook.cell.styles.fontStyle = "bold"
        }
      },
    })

    const safeTitle = exam.title.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")
    doc.save(`${safeTitle || "Exam-Result"}.pdf`)
  }

  return (
    <div
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm print:shadow-none print:border-gray-300"
      data-print-color
    >
      {/* Branded Header */}
      <div className="bg-[#1A2E6B] text-white px-5 sm:px-6 py-5 border-b-4 border-[#C8922A]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <Image
              src="/St-philipes-main-logo.png"
              alt={institute.name}
              width={52}
              height={52}
              className="w-12 h-12 sm:w-14 sm:h-14 object-contain flex-shrink-0 rounded-lg bg-white/10 p-1"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3DB8E8]">
                Published Exam Result
              </p>
              <h1 className="text-lg sm:text-xl font-bold leading-tight truncate">{institute.name}</h1>
              {(institute.address || institute.phone) && (
                <p className="text-xs text-white/70 mt-0.5 truncate">
                  {[institute.address, institute.phone].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <Button type="button" size="sm" variant="outline" className="hover:bg-white/90" onClick={downloadPdf}>
              <FileText className="w-3.5 h-3.5" /> PDF
            </Button>
            <Button type="button" size="sm" variant="outline" className="hover:bg-white/90" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" /> Print
            </Button>
          </div>
        </div>
      </div>

      {/* Exam Details Strip */}
      <div className="bg-[#F7F9FD] border-b border-[#E2EAF4] px-5 sm:px-6 py-4">
        <h2 className="text-base sm:text-lg font-bold text-gray-900">{exam.title}</h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-600 mt-1">
          <span><strong>Class:</strong> {exam.className}{exam.batchName ? ` · ${exam.batchName}` : ""}</span>
          <span><strong>Type:</strong> {examTypeLabel}</span>
          <span><strong>Date:</strong> {examDateLabel}</span>
          <span><strong>Total Marks:</strong> {exam.totalMarks}</span>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total", value: String(sortedMarks.length), sub: null, color: "text-[#1A2E6B]" },
            { label: "Scored", value: String(scored), sub: null, color: "text-emerald-600" },
            { label: "Absent", value: String(absent), sub: null, color: "text-gray-400" },
            {
              label: "Average",
              value: avgMarks !== null ? `${avgMarks.toFixed(1)} / ${exam.totalMarks}` : "—",
              sub: avgPct !== null ? `${avgPct.toFixed(1)}% of scored` : null,
              color: "text-[#C8922A]",
            },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3.5 text-center">
              <p className={`text-xl sm:text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              {s.sub && <p className="text-[11px] text-gray-400 mt-0.5">{s.sub}</p>}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Merit List</p>
          <div className="flex items-center gap-1.5 flex-wrap">
            {RANK_LEGEND.map(item => (
              <span
                key={item.label}
                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${item.pillClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${item.dotClass}`} />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* Result Table */}
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <th className="text-center px-3 py-3 w-16">Rank</th>
                  <th className="text-left px-4 py-3">Student</th>
                  <th className="text-center px-3 py-3">Roll</th>
                  <th className="text-center px-3 py-3 whitespace-nowrap">Marks</th>
                  <th className="text-center px-3 py-3">%</th>
                  <th className="text-center px-3 py-3">Status</th>
                  <th className="text-left px-3 py-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sortedMarks.map(m => {
                  const obtained = m.isAbsent ? null : m.obtainedMarks
                  const pct = obtained !== null && exam.totalMarks > 0
                    ? ((obtained / exam.totalMarks) * 100).toFixed(1)
                    : null
                  const style = getRankStyle(m.rank)

                  return (
                    <tr
                      key={m.id}
                      className={m.isAbsent ? "opacity-60" : style.rowClass}
                    >
                      <td className="px-3 py-2.5 text-center whitespace-nowrap">
                        {m.rank ? (
                          <span className={`inline-flex items-center justify-center min-w-[2.5rem] h-7 px-2 rounded-full text-xs font-bold ${style.badgeClass}`}>
                            {formatOrdinal(m.rank)}
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#1A2E6B]/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#1A2E6B] text-xs font-bold">{m.student.name.charAt(0)}</span>
                          </div>
                          <span className="font-medium text-gray-900">{m.student.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-center font-mono text-xs text-gray-600 whitespace-nowrap">
                        {m.student.roll ?? "—"}
                      </td>
                      <td className="px-3 py-2.5 text-center font-mono text-gray-900 whitespace-nowrap">
                        {m.isAbsent ? <span className="text-gray-400">Absent</span> : `${obtained ?? "—"} / ${exam.totalMarks}`}
                      </td>
                      <td className="px-3 py-2.5 text-center font-medium text-gray-700 whitespace-nowrap">
                        {pct ? `${pct}%` : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-center whitespace-nowrap">
                        {m.isAbsent ? (
                          <Badge variant="inactive">Absent</Badge>
                        ) : obtained === null ? (
                          <Badge variant="warning">Pending</Badge>
                        ) : m.isRetake ? (
                          <Badge variant="secondary">Retake</Badge>
                        ) : (
                          <Badge variant="active">Scored</Badge>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-gray-500">{m.remarks || "—"}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pt-2 border-t border-gray-100 text-xs text-gray-400">
          <span>Shared result link for this exam only. Updates automatically if published marks are revised.</span>
          <span>Last updated: {formatShortDate(lastUpdated)}</span>
        </div>
      </div>
    </div>
  )
}
