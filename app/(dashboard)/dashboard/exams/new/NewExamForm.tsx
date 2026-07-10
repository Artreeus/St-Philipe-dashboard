"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input, Select } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { AlertCircle } from "lucide-react"

interface Batch { id: number; name: string }
interface Class { id: number; name: string; batches: Batch[] }

const EXAM_TYPES = [
  { value: "WEEKLY",       label: "Weekly"       },
  { value: "MONTHLY",      label: "Monthly"      },
  { value: "MODEL_TEST",   label: "Model Test"   },
  { value: "SUBJECT_TEST", label: "Subject Test" },
  { value: "FINAL",        label: "Final"        },
]

export function NewExamForm({ classes }: { classes: Class[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [title, setTitle]         = useState("")
  const [type, setType]           = useState("MONTHLY")
  const [classId, setClassId]     = useState<number>(0)
  const [batchId, setBatchId]     = useState<number | null>(null)
  const [examDate, setExamDate]   = useState(new Date().toISOString().split("T")[0])
  const [totalMarks, setTotalMarks] = useState("100")

  const selectedClass = classes.find(c => c.id === classId)
  const [pending, setPending] = useState<"draft" | "marks" | null>(null)

  async function submit(goToMarks: boolean) {
    if (!title.trim()) { setError("Exam title is required"); return }
    if (!classId)      { setError("Please select a class"); return }

    setLoading(true); setError(""); setPending(goToMarks ? "marks" : "draft")

    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, type, classId, batchId, examDate, totalMarks: Number(totalMarks) }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok || !data) {
        setError(data?.error ?? "Failed to create exam. Please try again.")
        return
      }

      router.push(goToMarks ? `/dashboard/exams/${data.id}` : "/dashboard/exams")
      router.refresh()
    } catch {
      setError("Network error. Please check your connection and try again.")
    } finally {
      setLoading(false)
      setPending(null)
    }
  }

  return (
    <form onSubmit={e => { e.preventDefault(); submit(true) }} className="max-w-xl space-y-5">
      {/* Card */}
      <div className="bg-white rounded-2xl border border-[#E2EAF4] shadow-[0_1px_4px_rgba(26,46,107,0.06)] overflow-hidden">
        {/* Card header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[#E2EAF4] bg-[#F7F9FD]">
          <div className="w-[3px] h-4 rounded-full bg-[#C8922A]" />
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Exam Details</p>
        </div>

        {/* Fields */}
        <div className="px-6 py-5 space-y-4">
          <Input
            label="Exam Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            placeholder="e.g. Class 7 Monthly Exam – June 2026"
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Type"
              value={type}
              onChange={e => setType(e.target.value)}
              options={EXAM_TYPES}
            />
            <Input
              label="Exam Date"
              type="date"
              value={examDate}
              onChange={e => setExamDate(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Class"
              required
              value={classId || ""}
              onChange={e => { setClassId(Number(e.target.value)); setBatchId(null) }}
              options={classes.map(c => ({ value: c.id, label: c.name }))}
              placeholder="Select class…"
            />
            <Select
              label="Batch (optional)"
              value={batchId ?? ""}
              onChange={e => setBatchId(e.target.value ? Number(e.target.value) : null)}
              options={selectedClass?.batches.map(b => ({ value: b.id, label: b.name })) ?? []}
              placeholder="Entire class"
              disabled={!classId}
            />
          </div>

          <Input
            label="Total Marks"
            type="number"
            value={totalMarks}
            onChange={e => setTotalMarks(e.target.value)}
            min={1}
          />
        </div>

        {/* Card footer hint */}
        <div className="px-6 py-3 bg-[#F7F9FD] border-t border-[#E2EAF4]">
          <p className="text-xs text-gray-400">
            Mark entry rows are auto-created for all active students in the selected class{batchId ? "/batch" : ""}.
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2.5 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={pending === "marks"} disabled={loading}>
          Save &amp; Enter Marks
        </Button>
        <Button
          type="button"
          variant="secondary"
          loading={pending === "draft"}
          disabled={loading}
          onClick={() => submit(false)}
        >
          Save as Draft
        </Button>
        <Button type="button" variant="outline" disabled={loading} onClick={() => router.back()}>
          Cancel
        </Button>
      </div>

      <p className="text-xs text-gray-400">
        Both options create the exam as a <span className="font-medium text-gray-500">Draft</span>.
        "Save &amp; Enter Marks" opens the marks sheet immediately.
      </p>
    </form>
  )
}
