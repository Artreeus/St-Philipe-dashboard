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
  standalonePath?: string
  isPublic?: boolean
}

function barColor(pct: number): string {
  if (pct >= 80) return "bg-emerald-500"
  if (pct >= 60) return "bg-[#3DB8E8]"
  if (pct >= 40) return "bg-amber-400"
  if (pct >= 33) return "bg-orange-500"
  return "bg-red-500"
}

function gradeBadgeClass(grade: string): string {
  switch (grade) {
    case "A+": return "bg-emerald-100 text-emerald-800 border-emerald-200"
    case "A":  return "bg-emerald-50 text-emerald-700 border-emerald-200"
    case "A-": return "bg-sky-50 text-sky-700 border-sky-200"
    case "B":  return "bg-blue-50 text-blue-700 border-blue-200"
    case "C":  return "bg-amber-50 text-amber-800 border-amber-200"
    case "D":  return "bg-orange-50 text-orange-800 border-orange-200"
    default:   return "bg-red-50 text-red-700 border-red-200"
  }
}

export function StudentResultCard({ data, sharePath, standalonePath, isPublic = false }: Props) {
  const { institute, student, exams, overallRankByType, lastUpdated } = data
  const [selectedType, setSelectedType] = useState<string>("ALL")
  const [includeAbsentAsZero, setIncludeAbsentAsZero] = useState(false)

  const availableTypes = useMemo(() => Array.from(new Set(exams.map(e => e.type))), [exams])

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
    const countedTotals = filteredExams
      .filter(e => (!e.isAbsent && e.obtainedMarks !== null) || (includeAbsentAsZero && e.isAbsent))
      .map(e => e.totalMarks)
    const sameTotal = countedTotals.length > 0 && new Set(countedTotals).size === 1 ? countedTotals[0] : null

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

  const overallRank = overallRankByType[selectedType] ?? { rank: null, totalRanked: 0 }
  const overallRankStyle = getRankStyle(overallRank.rank)

  async function downloadPdf() {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()

    // Outer formal card border
    doc.setDrawColor(26, 46, 107)
    doc.setLineWidth(0.7)
    doc.rect(7, 7, pageW - 14, pageH - 14)
    doc.setDrawColor(200, 146, 42)
    doc.setLineWidth(0.25)
    doc.rect(8.5, 8.5, pageW - 17, pageH - 17)

    // Subtle watermark logo
    let logo: string | null = null
    try {
      logo = await loadImageAsDataUrl("/St-philipes-main-logo.png")
      doc.saveGraphicsState()
      const GStateCtor = (doc as unknown as { GState: new (opts: { opacity: number }) => unknown }).GState
      doc.setGState(new GStateCtor({ opacity: 0.045 }))
      doc.addImage(logo, "PNG", pageW / 2 - 42, pageH / 2 - 36, 84, 84)
      doc.restoreGraphicsState()
    } catch {
      // logo optional
    }

    // Navy header banner
    doc.setFillColor(26, 46, 107)
    doc.rect(10, 10, pageW - 20, 30, "F")
    doc.setFillColor(200, 146, 42)
    doc.rect(10, 40, pageW - 20, 1.4, "F")

    if (logo) {
      doc.addImage(logo, "PNG", 15, 14, 21, 21)
    }

    doc.setTextColor(255, 255, 255)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(15.5)
    doc.text(institute.name, 41, 21)

    doc.setFont("helvetica", "bold")
    doc.setFontSize(9)
    doc.setTextColor(61, 184, 232)
    doc.text("ACADEMIC PROGRESS & RESULT CARD", 41, 27)

    const metaParts = [institute.address, institute.phone ? `Phone: ${institute.phone}` : null].filter(Boolean)
    if (metaParts.length > 0) {
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8)
      doc.setTextColor(226, 232, 240)
      doc.text(metaParts.join("  •  "), 41, 33)
    }

    // Student details block
    doc.setFillColor(247, 249, 253)
    doc.setDrawColor(226, 234, 244)
    doc.roundedRect(14, 46, pageW - 28, 22, 2, 2, "FD")

    doc.setTextColor(15, 23, 42)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12.5)
    doc.text(student.name, 19, 54)

    doc.setFont("helvetica", "normal")
    doc.setFontSize(8.8)
    doc.setTextColor(71, 85, 105)
    doc.text(`Student ID: ${student.studentId}`, 19, 61.5)
    doc.text(`Roll No: ${student.roll ?? "—"}`, 74, 61.5)
    doc.text(
      `Class: ${student.className}${student.batchName ? ` (${student.batchName})` : ""}`,
      110,
      54
    )
    const filterLabel = selectedType === "ALL" ? "All Published Exams" : (EXAM_TYPE_LABELS[selectedType] ?? selectedType)
    doc.text(`Exam Scope: ${filterLabel}`, 110, 61.5)

    // 5-box summary strip
    const boxY = 73
    const gap = 2.5
    const boxW = (pageW - 28 - gap * 4) / 5
    const boxes = [
      {
        label: "EXAMS TAKEN",
        value: `${summary.scoredCount}${summary.absentCount ? ` (+${summary.absentCount} abs)` : ""}`,
        color: [26, 46, 107] as [number, number, number],
      },
      {
        label: "TOTAL MARKS",
        value: summary.countedExams > 0 ? `${summary.totalObtained}/${summary.totalPossible}` : "—",
        color: [15, 23, 42] as [number, number, number],
      },
      {
        label: "AVERAGE",
        value: summary.avgMarks !== null
          ? `${summary.avgMarks.toFixed(1)}${summary.sameTotal ? `/${summary.sameTotal}` : ""}`
          : "—",
        color: [200, 146, 42] as [number, number, number],
      },
      {
        label: "OVERALL %",
        value: summary.overallPct !== null ? `${summary.overallPct.toFixed(1)}% (${summary.grade})` : "—",
        color: [5, 150, 105] as [number, number, number],
      },
      {
        label: "POSITION",
        value: overallRank.rank
          ? `${formatOrdinal(overallRank.rank)} / ${overallRank.totalRanked}`
          : "—",
        color: overallRankStyle.pdfTextColor ?? ([26, 46, 107] as [number, number, number]),
      },
    ]

    boxes.forEach((b, idx) => {
      const x = 14 + idx * (boxW + gap)
      doc.setFillColor(255, 255, 255)
      doc.setDrawColor(226, 232, 240)
      doc.roundedRect(x, boxY, boxW, 15, 1.5, 1.5, "FD")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(6.2)
      doc.setTextColor(100, 116, 139)
      doc.text(b.label, x + boxW / 2, boxY + 5, { align: "center" })
      doc.setFontSize(9.5)
      doc.setTextColor(b.color[0], b.color[1], b.color[2])
      doc.text(b.value, x + boxW / 2, boxY + 11.5, { align: "center" })
    })

    // Exam breakdown table
    const body = filteredExams.map((e, idx) => {
      const obtained = e.isAbsent ? null : e.obtainedMarks
      const pct = obtained !== null && e.totalMarks > 0 ? (obtained / e.totalMarks) * 100 : null
      const rankLabel = e.rank
        ? `${formatOrdinal(e.rank)}${e.totalScored ? `/${e.totalScored}` : ""}`
        : "—"
      return [
        String(idx + 1),
        e.title,
        formatShortDate(e.examDate),
        e.isAbsent ? "Absent" : obtained === null ? "Pending" : `${obtained}/${e.totalMarks}`,
        e.highestMarks !== null ? String(e.highestMarks) : "—",
        e.classAvgMarks !== null ? e.classAvgMarks.toFixed(1) : "—",
        pct !== null ? `${pct.toFixed(1)}%` : "—",
        pct !== null ? computeGrade(pct) : "—",
        rankLabel,
        e.remarks ?? "—",
      ]
    })

    const foot = summary.countedExams > 0
      ? [[
          "",
          `Total / Average (${summary.countedExams} exam${summary.countedExams !== 1 ? "s" : ""})`,
          "",
          `${summary.totalObtained}/${summary.totalPossible}`,
          "",
          summary.avgMarks !== null ? summary.avgMarks.toFixed(1) : "—",
          summary.overallPct !== null ? `${summary.overallPct.toFixed(1)}%` : "—",
          summary.grade ?? "—",
          overallRank.rank ? formatOrdinal(overallRank.rank) : "—",
          "",
        ]]
      : undefined

    autoTable(doc, {
      startY: 93,
      margin: { left: 14, right: 14, bottom: 38 },
      theme: "grid",
      head: [["#", "Exam", "Date", "Marks", "High", "Avg", "%", "Grade", "Pos.", "Remarks"]],
      body,
      foot,
      tableLineColor: [71, 85, 105],
      tableLineWidth: 0.35,
      headStyles: {
        fillColor: [26, 46, 107],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        halign: "center",
        valign: "middle",
        lineColor: [51, 65, 85],
        lineWidth: 0.25,
      },
      footStyles: {
        fillColor: [241, 245, 249],
        textColor: [15, 23, 42],
        fontStyle: "bold",
        fontSize: 7.5,
        halign: "center",
        valign: "middle",
        lineColor: [148, 163, 184],
        lineWidth: 0.25,
      },
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        halign: "center",
        valign: "middle",
        lineColor: [148, 163, 184],
        lineWidth: 0.25,
      },
      columnStyles: {
        0: { cellWidth: 7 },
        1: { halign: "left", cellWidth: 50 },
        2: { cellWidth: 19 },
        9: { halign: "left" },
      },
      didParseCell(hook) {
        if (hook.section !== "body") return
        const row = filteredExams[hook.row.index]
        if (!row?.rank || hook.column.index !== 8) return
        const style = getRankStyle(row.rank)
        if (style.pdfRowFill) hook.cell.styles.fillColor = style.pdfRowFill
        if (style.pdfTextColor) {
          hook.cell.styles.textColor = style.pdfTextColor
          hook.cell.styles.fontStyle = "bold"
        }
      },
    })

    // Grading scale & signature lines at bottom of final page
    const sigY = pageH - 22
    doc.setFont("helvetica", "normal")
    doc.setFontSize(7.2)
    doc.setTextColor(100, 116, 139)
    doc.text(
      "Grading Scale:  A+ (80%+)   A (70–79%)   A− (60–69%)   B (50–59%)   C (40–49%)   D (33–39%)   F (<33%)",
      pageW / 2,
      sigY - 12,
      { align: "center" }
    )

    doc.setDrawColor(148, 163, 184)
    doc.setLineWidth(0.3)
    const sigCols = [
      { x: 40, label: "Guardian's Signature" },
      { x: pageW / 2, label: "Class Teacher" },
      { x: pageW - 40, label: "Authorized Signature" },
    ]
    for (const s of sigCols) {
      doc.line(s.x - 22, sigY, s.x + 22, sigY)
      doc.setFontSize(7.8)
      doc.setTextColor(51, 65, 85)
      doc.text(s.label, s.x, sigY + 4, { align: "center" })
    }

    doc.setFontSize(6.8)
    doc.setTextColor(148, 163, 184)
    doc.text(
      `Generated ${formatShortDate(new Date())}${lastUpdated ? `  •  Last updated ${formatShortDate(lastUpdated)}` : ""}`,
      pageW / 2,
      pageH - 11,
      { align: "center" }
    )

    const safeName = student.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")
    doc.save(`Result-Card-${safeName || student.studentId}.pdf`)
  }

  return (
    <div
      id="results"
      className="bg-white rounded-2xl border-2 border-[#1A2E6B]/15 overflow-hidden shadow-sm print:shadow-none print:border-[#1A2E6B]/40"
      data-print-color
    >
      {/* Branded Header */}
      <div className="bg-[#1A2E6B] text-white px-5 sm:px-6 py-5 border-b-4 border-[#C8922A]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <Image
              src="/St-philipes-main-logo.png"
              alt={institute.name}
              width={56}
              height={56}
              className="w-12 h-12 sm:w-14 sm:h-14 object-contain flex-shrink-0 rounded-xl bg-white/10 p-1"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3DB8E8]">
                {isPublic ? "Academic Progress & Result Card · Live" : "Academic Progress & Result Card"}
              </p>
              <h2 className="text-lg sm:text-xl font-bold leading-tight truncate">{institute.name}</h2>
              {(institute.address || institute.phone) && (
                <p className="text-xs text-white/75 mt-0.5 truncate">
                  {[institute.address, institute.phone].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap print:hidden">
            {standalonePath && (
              <Link href={standalonePath}>
                <Button type="button" size="sm" variant="outline" className="hover:bg-white/90">
                  <Award className="w-3.5 h-3.5" /> Full Card
                </Button>
              </Link>
            )}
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

      {/* Student Identity Strip — always visible so it reads like a true report card */}
      <div className="bg-[#F7F9FD] border-b border-[#E2EAF4] px-5 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#1A2E6B]/20 bg-white flex-shrink-0">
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
                <span><strong>Roll:</strong> <span className="font-mono">{student.roll ?? "—"}</span></span>
              </div>
            </div>
          </div>

          {overallRank.rank && (
            <div className="flex items-center gap-2.5 bg-white border border-[#E2EAF4] rounded-xl px-3.5 py-2 self-start sm:self-center flex-shrink-0">
              <span className={`inline-flex items-center justify-center min-w-[2.75rem] h-8 px-2.5 rounded-full text-sm font-bold ${overallRankStyle.badgeClass}`}>
                {formatOrdinal(overallRank.rank)}
              </span>
              <div className="text-left leading-tight">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Overall Position</p>
                <p className="text-xs font-semibold text-gray-700">out of {overallRank.totalRanked}</p>
              </div>
            </div>
          )}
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
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Exams Taken</p>
            <p className="text-xl sm:text-2xl font-bold text-[#1A2E6B] mt-1">{summary.scoredCount}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {summary.absentCount > 0 ? `${summary.absentCount} absent` : "All attended"}
              {summary.pendingCount > 0 ? ` · ${summary.pendingCount} pending` : ""}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Total Marks</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
              {summary.countedExams > 0 ? `${summary.totalObtained}/${summary.totalPossible}` : "—"}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {summary.countedExams} exam{summary.countedExams !== 1 ? "s" : ""} counted
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Average</p>
            <p className="text-xl sm:text-2xl font-bold text-[#C8922A] mt-1">
              {summary.avgMarks !== null
                ? `${summary.avgMarks.toFixed(1)}${summary.sameTotal ? `/${summary.sameTotal}` : ""}`
                : "—"}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">Marks per exam</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Overall %</p>
            <p className="text-xl sm:text-2xl font-bold text-emerald-600 mt-1">
              {summary.overallPct !== null ? `${summary.overallPct.toFixed(1)}%` : "—"}
            </p>
            <p className="text-[11px] text-gray-600 mt-0.5 font-semibold">
              {summary.grade ? `Grade ${summary.grade}` : "No marks yet"}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-[#F7F9FD] p-3 text-center col-span-2 sm:col-span-1">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Position</p>
            <p className="text-xl sm:text-2xl font-bold text-[#1A2E6B] mt-1">
              {overallRank.rank ? formatOrdinal(overallRank.rank) : "—"}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {overallRank.totalRanked > 0
                ? `of ${overallRank.totalRanked}${includeAbsentAsZero ? " (excl. abs)" : ""}`
                : "Not ranked"}
            </p>
          </div>
        </div>

        {/* Exam-by-exam table */}
        {filteredExams.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl">
            <Award className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-600">No published exam results yet</p>
            <p className="text-xs text-gray-400 mt-1">
              Results appear here automatically once exams are published.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Subject / Exam Performance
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
                    <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                      <th className="text-center px-2.5 py-2.5 w-9">#</th>
                      <th className="text-left px-3.5 py-2.5 min-w-[180px]">Exam</th>
                      <th className="text-left px-2.5 py-2.5 whitespace-nowrap">Date</th>
                      <th className="text-center px-2.5 py-2.5 whitespace-nowrap">Marks</th>
                      <th className="text-center px-2.5 py-2.5 whitespace-nowrap" title="Highest mark in this exam">Highest</th>
                      <th className="text-center px-2.5 py-2.5 whitespace-nowrap" title="Class average in this exam">Class Avg</th>
                      <th className="text-center px-2.5 py-2.5 min-w-[78px]">%</th>
                      <th className="text-center px-2.5 py-2.5">Grade</th>
                      <th className="text-center px-2.5 py-2.5 whitespace-nowrap">Position</th>
                      <th className="text-left px-2.5 py-2.5">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredExams.map((e, idx) => {
                      const obtained = e.isAbsent ? null : e.obtainedMarks
                      const pct = obtained !== null && e.totalMarks > 0 ? (obtained / e.totalMarks) * 100 : null
                      const grade = pct !== null ? computeGrade(pct) : null
                      const rankStyle = getRankStyle(e.rank)

                      return (
                        <tr key={e.markId} className={`hover:bg-gray-50/80 ${e.isAbsent ? "opacity-65" : ""}`}>
                          <td className="px-2.5 py-2.5 text-center text-xs text-gray-400 font-mono">{idx + 1}</td>
                          <td className="px-3.5 py-2.5">
                            {isPublic ? (
                              <span className="font-medium text-gray-900">{e.title}</span>
                            ) : (
                              <Link href={`/dashboard/result/${e.examId}`} className="font-medium text-gray-900 hover:text-[#1A2E6B] hover:underline">
                                {e.title}
                              </Link>
                            )}
                            <span className="block text-[11px] text-gray-400">
                              {EXAM_TYPE_LABELS[e.type] ?? e.type}
                              {e.isRetake ? " · Retake" : ""}
                            </span>
                          </td>
                          <td className="px-2.5 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                            {formatShortDate(e.examDate)}
                          </td>
                          <td className="px-2.5 py-2.5 text-center font-mono font-semibold text-gray-900 whitespace-nowrap">
                            {e.isAbsent ? (
                              <Badge variant="inactive">Absent</Badge>
                            ) : obtained === null ? (
                              <Badge variant="warning">Pending</Badge>
                            ) : (
                              `${obtained} / ${e.totalMarks}`
                            )}
                          </td>
                          <td className="px-2.5 py-2.5 text-center font-mono text-xs text-gray-600 whitespace-nowrap">
                            {e.highestMarks !== null ? e.highestMarks : "—"}
                          </td>
                          <td className="px-2.5 py-2.5 text-center font-mono text-xs text-gray-500 whitespace-nowrap">
                            {e.classAvgMarks !== null ? e.classAvgMarks.toFixed(1) : "—"}
                          </td>
                          <td className="px-2.5 py-2.5 text-center whitespace-nowrap">
                            {pct !== null ? (
                              <div className="flex flex-col items-center gap-1">
                                <span className="text-xs font-semibold text-gray-800">{pct.toFixed(1)}%</span>
                                <div className="w-14 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${barColor(pct)}`}
                                    style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-300">—</span>
                            )}
                          </td>
                          <td className="px-2.5 py-2.5 text-center whitespace-nowrap">
                            {grade ? (
                              <span className={`inline-flex items-center justify-center min-w-[2rem] px-1.5 py-0.5 rounded-md text-xs font-bold border ${gradeBadgeClass(grade)}`}>
                                {grade}
                              </span>
                            ) : (
                              <span className="text-gray-300">—</span>
                            )}
                          </td>
                          <td className="px-2.5 py-2.5 text-center whitespace-nowrap">
                            {e.rank ? (
                              <span className="inline-flex items-center gap-1">
                                <span className={`inline-flex items-center justify-center min-w-[2.4rem] h-6 px-2 rounded-full text-xs font-bold ${rankStyle.badgeClass}`}>
                                  {formatOrdinal(e.rank)}
                                </span>
                                {e.totalScored > 0 && (
                                  <span className="text-[11px] text-gray-400">/{e.totalScored}</span>
                                )}
                              </span>
                            ) : (
                              <span className="text-gray-300">—</span>
                            )}
                          </td>
                          <td className="px-2.5 py-2.5 text-xs text-gray-500">{e.remarks || "—"}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                  {summary.countedExams > 0 && (
                    <tfoot>
                      <tr className="bg-[#F7F9FD] border-t-2 border-[#E2EAF4] font-semibold text-gray-900">
                        <td colSpan={3} className="px-3.5 py-2.5 text-right text-xs uppercase tracking-wide text-[#1A2E6B]">
                          Total / Average ({summary.countedExams} exam{summary.countedExams !== 1 ? "s" : ""})
                        </td>
                        <td className="px-2.5 py-2.5 text-center font-mono whitespace-nowrap">
                          {summary.totalObtained} / {summary.totalPossible}
                        </td>
                        <td className="px-2.5 py-2.5 text-center text-xs text-gray-400">—</td>
                        <td className="px-2.5 py-2.5 text-center font-mono text-xs text-[#C8922A] whitespace-nowrap">
                          {summary.avgMarks?.toFixed(1)}
                        </td>
                        <td className="px-2.5 py-2.5 text-center text-xs text-[#1A2E6B] whitespace-nowrap">
                          {summary.overallPct !== null ? `${summary.overallPct.toFixed(1)}%` : "—"}
                        </td>
                        <td className="px-2.5 py-2.5 text-center whitespace-nowrap">
                          {summary.grade ? (
                            <span className={`inline-flex items-center justify-center min-w-[2rem] px-1.5 py-0.5 rounded-md text-xs font-bold border ${gradeBadgeClass(summary.grade)}`}>
                              {summary.grade}
                            </span>
                          ) : "—"}
                        </td>
                        <td className="px-2.5 py-2.5 text-center text-xs text-[#1A2E6B] whitespace-nowrap">
                          {overallRank.rank ? formatOrdinal(overallRank.rank) : "—"}
                        </td>
                        <td className="px-2.5 py-2.5" />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Grading scale */}
        <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 text-[11px] text-gray-500 text-center">
          <strong className="text-gray-700">Grading Scale:</strong>{" "}
          A+ (80%+) · A (70–79%) · A− (60–69%) · B (50–59%) · C (40–49%) · D (33–39%) · F (&lt;33%)
        </div>

        {/* Signature lines (shown in print and on public card) */}
        <div className={`grid grid-cols-3 gap-6 pt-8 pb-1 text-center text-xs text-gray-600 ${isPublic ? "" : "hidden print:grid"}`}>
          {["Guardian's Signature", "Class Teacher", "Authorized Signature"].map(label => (
            <div key={label}>
              <div className="border-t border-gray-400 pt-1.5 mx-auto max-w-[160px]">{label}</div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pt-2 border-t border-gray-100 text-xs text-gray-400">
          <span>
            {isPublic
              ? "Private live result card — automatically updates when new exam results are published."
              : "Share the live link directly with the student's guardian; it updates automatically when new exams are published."}
          </span>
          {lastUpdated && <span>Last updated: {formatShortDate(lastUpdated)}</span>}
        </div>
      </div>
    </div>
  )
}
