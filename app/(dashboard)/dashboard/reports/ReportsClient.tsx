"use client"
import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { Select } from "@/components/ui/Input"
import { Users, BookOpen, MessageSquare, Download } from "lucide-react"

const TABS = [
  { id: "students", label: "Students", icon: Users },
  { id: "exams", label: "Exam Results", icon: BookOpen },
  { id: "sms", label: "SMS Delivery", icon: MessageSquare },
] as const

type TabId = (typeof TABS)[number]["id"]

interface ClassItem { id: number; name: string }
interface BatchItem { id: number; name: string }
interface ExamItem { id: number; title: string; status: string; createdAt: string | Date }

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
  const [studentError, setStudentError] = useState("")

  // ── Exams tab state ──
  const [examId, setExamId] = useState(exams[0]?.id ? String(exams[0].id) : "")
  const [examResult, setExamResult] = useState<any | null>(null)
  const [examLoading, setExamLoading] = useState(false)
  const [examError, setExamError] = useState("")

  // ── SMS tab state ──
  const [smsFrom, setSmsFrom] = useState("")
  const [smsTo, setSmsTo] = useState("")
  const [smsResult, setSmsResult] = useState<any | null>(null)
  const [smsLoading, setSmsLoading] = useState(false)
  const [smsError, setSmsError] = useState("")

  async function fetchStudents() {
    setStudentLoading(true)
    setStudentError("")
    const p = new URLSearchParams()
    if (sClassId) p.set("classId", sClassId)
    if (sBatchId) p.set("batchId", sBatchId)
    if (sStatus) p.set("status", sStatus)
    if (sFrom) p.set("from", sFrom)
    if (sTo) p.set("to", sTo)
    const res = await fetch("/api/reports/students?" + p)
    const data = await res.json()
    if (!res.ok) {
      setStudentError(data.error ?? "Could not generate the student report.")
      setStudentRows(null)
    } else {
      setStudentRows(data.students ?? [])
    }
    setStudentLoading(false)
  }

  async function fetchExam() {
    if (!examId) return
    setExamLoading(true)
    setExamError("")
    const res = await fetch("/api/reports/exams?examId=" + examId)
    const data = await res.json()
    if (!res.ok) {
      setExamError(data.error ?? "Could not load the exam report.")
      setExamResult(null)
    } else {
      setExamResult(data)
    }
    setExamLoading(false)
  }

  async function fetchSms() {
    setSmsLoading(true)
    setSmsError("")
    const p = new URLSearchParams()
    if (smsFrom) p.set("from", smsFrom)
    if (smsTo) p.set("to", smsTo)
    const res = await fetch("/api/reports/sms?" + p)
    const data = await res.json()
    if (!res.ok) {
      setSmsError(data.error ?? "Could not generate the SMS report.")
      setSmsResult(null)
    } else {
      setSmsResult(data)
    }
    setSmsLoading(false)
  }

  function exportStudentsCsv() {
    if (!studentRows) return
    const headers = ["Name", "Roll", "Class", "Batch", "Phone", "Status", "Admission Date"]
    const rows = studentRows.map((s: any) => [
      s.name, s.roll ?? "", s.class?.name ?? "", s.batch?.name ?? "",
      s.phone ?? "", s.isActive ? "Active" : "Inactive",
      s.admissionDate ? new Date(s.admissionDate).toLocaleDateString("en-GB") : "",
    ])
    downloadCsv([headers, ...rows], "students_report.csv")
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

            {studentError && <p className="text-sm text-red-600">{studentError}</p>}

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
                            <td className="px-4 py-2.5 text-gray-500">{s.roll ?? "-"}</td>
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

                {examError && <p className="text-sm text-red-600">{examError}</p>}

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
                        <div className="text-xs text-gray-400">out of {examResult.totalMarks}</div>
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

            {smsError && <p className="text-sm text-red-600">{smsError}</p>}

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
