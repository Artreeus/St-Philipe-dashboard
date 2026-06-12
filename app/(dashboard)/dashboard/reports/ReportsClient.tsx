"use client"
import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { Select } from "@/components/ui/Input"
import { Users, DollarSign, BookOpen, MessageSquare, Download } from "lucide-react"

const TABS = [
  { id: "students", label: "Students", icon: Users },
  { id: "fees", label: "Fee Collection", icon: DollarSign },
  { id: "exams", label: "Exam Results", icon: BookOpen },
  { id: "sms", label: "SMS Delivery", icon: MessageSquare },
] as const

type TabId = (typeof TABS)[number]["id"]

interface ClassItem { id: number; name: string }
interface BatchItem { id: number; name: string }
interface ExamItem { id: number; title: string; status: string; createdAt: string | Date }

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const currentYear = 2026

function downloadCsv(rows: string[][], filename: string) {
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")
  const blob = new Blob([csv], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export function ReportsClient({
  classes, batches, exams,
}: { classes: ClassItem[]; batches: BatchItem[]; exams: ExamItem[] }) {
  const [activeTab, setActiveTab] = useState<TabId>("students")

  // ── Students tab state ──
  const [sClassId, setSClassId] = useState("")
  const [sBatchId, setSBatchId] = useState("")
  const [sStatus, setSStatus] = useState("")
  const [sFrom, setSFrom] = useState("")
  const [sTo, setSTo] = useState("")
  const [studentRows, setStudentRows] = useState<any[] | null>(null)
  const [studentLoading, setStudentLoading] = useState(false)

  // ── Fees tab state ──
  const [fMonth, setFMonth] = useState(String(new Date().getMonth() + 1))
  const [fYear, setFYear] = useState(String(currentYear))
  const [fClassId, setFClassId] = useState("")
  const [feeRows, setFeeRows] = useState<any | null>(null)
  const [feeLoading, setFeeLoading] = useState(false)

  // ── Exams tab state ──
  const [examId, setExamId] = useState(exams[0]?.id ? String(exams[0].id) : "")
  const [examResult, setExamResult] = useState<any | null>(null)
  const [examLoading, setExamLoading] = useState(false)

  // ── SMS tab state ──
  const [smsFrom, setSmsFrom] = useState("")
  const [smsTo, setSmsTo] = useState("")
  const [smsResult, setSmsResult] = useState<any | null>(null)
  const [smsLoading, setSmsLoading] = useState(false)

  async function fetchStudents() {
    setStudentLoading(true)
    const p = new URLSearchParams()
    if (sClassId) p.set("classId", sClassId)
    if (sBatchId) p.set("batchId", sBatchId)
    if (sStatus) p.set("status", sStatus)
    if (sFrom) p.set("from", sFrom)
    if (sTo) p.set("to", sTo)
    const res = await fetch("/api/reports/students?" + p)
    const data = await res.json()
    setStudentRows(data.students ?? [])
    setStudentLoading(false)
  }

  async function fetchFees() {
    setFeeLoading(true)
    const p = new URLSearchParams({ month: fMonth, year: fYear })
    if (fClassId) p.set("classId", fClassId)
    const res = await fetch("/api/reports/fees?" + p)
    const data = await res.json()
    setFeeRows(data)
    setFeeLoading(false)
  }

  async function fetchExam() {
    if (!examId) return
    setExamLoading(true)
    const res = await fetch("/api/reports/exams?examId=" + examId)
    const data = await res.json()
    setExamResult(data)
    setExamLoading(false)
  }

  async function fetchSms() {
    setSmsLoading(true)
    const p = new URLSearchParams()
    if (smsFrom) p.set("from", smsFrom)
    if (smsTo) p.set("to", smsTo)
    const res = await fetch("/api/reports/sms?" + p)
    const data = await res.json()
    setSmsResult(data)
    setSmsLoading(false)
  }

  function exportStudentsCsv() {
    if (!studentRows) return
    const headers = ["Name", "Roll", "Class", "Batch", "Phone", "Status", "Admission Date"]
    const rows = studentRows.map((s: any) => [
      s.name, s.rollNumber ?? "", s.class?.name ?? "", s.batch?.name ?? "",
      s.phone ?? "", s.isActive ? "Active" : "Inactive",
      s.admissionDate ? new Date(s.admissionDate).toLocaleDateString("en-GB") : "",
    ])
    downloadCsv([headers, ...rows], "students_report.csv")
  }

  function exportFeesCsv() {
    if (!feeRows?.rows) return
    const headers = ["Class", "Assigned", "Collected", "Due", "Collection %"]
    const rows = feeRows.rows.map((r: any) => [
      r.className, r.assigned, r.collected, r.due, r.pct + "%",
    ])
    downloadCsv([headers, ...rows, ["TOTAL", feeRows.totals.assigned, feeRows.totals.collected, feeRows.totals.due, feeRows.totals.pct + "%"]],
      "fee_collection_report.csv")
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Tab bar */}
      <div className="flex border-b border-gray-200">
        {TABS.map(tab => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 transition-colors
                ${active
                  ? "border-[#1A2E6B] text-[#1A2E6B]"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300"}`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className="p-6">
        {/* Students tab */}
        {activeTab === "students" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              <Select label="Class" value={sClassId} onChange={e => setSClassId(e.target.value)}
                options={[{ value: "", label: "All Classes" }, ...classes.map(c => ({ value: c.id, label: c.name }))]} />
              <Select label="Batch" value={sBatchId} onChange={e => setSBatchId(e.target.value)}
                options={[{ value: "", label: "All Batches" }, ...batches.map(b => ({ value: b.id, label: b.name }))]} />
              <Select label="Status" value={sStatus} onChange={e => setSStatus(e.target.value)}
                options={[{ value: "", label: "All" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Admitted From</label>
                <input type="date" value={sFrom} onChange={e => setSFrom(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30 focus:border-[#1A2E6B]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Admitted To</label>
                <input type="date" value={sTo} onChange={e => setSTo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30 focus:border-[#1A2E6B]" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={fetchStudents} loading={studentLoading}>Generate Report</Button>
              {studentRows && (
                <Button variant="outline" onClick={exportStudentsCsv}>
                  <Download className="w-4 h-4" /> Export CSV
                </Button>
              )}
            </div>

            {studentRows !== null && (
              studentRows.length === 0 ? (
                <p className="text-sm text-gray-500 py-4">No students match the selected filters.</p>
              ) : (
                <>
                  <p className="text-sm text-gray-500">{studentRows.length} student{studentRows.length !== 1 ? "s" : ""} found</p>
                  <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          <th className="text-left px-4 py-3">Name</th>
                          <th className="text-left px-4 py-3">Roll</th>
                          <th className="text-left px-4 py-3">Class</th>
                          <th className="text-left px-4 py-3">Batch</th>
                          <th className="text-left px-4 py-3">Phone</th>
                          <th className="text-left px-4 py-3">Status</th>
                          <th className="text-left px-4 py-3">Admitted</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {studentRows.map((s: any) => (
                          <tr key={s.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2.5 font-medium text-gray-900">{s.name}</td>
                            <td className="px-4 py-2.5 text-gray-500">{s.rollNumber ?? "-"}</td>
                            <td className="px-4 py-2.5 text-gray-500">{s.class?.name ?? "-"}</td>
                            <td className="px-4 py-2.5 text-gray-500">{s.batch?.name ?? "-"}</td>
                            <td className="px-4 py-2.5 text-gray-500">{s.phone ?? "-"}</td>
                            <td className="px-4 py-2.5">
                              <span className={`inline-flex text-xs font-medium px-2 py-0.5 rounded-full ${s.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                                {s.isActive ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-gray-400 text-xs">
                              {s.admissionDate ? new Date(s.admissionDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )
            )}
          </div>
        )}

        {/* Fee Collection tab */}
        {activeTab === "fees" && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3 max-w-lg">
              <Select label="Month" value={fMonth} onChange={e => setFMonth(e.target.value)}
                options={MONTHS.map((m, i) => ({ value: i + 1, label: m }))} />
              <Select label="Year" value={fYear} onChange={e => setFYear(e.target.value)}
                options={[2024, 2025, 2026, 2027].map(y => ({ value: y, label: String(y) }))} />
              <Select label="Class" value={fClassId} onChange={e => setFClassId(e.target.value)}
                options={[{ value: "", label: "All" }, ...classes.map(c => ({ value: c.id, label: c.name }))]} />
            </div>
            <div className="flex gap-2">
              <Button onClick={fetchFees} loading={feeLoading}>Generate Report</Button>
              {feeRows?.rows && (
                <Button variant="outline" onClick={exportFeesCsv}>
                  <Download className="w-4 h-4" /> Export CSV
                </Button>
              )}
            </div>

            {feeRows && (
              feeRows.rows?.length === 0 ? (
                <p className="text-sm text-gray-500 py-4">No fee data for this period.</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        <th className="text-left px-4 py-3">Class</th>
                        <th className="text-right px-4 py-3">Assigned</th>
                        <th className="text-right px-4 py-3">Collected</th>
                        <th className="text-right px-4 py-3">Due</th>
                        <th className="text-right px-4 py-3">Collection %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {feeRows.rows.map((r: any) => (
                        <tr key={r.className} className="hover:bg-gray-50">
                          <td className="px-4 py-2.5 font-medium text-gray-900">{r.className}</td>
                          <td className="px-4 py-2.5 text-right text-gray-700">৳{r.assigned.toLocaleString()}</td>
                          <td className="px-4 py-2.5 text-right text-green-600">৳{r.collected.toLocaleString()}</td>
                          <td className="px-4 py-2.5 text-right text-red-500">৳{r.due.toLocaleString()}</td>
                          <td className="px-4 py-2.5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-20 bg-gray-200 rounded-full h-1.5">
                                <div className="bg-[#1A2E6B] h-1.5 rounded-full" style={{ width: `${Math.min(r.pct, 100)}%` }} />
                              </div>
                              <span className="text-gray-700 text-xs w-8 text-right">{r.pct}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    {feeRows.totals && (
                      <tfoot>
                        <tr className="bg-[#1A2E6B]/5 border-t-2 border-[#1A2E6B]/20 font-semibold text-gray-900">
                          <td className="px-4 py-3">Total</td>
                          <td className="px-4 py-3 text-right">৳{feeRows.totals.assigned.toLocaleString()}</td>
                          <td className="px-4 py-3 text-right text-green-600">৳{feeRows.totals.collected.toLocaleString()}</td>
                          <td className="px-4 py-3 text-right text-red-500">৳{feeRows.totals.due.toLocaleString()}</td>
                          <td className="px-4 py-3 text-right text-gray-700">{feeRows.totals.pct}%</td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              )
            )}
          </div>
        )}

        {/* Exam Results tab */}
        {activeTab === "exams" && (
          <div className="space-y-5">
            {exams.length === 0 ? (
              <p className="text-sm text-gray-500">No published exams yet.</p>
            ) : (
              <>
                <div className="flex gap-3 items-end max-w-sm">
                  <div className="flex-1">
                    <Select label="Select Exam" value={examId} onChange={e => setExamId(e.target.value)}
                      options={exams.map(e => ({ value: e.id, label: e.title }))} />
                  </div>
                  <Button onClick={fetchExam} loading={examLoading}>Load Results</Button>
                </div>

                {examResult && (
                  <div className="space-y-5">
                    {/* Summary cards */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      {[
                        { label: "Total", value: examResult.total, color: "text-[#1A2E6B]" },
                        { label: "Absent", value: examResult.absent, color: "text-gray-500" },
                        { label: "Passed", value: examResult.passed, color: "text-green-600" },
                        { label: "Failed", value: examResult.failed, color: "text-red-500" },
                        { label: "Pass Rate", value: examResult.passRate + "%", color: "text-[#C8922A]" },
                      ].map(c => (
                        <div key={c.label} className="border border-gray-200 rounded-lg p-3 text-center">
                          <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{c.label}</div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-6 items-start">
                      {/* Grade distribution */}
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">Grade Distribution</div>
                        <table className="text-sm border border-gray-200 rounded-lg overflow-hidden">
                          <thead>
                            <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                              <th className="px-4 py-2 text-left">Grade</th>
                              <th className="px-4 py-2 text-right">Students</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {Object.entries(examResult.gradeDist ?? {}).map(([grade, count]: any) => (
                              <tr key={grade} className="hover:bg-gray-50">
                                <td className="px-4 py-2 font-medium text-gray-900">{grade}</td>
                                <td className="px-4 py-2 text-right text-gray-700">{count}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">Average Marks</div>
                        <div className="text-3xl font-bold text-[#1A2E6B]">{examResult.avgMarks}</div>
                        <div className="text-xs text-gray-400">out of 100</div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* SMS Delivery tab */}
        {activeTab === "sms" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 max-w-sm">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                <input type="date" value={smsFrom} onChange={e => setSmsFrom(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30 focus:border-[#1A2E6B]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                <input type="date" value={smsTo} onChange={e => setSmsTo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30 focus:border-[#1A2E6B]" />
              </div>
            </div>
            <Button onClick={fetchSms} loading={smsLoading}>Generate Report</Button>

            {smsResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: "Queued", value: smsResult.totals?.QUEUED ?? 0, color: "text-yellow-600 bg-yellow-50" },
                    { label: "Sent", value: smsResult.totals?.SENT ?? 0, color: "text-blue-600 bg-blue-50" },
                    { label: "Delivered", value: smsResult.totals?.DELIVERED ?? 0, color: "text-green-600 bg-green-50" },
                    { label: "Failed", value: smsResult.totals?.FAILED ?? 0, color: "text-red-600 bg-red-50" },
                  ].map(c => (
                    <div key={c.label} className={`rounded-lg p-4 ${c.color.split(" ")[1]}`}>
                      <div className={`text-2xl font-bold ${c.color.split(" ")[0]}`}>{c.value}</div>
                      <div className="text-xs font-medium mt-0.5 opacity-70">{c.label}</div>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-500">Total messages: {smsResult.total}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
