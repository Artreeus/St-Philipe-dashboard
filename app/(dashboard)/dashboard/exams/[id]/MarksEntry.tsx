"use client"
import { useState, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/Button"
import { gradeLabel, gradeColor, calculateGrade, isPassed } from "@/lib/grading"
import { Save, CheckCircle } from "lucide-react"

interface MarkRow {
  id: number
  studentId: string
  obtainedMarks: number | null
  isAbsent: boolean
  isRetake: boolean
  remarks: string | null
  student: { id: string; studentId: string; name: string; photoUrl: string | null; roll: string | null }
}

interface Props {
  examId: number
  totalMarks: number
  passMarks: number
  marks: MarkRow[]
}

export function MarksEntry({ examId, totalMarks, passMarks, marks: initialMarks }: Props) {
  const router = useRouter()
  const [rows, setRows] = useState(initialMarks)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [saved, setSaved] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const updateRow = useCallback((studentId: string, patch: Partial<MarkRow>) => {
    setRows(prev => prev.map(r => r.studentId === studentId ? { ...r, ...patch } : r))
    setSaved(false)
  }, [])

  async function saveAll(silent = false) {
    if (!silent) setSaving(true)
    await fetch(`/api/exams/${examId}/marks`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rows.map(r => ({
        studentId: r.studentId,
        obtainedMarks: r.isAbsent ? null : r.obtainedMarks,
        isAbsent: r.isAbsent,
        isRetake: r.isRetake,
        remarks: r.remarks,
      }))),
    })
    if (!silent) { setSaving(false); setSaved(true) }
  }

  function scheduleAutoSave() {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => saveAll(true), 1500)
  }

  async function publish() {
    if (!confirm("Save and publish this exam? Grades and ranks will be locked.")) return
    await saveAll(true)
    setPublishing(true)
    await fetch(`/api/exams/${examId}/publish`, { method: "POST" })
    setPublishing(false)
    router.push(`/dashboard/exams/${examId}/result`)
    router.refresh()
  }

  const entered = rows.filter(r => !r.isAbsent && r.obtainedMarks !== null).length
  const absent = rows.filter(r => r.isAbsent).length
  const remaining = rows.length - entered - absent

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3">
        <div className="flex gap-6 text-sm">
          <span><span className="font-semibold text-[#1A2E6B]">{rows.length}</span> <span className="text-gray-400">total</span></span>
          <span><span className="font-semibold text-green-600">{entered}</span> <span className="text-gray-400">entered</span></span>
          <span><span className="font-semibold text-red-500">{absent}</span> <span className="text-gray-400">absent</span></span>
          <span><span className="font-semibold text-yellow-500">{remaining}</span> <span className="text-gray-400">remaining</span></span>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => saveAll()} loading={saving}>
            <Save className="w-3.5 h-3.5" /> {saved ? "Saved" : "Save All"}
          </Button>
          <Button size="sm" onClick={publish} loading={publishing}>
            <CheckCircle className="w-3.5 h-3.5" /> Publish
          </Button>
        </div>
      </div>

      {/* Marks table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3">Student</th>
                <th className="text-left px-4 py-3">Roll</th>
                <th className="text-center px-4 py-3 w-32">Marks <span className="text-gray-300 font-normal">/ {totalMarks}</span></th>
                <th className="text-center px-4 py-3 w-20">Absent</th>
                <th className="text-center px-4 py-3 w-20">Retake</th>
                <th className="text-center px-4 py-3 w-24">Grade</th>
                <th className="text-left px-4 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row, i) => {
                const grade = !row.isAbsent && row.obtainedMarks !== null
                  ? calculateGrade(row.obtainedMarks, totalMarks)
                  : null
                const passed = !row.isAbsent && row.obtainedMarks !== null
                  ? isPassed(row.obtainedMarks, passMarks)
                  : null

                return (
                  <tr key={row.studentId} className={`hover:bg-gray-50 transition-colors ${row.isAbsent ? "opacity-50" : ""}`}>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        {row.student.photoUrl ? (
                          <Image src={row.student.photoUrl} alt={row.student.name} width={28} height={28} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#1A2E6B]/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#1A2E6B] text-xs font-bold">{row.student.name.charAt(0)}</span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900 leading-tight">{row.student.name}</p>
                          <p className="text-xs text-gray-400">{row.student.studentId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-gray-500">{row.student.roll || "—"}</td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min={0}
                        max={totalMarks}
                        step={0.5}
                        disabled={row.isAbsent}
                        value={row.obtainedMarks ?? ""}
                        onChange={e => {
                          updateRow(row.studentId, { obtainedMarks: e.target.value === "" ? null : Number(e.target.value) })
                          scheduleAutoSave()
                        }}
                        onKeyDown={e => {
                          if (e.key === "Enter" || e.key === "Tab") {
                            const next = document.querySelectorAll<HTMLInputElement>(".marks-input")
                            const idx = Array.from(next).findIndex(el => el === e.currentTarget)
                            if (idx >= 0 && idx + 1 < next.length) { e.preventDefault(); next[idx + 1].focus() }
                          }
                        }}
                        className="marks-input w-full px-2 py-1 text-center text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8] disabled:bg-gray-100 disabled:cursor-not-allowed"
                      />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={row.isAbsent}
                        onChange={e => { updateRow(row.studentId, { isAbsent: e.target.checked, obtainedMarks: e.target.checked ? null : row.obtainedMarks }); scheduleAutoSave() }}
                        className="w-4 h-4 rounded text-[#1A2E6B] cursor-pointer" />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={row.isRetake}
                        onChange={e => { updateRow(row.studentId, { isRetake: e.target.checked }); scheduleAutoSave() }}
                        className="w-4 h-4 rounded text-[#C8922A] cursor-pointer" />
                    </td>
                    <td className="px-4 py-2 text-center">
                      {grade ? (
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${gradeColor(grade)}`}>
                          {gradeLabel(grade)}
                        </span>
                      ) : row.isAbsent ? (
                        <span className="text-xs text-gray-400">Absent</span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={row.remarks ?? ""}
                        onChange={e => { updateRow(row.studentId, { remarks: e.target.value || null }); scheduleAutoSave() }}
                        placeholder="Optional…"
                        className="w-full px-2 py-1 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8] text-gray-600"
                      />
                    </td>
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
