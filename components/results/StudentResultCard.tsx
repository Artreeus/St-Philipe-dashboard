"use client"
import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import { Award, ExternalLink, FileText, Printer, User } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { CopyResultLinkButton } from "@/components/results/CopyResultLinkButton"
import { loadImageAsDataUrl } from "@/lib/pdf"
import {
  computeGrade,
  EXAM_TYPE_LABELS,
  formatOrdinal,
  formatShortDate,
  getRankStyle,
  RANK_LEGEND,
} from "@/lib/rank"
import type { StudentResultCardData } from "@/lib/resultLink"

interface Props {
  data: StudentResultCardData
  sharePath?: string
  isPublic?: boolean
}

export function StudentResultCard({ data, sharePath, isPublic = false }: Props) {
  const { institute, student, exams, lastUpdated } = data
  const [selectedType, setSelectedType] = useState<string>("ALL")
  const [includeAbsentAsZero, setIncludeAbsentAsZero] = useState(false)

  const availableTypes = useMemo(() => {
    const types = Array.from(new Set(exams.map(e => e.type)))
    return types
  }, [exams])

  const filteredExams = useMemo(() => {
    if (selectedType === "ALL") return exams
    return exams.filter(e => e.type === selectedType)
  }, [exams, selectedType])

  const summary = useMemo(() => {
    let scoredCount = 0
    let absentCount = 0
    let pendingCount = 0
    let countedExams = 0
    let totalObtained = 0
    let totalPossible = 0

    for (const e of filteredExams) {
      if (e.isAbsent) {
        absentCount++
        if (includeAbsentAsZero) {
          countedExams++
          totalPossible += e.totalMarks
        }
      } else if (e.obtainedMarks === null) {
        pendingCount++
      } else {
        scoredCount++
        countedExams++
        totalObtained += e.obtainedMarks
        totalPossible += e.totalMarks
      }
    }

    const avgMarks = countedExams > 0 ? totalObtained / countedExams : null
    const overallPct = totalPossible > 0 ? (totalObtained / totalPossible) * 100 : null
    const sameTotal =
      countedExams > 0 &&
      new Set(
        filteredExams
          .filter(e => (!e.isAbsent && e.obtainedMarks !== null) || (includeAbsentAsZero && e.isAbsent))
          .map(e => e.totalMarks)
      ).size === 1
        ? filteredExams.find(
            e => (!e.isAbsent && e.obtainedMarks !== null) || (includeAbsentAsZero && e.isAbsent)
          )?.totalMarks ?? null
        : null

    return {
      scoredCount,
      absentCount,
      pendingCount,
      countedExams,
      totalObtained,
      totalPossible,
      avgMarks,
      overallPct,
      sameTotal,
      grade: overallPct !== null ? computeGrade(overallPct) : null,
    }
  }, [filteredExams, includeAbsentAsZero])

  async function downloadPdf() {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
    const pageW = doc.internal.pageSize.getWidth()

    // Navy header banner
    doc.setFillColor(26, 46, 107)
    doc.rect(0, 0, pageW, 34, "F")
    doc.setFillColor(200, 146, 42)
    doc.rect(0, 34, pageW, 1.5, "F")

    try {
      const logo = await loadImageAsDataUrl("/St-philipes-main-logo.png")
      doc.addImage(logo, "PNG", 14, 6, 22, 22)
    } catch {
      // logo optional
    }

    doc.setTextColor(255, 255, 255)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(16)
    doc.text(institute.name, 42, 14)

    doc.setFont("helvetica", "normal")
    doc.setFontSize(9.5)
    doc.setTextColor(219, 234, 254)
    doc.text("STUDENT PROGRESS & RESULT CARD", 42, 20.5)

    const metaParts = [institute.address, institute.phone ? `Phone: ${institute.phone}` : null].filter(Boolean)
    if (metaParts.length > 0) {
      doc.setFontSize(8.5)
      doc.text(metaParts.join("  •  "), 42, 26.5)
    }

    // Student info block
    doc.setFillColor(247, 249, 253)
    doc.setDrawColor(226, 234, 244)
    doc.roundedRect(14, 41, pageW - 28, 22, 2, 2, "FD")

    doc.setTextColor(30, 41, 59)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text(student.name, 19, 49)

    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(71, 85, 105)
    doc.text(`Student ID: ${student.studentId}`, 19, 55.5)
    doc.text(`Roll: ${student.roll ?? "—"}`, 78, 55.5)
    doc.text(
      `Class: ${student.className}${student.batchName ? ` (${student.batchName})` : ""}`,
      112,
      49
    )
    const filterLabel = selectedType === "ALL" ? "All Published Exams" : (EXAM_TYPE_LABELS[selectedType] ?? selectedType)
    doc.text(`Scope: ${filterLabel}`, 112, 55.5)

    // Summary strip
    const boxY = 68
    const boxW = (pageW - 28 - 9) / 4
    const boxes = [
      {
        label: "EXAMS TAKEN",
        value: `${summary.scoredCount}${summary.absentCount ? ` (${summary.absentCount} abs)` : ""}`,
      },
      {
        label: "TOTAL MARKS",
        value: summary.countedExams > 0 ? `${summary.totalObtained} / ${summary.totalPossible}` : "—",
      },
      {
        label: "AVERAGE MARKS",
        value: summary.avgMarks !== null
          ? `${summary.avgMarks.toFixed(1)}${summary.sameTotal ? ` / ${summary.sameTotal}` : ""}`
          : "—",
      },
      {
        label: "OVERALL %",
        value: summary.overallPct !== null ? `${summary.overallPct.toFixed(1)}% (${summary.grade})` : "—",
      },
    ]

    boxes.forEach((b, idx) => {
      const x = 14 + idx * (boxW + 3)
      doc.setFillColor(255, 255, 255)
      doc.setDrawColor(226, 232, 240)
      doc.roundedRect(x, boxY, boxW, 15, 1.5, 1.5, "FD")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(6.8)
      doc.setTextColor(100, 116, 139)
      doc.text(b.label, x + boxW / 2, boxY + 5, { align: "center" })
      doc.setFontSize(10.5)
      doc.setTextColor(26, 46, 107)
      doc.text(b.value, x + boxW / 2, boxY + 11.5, { align: "center" })
    })

    // Exam rows
    const body = filteredExams.map((e, idx) => {
      const obtained = e.isAbsent ? null : e.obtainedMarks
      const pct = obtained !== null && e.totalMarks > 0 ? `${((obtained / e.totalMarks) * 100).toFixed(1)}%` : "—"
      const rankLabel = e.rank
        ? `${formatOrdinal(e.rank)}${e.totalScored ? ` / ${e.totalScored}` : ""}`
        : "—"
      const statusLabel = e.isAbsent ? "Absent" : obtained === null ? "Pending" : e.isRetake ? "Retake" : "Scored"
      return [
        String(idx + 1),
        e.title,
        EXAM_TYPE_LABELS[e.type] ?? e.type,
        formatShortDate(e.examDate),
        e.isAbsent ? "Absent" : obtained === null ? "—" : `${obtained} / ${e.totalMarks}`,
        pct,
        rankLabel,
        statusLabel,
        e.remarks ?? "—",
      ]
    })

    autoTable(doc, {
      startY: 88,
      head: [["#", "Exam", "Type", "Date", "Marks", "%", "Rank", "Status", "Remarks"]],
      body,
      headStyles: { fillColor: [26, 46, 107], textColor: [255, 255, 255], fontSize: 8 },
      styles: { fontSize: 8, cellPadding: 2.2 },
      columnStyles: {
        0: { halign: "center", cellWidth: 8 },
        1: { cellWidth: 50 },
        4: { halign: "center" },
        5: { halign: "center" },
        6: { halign: "center" },
        7: { halign: "center" },
      },
      didParseCell(hook) {
        if (hook.section !== "body") return
        const row = filteredExams[hook.row.index]
        if (!row?.rank || hook.column.index !== 6) return
        const style = getRankStyle(row.rank)
        if (style.pdfRowFill) hook.cell.styles.fillColor = style.pdfRowFill
        if (style.pdfTextColor) {
          hook.cell.styles.textColor = style.pdfTextColor
          hook.cell.styles.fontStyle = "bold"
        }
      },
    })

    const finalY = ((doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 120) + 8
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(148, 163, 184)
    doc.text(
      `Generated on ${formatShortDate(new Date())}${lastUpdated ? `  •  Last result update: ${formatShortDate(lastUpdated)}` : ""}`,
      14,
      Math.min(finalY, 285)
    )

    const safeName = student.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")
    doc.save(`Result-Card-${safeName || student.studentId}.pdf`)
  }

  return (
    <div
      id="results"
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm print:shadow-none print:border-gray-300"
      data-print-color
    >
      {/* Branded Header */}
      <div className="bg-[#1A2E6B] text-white px-6 py-5 border-b-4 border-[#C8922A]">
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
                {isPublic ? "Live Student Result Card" : "Student Result Card"}
              </p>
              <h2 className="text-lg sm:text-xl font-bold leading-tight truncate">{institute.name}</h2>
              {(institute.address || institute.phone) && (
                <p className="text-xs text-white/70 mt-0.5 truncate">
                  {[institute.address, institute.phone].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap print:hidden">
            {sharePath && (
              <>
                <CopyResultLinkButton path={sharePath} label="Copy Live Link" />
                <Link href={sharePath} target="_blank" rel="noopener noreferrer">
                  <Button type="button" size="sm" variant="outline" className="hover:bg-white/90">
                    <ExternalLink className="w-3.5 h-3.5" /> Open Link
                  </Button>
                </Link>
              </>
            )}
            <Button type="button" size="sm" variant="outline" className="hover:bg-white/90" onClick={downloadPdf}>
              <FileText className="w-3.5 h-3.5" /> PDF
            </Button>
            <Button type="button" size="sm" variant="outline" className="hover:bg-white/90" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" /> Print
            </Button>
          </div>
        </div>
      </div>

      {/* Student Identity Strip (shown prominently on public card and print) */}
      <div className={`bg-[#F7F9FD] border-b border-[#E2EAF4] px-6 py-4 ${isPublic ? "" : "hidden print:block"}`}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#1A2E6B]/15 bg-white flex-shrink-0">
            {student.photoUrl ? (
              <Image src={student.photoUrl} alt={student.name} width={56} height={56} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#1A2E6B]/10">
                <User className="w-6 h-6 text-[#1A2E6B]/40" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-gray-900 truncate">{student.name}</h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs sm:text-sm text-gray-600 mt-0.5">
              <span><strong>ID:</strong> <span className="font-mono">{student.studentId}</span></span>
              <span><strong>Class:</strong> {student.className}{student.batchName ? ` · ${student.batchName}` : ""}</span>
              {student.roll && <span><strong>Roll:</strong> <span className="font-mono">{student.roll}</span></span>}
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Filter controls */}
        {exams.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedType("ALL")}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  selectedType === "ALL"
                    ? "bg-[#1A2E6B] text-white border-[#1A2E6B]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-[#1A2E6B]/40"
                }`}
              >
                All Exams ({exams.length})
              </button>
              {availableTypes.map(type => {
                const count = exams.filter(e => e.type === type).length
                const active = selectedType === type
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                      active
                        ? "bg-[#1A2E6B] text-white border-[#1A2E6B]"
                        : "bg-white text-gray-600 border-gray-200 hover:border-[#1A2E6B]/40"
                    }`}
                  >
                    {EXAM_TYPE_LABELS[type] ?? type} ({count})
                  </button>
                )
              })}
            </div>

            {summary.absentCount > 0 && (
              <label className="inline-flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeAbsentAsZero}
                  onChange={e => setIncludeAbsentAsZero(e.target.checked)}
                  className="rounded border-gray-300 text-[#1A2E6B] focus:ring-[#3DB8E8]"
                />
                Count absent as 0 in average
              </label>
            )}
          </div>
        )}

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Exams Taken</p>
            <p className="text-2xl font-bold text-[#1A2E6B] mt-1">{summary.scoredCount}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {summary.absentCount > 0 ? `${summary.absentCount} absent` : "All attended"}
              {summary.pendingCount > 0 ? ` · ${summary.pendingCount} pending` : ""}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Total Marks</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {summary.countedExams > 0 ? `${summary.totalObtained} / ${summary.totalPossible}` : "—"}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Across {summary.countedExams} exam{summary.countedExams !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Average</p>
            <p className="text-2xl font-bold text-[#C8922A] mt-1">
              {summary.avgMarks !== null
                ? `${summary.avgMarks.toFixed(1)}${summary.sameTotal ? ` / ${summary.sameTotal}` : ""}`
                : "—"}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">Marks per exam</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Overall %</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {summary.overallPct !== null ? `${summary.overallPct.toFixed(1)}%` : "—"}
            </p>
            <p className="text-[11px] text-gray-500 mt-0.5 font-semibold">
              {summary.grade ? `Grade ${summary.grade}` : "No marks yet"}
            </p>
          </div>
        </div>

        {/* Exam-by-exam table */}
        {filteredExams.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl">
            <Award className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-600">No published exam results yet</p>
            <p className="text-xs text-gray-400 mt-1">
              Results will appear here automatically once exams are published.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Exam Breakdown
              </p>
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

            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <th className="text-center px-3 py-2.5 w-10">#</th>
                      <th className="text-left px-4 py-2.5">Exam</th>
                      <th className="text-left px-3 py-2.5">Type</th>
                      <th className="text-left px-3 py-2.5 whitespace-nowrap">Date</th>
                      <th className="text-center px-3 py-2.5 whitespace-nowrap">Marks</th>
                      <th className="text-center px-3 py-2.5">%</th>
                      <th className="text-center px-3 py-2.5 whitespace-nowrap">Position</th>
                      <th className="text-center px-3 py-2.5">Status</th>
                      <th className="text-left px-3 py-2.5">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredExams.map((e, idx) => {
                      const obtained = e.isAbsent ? null : e.obtainedMarks
                      const pct = obtained !== null && e.totalMarks > 0 ? (obtained / e.totalMarks) * 100 : null
                      const rankStyle = getRankStyle(e.rank)

                      return (
                        <tr key={e.markId} className={`hover:bg-gray-50/80 ${e.isAbsent ? "opacity-65" : ""}`}>
                          <td className="px-3 py-2.5 text-center text-xs text-gray-400 font-mono">{idx + 1}</td>
                          <td className="px-4 py-2.5 font-medium text-gray-900">
                            {isPublic ? (
                              e.title
                            ) : (
                              <Link href={`/dashboard/result/${e.examId}`} className="hover:text-[#1A2E6B] hover:underline">
                                {e.title}
                              </Link>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-gray-600 whitespace-nowrap">
                            {EXAM_TYPE_LABELS[e.type] ?? e.type}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                            {formatShortDate(e.examDate)}
                          </td>
                          <td className="px-3 py-2.5 text-center font-mono text-gray-900 whitespace-nowrap">
                            {e.isAbsent ? (
                              <span className="text-gray-400">Absent</span>
                            ) : obtained === null ? (
                              <span className="text-gray-400">—</span>
                            ) : (
                              `${obtained} / ${e.totalMarks}`
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-center font-medium text-gray-700 whitespace-nowrap">
                            {pct !== null ? `${pct.toFixed(1)}%` : "—"}
                          </td>
                          <td className="px-3 py-2.5 text-center whitespace-nowrap">
                            {e.rank ? (
                              <span className="inline-flex items-center gap-1">
                                <span className={`inline-flex items-center justify-center min-w-[2.4rem] h-6 px-2 rounded-full text-xs font-bold ${rankStyle.badgeClass}`}>
                                  {formatOrdinal(e.rank)}
                                </span>
                                {e.totalScored > 0 && (
                                  <span className="text-[11px] text-gray-400">/ {e.totalScored}</span>
                                )}
                              </span>
                            ) : (
                              <span className="text-gray-300">—</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-center whitespace-nowrap">
                            {e.isAbsent ? (
                              <Badge variant="inactive">Absent</Badge>
                            ) : obtained === null ? (
                              <Badge variant="warning">Pending</Badge>
                            ) : e.isRetake ? (
                              <Badge variant="secondary">Retake</Badge>
                            ) : (
                              <Badge variant="active">Scored</Badge>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-gray-500">{e.remarks || "—"}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                  {summary.countedExams > 0 && (
                    <tfoot>
                      <tr className="bg-[#F7F9FD] border-t-2 border-[#E2EAF4] font-semibold text-gray-900">
                        <td colSpan={4} className="px-4 py-2.5 text-right text-xs uppercase tracking-wide text-[#1A2E6B]">
                          Total / Average ({summary.countedExams} exam{summary.countedExams !== 1 ? "s" : ""})
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono whitespace-nowrap">
                          {summary.totalObtained} / {summary.totalPossible}
                        </td>
                        <td className="px-3 py-2.5 text-center text-[#1A2E6B] whitespace-nowrap">
                          {summary.overallPct !== null ? `${summary.overallPct.toFixed(1)}%` : "—"}
                        </td>
                        <td colSpan={3} className="px-3 py-2.5 text-xs text-gray-600">
                          Avg: {summary.avgMarks?.toFixed(1)}{summary.sameTotal ? ` / ${summary.sameTotal}` : " / exam"}
                          {summary.grade ? ` · Grade ${summary.grade}` : ""}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Footer note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pt-2 border-t border-gray-100 text-xs text-gray-400">
          <span>
            {isPublic
              ? "This is a live link — new published exam results appear here automatically."
              : "Share the live link with guardians; it automatically updates whenever new exams are published."}
          </span>
          {lastUpdated && <span>Last updated: {formatShortDate(lastUpdated)}</span>}
        </div>
      </div>
    </div>
  )
}
