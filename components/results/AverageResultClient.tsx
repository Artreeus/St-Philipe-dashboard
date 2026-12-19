"use client"
import { useMemo, useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import { Award, Check, Download, FileText, Pencil, Printer, RotateCcw, SlidersHorizontal, X } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { CopyResultLinkButton } from "@/components/results/CopyResultLinkButton"
import { loadImageAsDataUrl } from "@/lib/pdf"
import {
  compareRoll,
  computeCompetitionRanks,
  computeGrade,
  csvCell,
  EXAM_TYPE_LABELS,
  formatOrdinal,
  formatShortDate,
  getRankStyle,
  RANK_LEGEND,
} from "@/lib/rank"

export interface AvgClassOption {
  id: number
  name: string
  batches: { id: number; name: string }[]
  publishedExamCount: number
}

export interface AvgExam {
  id: number
  title: string
  type: string
  examDate: string
  totalMarks: number
  batchId: number | null
}

export interface AvgStudent {
  id: string
  studentId: string
  name: string
  roll: string | null
  batchName: string | null
  resultPath: string
}

export interface AvgMark {
  examId: number
  studentId: string
  obtainedMarks: number | null
  isAbsent: boolean
}

interface Props {
  instituteName: string
  classes: AvgClassOption[]
  selectedClassId: number | null
  selectedBatchId: number | null
  exams: AvgExam[]
  students: AvgStudent[]
  marks: AvgMark[]
}

export function AverageResultClient({
  instituteName,
  classes,
  selectedClassId,
  selectedBatchId,
  exams,
  students,
  marks,
}: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [typeFilter, setTypeFilter] = useState<string>("ALL")
  const [excludedIds, setExcludedIds] = useState<Set<number>>(() => new Set())
  const [includeAbsentAsZero, setIncludeAbsentAsZero] = useState(false)

  // Session/export-only label overrides (never mutates the database)
  const [editingLabels, setEditingLabels] = useState(false)
  const [customTitle, setCustomTitle] = useState("")
  const [customLabels, setCustomLabels] = useState<Record<number, string>>({})
  const labelInputRefs = useRef<Record<number, HTMLInputElement | null>>({})

  const selectedClass = classes.find(c => c.id === selectedClassId) ?? null
  const selectedBatch = selectedClass?.batches.find(b => b.id === selectedBatchId) ?? null

  const availableTypes = useMemo(() => Array.from(new Set(exams.map(e => e.type))), [exams])

  const visibleExams = useMemo(() => {
    if (typeFilter === "ALL") return exams
    return exams.filter(e => e.type === typeFilter)
  }, [exams, typeFilter])

  const activeExams = useMemo(
    () => visibleExams.filter(e => !excludedIds.has(e.id)),
    [visibleExams, excludedIds]
  )

  const markMap = useMemo(() => {
    const map = new Map<string, AvgMark>()
    for (const m of marks) map.set(`${m.examId}:${m.studentId}`, m)
    return map
  }, [marks])

  const rows = useMemo(() => {
    const computed = students.map(student => {
      let scoredCount = 0
      let absentCount = 0
      let countedCount = 0
      let totalObtained = 0
      let totalPossible = 0

      for (const exam of activeExams) {
        const m = markMap.get(`${exam.id}:${student.id}`)
        if (!m) continue
        if (m.isAbsent) {
          absentCount++
          if (includeAbsentAsZero) {
            countedCount++
            totalPossible += exam.totalMarks
          }
        } else if (m.obtainedMarks !== null) {
          scoredCount++
          countedCount++
          totalObtained += m.obtainedMarks
          totalPossible += exam.totalMarks
        }
      }

      const avgMarks = countedCount > 0 ? totalObtained / countedCount : null
      const pct = totalPossible > 0 ? (totalObtained / totalPossible) * 100 : null

      return {
        student,
        scoredCount,
        absentCount,
        countedCount,
        totalObtained,
        totalPossible,
        avgMarks,
        pct,
        grade: pct !== null ? computeGrade(pct) : null,
      }
    })

    const rankMap = computeCompetitionRanks(
      computed.map(r => ({ id: r.student.id, score: r.pct }))
    )

    return computed
      .map(r => ({ ...r, rank: rankMap.get(r.student.id) ?? null }))
      .sort((a, b) => {
        if (a.rank !== null && b.rank !== null && a.rank !== b.rank) return a.rank - b.rank
        if ((a.rank !== null) !== (b.rank !== null)) return a.rank !== null ? -1 : 1
        if (a.totalObtained !== b.totalObtained) return b.totalObtained - a.totalObtained
        const rollCmp = compareRoll(a.student.roll, b.student.roll)
        if (rollCmp !== 0) return rollCmp
        return a.student.name.localeCompare(b.student.name)
      })
  }, [students, activeExams, markMap, includeAbsentAsZero])

  const hasAnyRoll = useMemo(() => rows.some(r => Boolean(r.student.roll?.trim())), [rows])
  const rankedRows = useMemo(() => rows.filter(r => r.pct !== null), [rows])
  const classAvgPct = rankedRows.length > 0
    ? rankedRows.reduce((sum, r) => sum + (r.pct ?? 0), 0) / rankedRows.length
    : null
  const highestPct = rankedRows.length > 0 ? Math.max(...rankedRows.map(r => r.pct ?? 0)) : null

  const scopeTitle = selectedClass
    ? `${selectedClass.name}${selectedBatch ? ` — ${selectedBatch.name}` : ""}`
    : "Average Results"
  const defaultReportTitle = `Combined & Average Result — ${scopeTitle}`
  const reportTitle = customTitle.trim() || defaultReportTitle

  function getExamLabel(exam: AvgExam): string {
    const override = customLabels[exam.id]
    return override !== undefined && override.trim() !== "" ? override.trim() : exam.title.trim()
  }

  const customLabelCount = useMemo(() => {
    let count = customTitle.trim() ? 1 : 0
    for (const e of activeExams) {
      const ov = customLabels[e.id]
      if (ov !== undefined && ov.trim() !== "" && ov.trim() !== e.title.trim()) count++
    }
    return count
  }, [customTitle, customLabels, activeExams])

  function openEditLabelFor(examId?: number) {
    setEditingLabels(true)
    if (examId !== undefined) {
      setTimeout(() => {
        const input = labelInputRefs.current[examId]
        input?.focus()
        input?.select()
      }, 30)
    }
  }

  function resetLabels() {
    setCustomTitle("")
    setCustomLabels({})
  }

  function navigateScope(nextClassId: string, nextBatchId: string) {
    const params = new URLSearchParams()
    if (nextClassId) params.set("classId", nextClassId)
    if (nextBatchId) params.set("batchId", nextBatchId)
    startTransition(() => router.push(`/dashboard/result/average?${params.toString()}`))
  }

  function toggleExam(id: number) {
    setExcludedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectAllVisible() {
    setExcludedIds(prev => {
      const next = new Set(prev)
      for (const e of visibleExams) next.delete(e.id)
      return next
    })
  }

  function clearVisible() {
    setExcludedIds(prev => {
      const next = new Set(prev)
      for (const e of visibleExams) next.add(e.id)
      return next
    })
  }

  function exportCsv() {
    const header = [
      "Rank",
      "Student",
      "Student ID",
      ...(hasAnyRoll ? ["Roll"] : []),
      ...activeExams.map(e => `${getExamLabel(e)} (${e.totalMarks})`),
      "Exams",
      "Total Obtained",
      "Total Possible",
      "Average",
      "Percentage",
      "Grade",
    ]
    const body = rows.map(r => [
      r.rank ? formatOrdinal(r.rank) : "",
      r.student.name,
      r.student.studentId,
      ...(hasAnyRoll ? [r.student.roll ?? ""] : []),
      ...activeExams.map(e => {
        const m = markMap.get(`${e.id}:${r.student.id}`)
        if (!m) return ""
        if (m.isAbsent) return "Absent"
        return m.obtainedMarks ?? ""
      }),
      `${r.countedCount}/${activeExams.length}`,
      r.countedCount > 0 ? r.totalObtained : "",
      r.countedCount > 0 ? r.totalPossible : "",
      r.avgMarks !== null ? r.avgMarks.toFixed(1) : "",
      r.pct !== null ? `${r.pct.toFixed(1)}%` : "",
      r.grade ?? "",
    ])
    const csv = [header, ...body].map(line => line.map(csvCell).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${reportTitle.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function exportPdf() {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" })
    try {
      const logo = await loadImageAsDataUrl("/St-philipes-main-logo.png")
      doc.addImage(logo, "PNG", 12, 8, 15, 13)
    } catch {
      // optional
    }

    doc.setFont("helvetica", "bold")
    doc.setFontSize(13)
    doc.setTextColor(26, 46, 107)
    doc.text(instituteName, 31, 13.5)

    doc.setFontSize(12)
    doc.setTextColor(0)
    doc.text(reportTitle, 31, 19.5)

    doc.setFont("helvetica", "normal")
    doc.setFontSize(8.5)
    doc.setTextColor(100)
    doc.text(
      `Exams: ${activeExams.length}  |  Ranked: ${rankedRows.length}/${rows.length}` +
        (classAvgPct !== null ? `  |  Class Avg: ${classAvgPct.toFixed(1)}%` : "") +
        `  |  Generated: ${formatShortDate(new Date())}`,
      31,
      25
    )

    const head = [[
      "Rank",
      "Student",
      ...(hasAnyRoll ? ["Roll"] : []),
      ...activeExams.map(e => `${getExamLabel(e)}\n(${e.totalMarks})`),
      "Total",
      "Avg",
      "%",
      "Grade",
    ]]

    const body = rows.map(r => [
      r.rank ? formatOrdinal(r.rank) : "—",
      r.student.name,
      ...(hasAnyRoll ? [r.student.roll?.trim() || "—"] : []),
      ...activeExams.map(e => {
        const m = markMap.get(`${e.id}:${r.student.id}`)
        if (!m) return "—"
        if (m.isAbsent) return "Abs"
        return m.obtainedMarks !== null ? String(m.obtainedMarks) : "—"
      }),
      r.countedCount > 0 ? `${r.totalObtained}/${r.totalPossible}` : "—",
      r.avgMarks !== null ? r.avgMarks.toFixed(1) : "—",
      r.pct !== null ? `${r.pct.toFixed(1)}%` : "—",
      r.grade ?? "—",
    ])

    const fontSize = activeExams.length > 8 ? 6.5 : activeExams.length > 5 ? 7.5 : 8.5

    autoTable(doc, {
      startY: 30,
      margin: { left: 10, right: 10, bottom: 12 },
      theme: "grid",
      head,
      body,
      tableLineColor: [71, 85, 105],
      tableLineWidth: 0.35,
      headStyles: {
        fillColor: [26, 46, 107],
        textColor: [255, 255, 255],
        fontSize: Math.max(6.5, fontSize - 0.5),
        halign: "center",
        valign: "middle",
        lineColor: [51, 65, 85],
        lineWidth: 0.25,
      },
      styles: {
        fontSize,
        cellPadding: 2,
        halign: "center",
        valign: "middle",
        lineColor: [148, 163, 184],
        lineWidth: 0.25,
        overflow: "linebreak",
      },
      columnStyles: {
        0: { cellWidth: 13 },
        1: { halign: "left", cellWidth: 40 },
      },
      didParseCell(hook) {
        if (hook.section !== "body") return
        const row = rows[hook.row.index]
        if (!row?.rank) return
        const style = getRankStyle(row.rank)
        if (style.pdfRowFill) hook.cell.styles.fillColor = style.pdfRowFill
        if (hook.column.index === 0 && style.pdfTextColor) {
          hook.cell.styles.textColor = style.pdfTextColor
          hook.cell.styles.fontStyle = "bold"
        }
      },
    })

    const safeFile = reportTitle.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")
    doc.save(`${safeFile || "Average-Result"}.pdf`)
  }

  const selCls =
    "pl-3 pr-9 py-2 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 font-medium appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8]"

  return (
    <div className={`space-y-5 transition-opacity ${isPending ? "opacity-60" : ""}`}>
      {/* Print-only header */}
      <div className="hidden print:block border-b pb-3 mb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#1A2E6B]">{instituteName}</p>
        <h2 className="text-xl font-bold text-gray-900 mt-0.5">{reportTitle}</h2>
        <p className="text-xs text-gray-600 mt-1">
          {activeExams.length} exam{activeExams.length !== 1 ? "s" : ""} selected
          {classAvgPct !== null ? ` · Class Average: ${classAvgPct.toFixed(1)}%` : ""}
          {highestPct !== null ? ` · Highest: ${highestPct.toFixed(1)}%` : ""}
          {includeAbsentAsZero ? " · Absent counted as 0" : " · Absent excluded"}
        </p>
      </div>

      {/* Filters & exam selector */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4 print:hidden">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Class &amp; Exams
            </span>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeAbsentAsZero}
              onChange={e => setIncludeAbsentAsZero(e.target.checked)}
              className="rounded border-gray-300 text-[#1A2E6B] focus:ring-[#3DB8E8]"
            />
            Count absent as 0
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <select
              value={selectedClassId ?? ""}
              onChange={e => navigateScope(e.target.value, "")}
              className={selCls}
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.publishedExamCount} exam{c.publishedExamCount !== 1 ? "s" : ""})
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {selectedClass && selectedClass.batches.length > 0 && (
            <div className="relative">
              <select
                value={selectedBatchId ?? ""}
                onChange={e => navigateScope(String(selectedClass.id), e.target.value)}
                className={selCls}
              >
                <option value="">All Batches</option>
                {selectedClass.batches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          )}

          {availableTypes.length > 1 && (
            <div className="relative">
              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
                className={selCls}
              >
                <option value="ALL">All Exam Types</option>
                {availableTypes.map(t => (
                  <option key={t} value={t}>{EXAM_TYPE_LABELS[t] ?? t}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Selectable exam chips */}
        {visibleExams.length > 0 && (
          <div className="space-y-2 pt-1 border-t border-gray-100">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-gray-500">
                Include exams in average ({activeExams.length} of {visibleExams.length} selected):
              </span>
              <div className="flex items-center gap-3">
                <button type="button" onClick={selectAllVisible} className="text-[#1A2E6B] font-medium hover:underline">
                  Select all
                </button>
                <button type="button" onClick={clearVisible} className="text-gray-500 hover:underline">
                  Clear
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {visibleExams.map(e => {
                const selected = !excludedIds.has(e.id)
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => toggleExam(e.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition text-left ${
                      selected
                        ? "bg-[#1A2E6B]/10 text-[#1A2E6B] border-[#1A2E6B]/30"
                        : "bg-gray-50 text-gray-400 border-gray-200 hover:text-gray-600"
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center flex-shrink-0 ${
                        selected ? "bg-[#1A2E6B] text-white" : "border border-gray-300 bg-white"
                      }`}
                    >
                      {selected && <Check className="w-2.5 h-2.5" />}
                    </span>
                    <span>{getExamLabel(e)}</span>
                    <span className="text-[10px] opacity-70">({e.totalMarks})</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Selected Exams", value: String(activeExams.length), color: "text-[#1A2E6B]" },
          { label: "Students Ranked", value: `${rankedRows.length} / ${rows.length}`, color: "text-emerald-600" },
          { label: "Class Average", value: classAvgPct !== null ? `${classAvgPct.toFixed(1)}%` : "—", color: "text-[#C8922A]" },
          { label: "Highest %", value: highestPct !== null ? `${highestPct.toFixed(1)}%` : "—", color: "text-[#3DB8E8]" },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className={`text-2xl font-bold ${k.color}`}>{k.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Actions + Legend */}
      <div className="flex items-center justify-between gap-2 flex-wrap print:hidden">
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="sm"
            variant={editingLabels ? "primary" : "outline"}
            onClick={() => setEditingLabels(v => !v)}
            disabled={activeExams.length === 0}
          >
            <Pencil className="w-3.5 h-3.5" />
            Rename Exam Columns
            {customLabelCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#1A2E6B] text-white">
                {customLabelCount}
              </span>
            )}
          </Button>
          <Button size="sm" variant="outline" onClick={exportCsv} disabled={activeExams.length === 0 || rows.length === 0}>
            <Download className="w-3.5 h-3.5" /> Export CSV
          </Button>
          <Button size="sm" variant="outline" onClick={exportPdf} disabled={activeExams.length === 0 || rows.length === 0}>
            <FileText className="w-3.5 h-3.5" /> Export PDF
          </Button>
          <Button size="sm" variant="outline" onClick={() => window.print()} disabled={activeExams.length === 0 || rows.length === 0}>
            <Printer className="w-3.5 h-3.5" /> Print
          </Button>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {RANK_LEGEND.map(item => (
            <span key={item.label} className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${item.pillClass}`}>
              <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* Inline PDF/Table Column Label Editor (export-only, does not modify DB) */}
      {editingLabels && activeExams.length > 0 && (
        <div className="bg-white rounded-xl border-2 border-[#3DB8E8]/40 p-4 space-y-4 print:hidden">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <p className="text-sm font-semibold text-[#1A2E6B]">Customize Exam Column Names &amp; PDF Title</p>
              <p className="text-xs text-gray-500">
                Changes apply immediately to the table, Print, CSV, and Export PDF (original exam titles in the database stay unchanged).
              </p>
            </div>
            <div className="flex items-center gap-2">
              {customLabelCount > 0 && (
                <Button size="sm" variant="ghost" onClick={resetLabels}>
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={() => setEditingLabels(false)}>
                <X className="w-3.5 h-3.5" /> Done
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-1">
              PDF / Print Heading
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={e => setCustomTitle(e.target.value)}
              placeholder={defaultReportTitle}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeExams.map((e, idx) => (
              <div key={e.id} className="space-y-1">
                <label
                  htmlFor={`exam-label-${e.id}`}
                  className="block text-[11px] text-gray-500 truncate"
                  title={e.title}
                >
                  <span className="font-semibold text-[#1A2E6B]">Col {idx + 1}:</span> {e.title} ({formatShortDate(e.examDate)})
                </label>
                <input
                  id={`exam-label-${e.id}`}
                  ref={el => { labelInputRefs.current[e.id] = el }}
                  type="text"
                  value={customLabels[e.id] ?? e.title}
                  onChange={ev => setCustomLabels(prev => ({ ...prev, [e.id]: ev.target.value }))}
                  placeholder={e.title}
                  className="w-full px-3 py-1.5 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      {exams.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No published exams for this class"
          description="Publish exams in the Result section first to view combined averages and student result cards."
        />
      ) : activeExams.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No exams selected"
          description="Select at least one exam above to compute the combined average."
          action={<Button size="sm" onClick={selectAllVisible}>Select All Exams</Button>}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No students found"
          description="There are no students enrolled in this class/batch."
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden print:shadow-none" data-print-color>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                  <th className="text-center px-3 py-3 w-16 whitespace-nowrap border-r border-gray-200/70">Rank</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap min-w-[180px] border-r border-gray-200/70">Student</th>
                  {activeExams.map(e => (
                    <th key={e.id} className="text-center px-2.5 py-2.5 min-w-[115px] max-w-[175px] align-top border-r border-gray-200/70">
                      <div className="flex items-start justify-center gap-1">
                        <Link
                          href={`/dashboard/result/${e.id}`}
                          className="font-semibold text-gray-700 hover:text-[#1A2E6B] hover:underline normal-case leading-snug break-words"
                          title={`${e.title} — ${formatShortDate(e.examDate)} (${e.totalMarks} marks)`}
                        >
                          {getExamLabel(e)}
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditLabelFor(e.id)}
                          title="Rename this column for PDF / Print"
                          className="p-0.5 text-gray-300 hover:text-[#1A2E6B] rounded flex-shrink-0 mt-0.5 print:hidden"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="block text-[10px] font-normal text-gray-400 mt-0.5 whitespace-nowrap">
                        /{e.totalMarks} · {formatShortDate(e.examDate)}
                      </span>
                    </th>
                  ))}
                  <th className="text-center px-3 py-3 whitespace-nowrap border-r border-gray-200/70">Exams</th>
                  <th className="text-center px-3 py-3 whitespace-nowrap border-r border-gray-200/70">Total</th>
                  <th className="text-center px-3 py-3 whitespace-nowrap border-r border-gray-200/70">Avg</th>
                  <th className="text-center px-3 py-3 whitespace-nowrap border-r border-gray-200/70">% / Grade</th>
                  <th className="text-right px-3 py-3 whitespace-nowrap print:hidden">Card</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200/80">
                {rows.map(r => {
                  const style = getRankStyle(r.rank)
                  return (
                    <tr
                      key={r.student.id}
                      className={`transition-colors ${r.rank ? style.rowClass : "hover:bg-gray-50 text-gray-500"}`}
                    >
                      <td className="px-3 py-2.5 text-center whitespace-nowrap border-r border-gray-200/60">
                        {r.rank ? (
                          <span className={`inline-flex items-center justify-center min-w-[2.5rem] h-7 px-2 rounded-full text-xs font-bold ${style.badgeClass}`}>
                            {formatOrdinal(r.rank)}
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 border-r border-gray-200/60">
                        <Link
                          href={`/dashboard/result/student/${r.student.id}`}
                          className="font-medium text-gray-900 hover:text-[#1A2E6B] hover:underline block"
                        >
                          {r.student.name}
                        </Link>
                        <span className="text-[11px] text-gray-400">
                          {r.student.roll ? `Roll ${r.student.roll}` : r.student.studentId}
                          {r.student.batchName ? ` · ${r.student.batchName}` : ""}
                        </span>
                      </td>
                      {activeExams.map(e => {
                        const m = markMap.get(`${e.id}:${r.student.id}`)
                        if (!m) {
                          return <td key={e.id} className="px-2.5 py-2.5 text-center text-gray-300 border-r border-gray-200/60">—</td>
                        }
                        if (m.isAbsent) {
                          return <td key={e.id} className="px-2.5 py-2.5 text-center text-xs text-red-400 border-r border-gray-200/60">Abs</td>
                        }
                        if (m.obtainedMarks === null) {
                          return <td key={e.id} className="px-2.5 py-2.5 text-center text-gray-300 border-r border-gray-200/60">—</td>
                        }
                        return (
                          <td key={e.id} className="px-2.5 py-2.5 text-center font-mono text-gray-800 whitespace-nowrap border-r border-gray-200/60">
                            {m.obtainedMarks}
                          </td>
                        )
                      })}
                      <td className="px-3 py-2.5 text-center text-xs font-mono text-gray-600 whitespace-nowrap border-r border-gray-200/60">
                        {r.countedCount}/{activeExams.length}
                      </td>
                      <td className="px-3 py-2.5 text-center font-mono text-gray-800 whitespace-nowrap border-r border-gray-200/60">
                        {r.countedCount > 0 ? `${r.totalObtained}/${r.totalPossible}` : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-center font-mono font-semibold text-[#1A2E6B] whitespace-nowrap border-r border-gray-200/60">
                        {r.avgMarks !== null ? r.avgMarks.toFixed(1) : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-center whitespace-nowrap border-r border-gray-200/60">
                        {r.pct !== null ? (
                          <span className="font-semibold text-gray-900">
                            {r.pct.toFixed(1)}%{" "}
                            <span className="text-xs font-bold text-[#C8922A]">{r.grade}</span>
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap print:hidden">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/dashboard/result/student/${r.student.id}`}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#1A2E6B] bg-[#1A2E6B]/8 hover:bg-[#1A2E6B]/15 rounded-md transition"
                            title="Open student result card"
                          >
                            <Award className="w-3.5 h-3.5" /> Card
                          </Link>
                          <CopyResultLinkButton path={r.student.resultPath} variant="icon" />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-xs text-gray-400 print:hidden">
        Only <strong>Published</strong> and <strong>Archived</strong> exams are included. Draft exams appear automatically after publishing.
      </p>
    </div>
  )
}
