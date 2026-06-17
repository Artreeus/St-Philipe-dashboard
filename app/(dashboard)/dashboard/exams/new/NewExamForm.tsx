"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input, Select } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"

interface Batch { id: number; name: string }
interface Class { id: number; name: string; batches: Batch[] }

const EXAM_TYPES = [
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "MODEL_TEST", label: "Model Test" },
  { value: "SUBJECT_TEST", label: "Subject Test" },
  { value: "FINAL", label: "Final" },
]

export function NewExamForm({ classes }: { classes: Class[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [title, setTitle] = useState("")
  const [type, setType] = useState("MONTHLY")
  const [classId, setClassId] = useState<number>(0)
  const [batchId, setBatchId] = useState<number | null>(null)
  const [examDate, setExamDate] = useState(new Date().toISOString().split("T")[0])
  const [totalMarks, setTotalMarks] = useState("100")

  const selectedClass = classes.find(c => c.id === classId)

  const [pending, setPending] = useState<"draft" | "marks" | null>(null)

  async function submit(goToMarks: boolean) {
    if (!title.trim()) { setError("Title is required"); return }
    if (!classId) { setError("Class is required"); return }

    setLoading(true); setError(""); setPending(goToMarks ? "marks" : "draft")

    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, type, classId, batchId, examDate, totalMarks: Number(totalMarks) }),
    })

    const data = await res.json()

    if (!res.ok) { setLoading(false); setPending(null); setError(data.error ?? "Failed to create exam"); return }

    // Exams are always created as DRAFT; the choice is only where to go next.
    router.push(goToMarks ? `/dashboard/exams/${data.id}` : "/dashboard/exams")
    router.refresh()
  }

  return (
    <form onSubmit={e => { e.preventDefault(); submit(true) }} className="max-w-xl space-y-6">
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#1A2E6B] border-b pb-2">Exam Details</h3>

        <Input label="Exam Title" value={title} onChange={e => setTitle(e.target.value)} required
          placeholder="e.g. Class 7 Monthly Exam – June 2026" />

        <div className="grid grid-cols-2 gap-4">
          <Select label="Type" value={type} onChange={e => setType(e.target.value)} options={EXAM_TYPES} />
          <Input label="Exam Date" type="date" value={examDate} onChange={e => setExamDate(e.target.value)} required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Class"
            required
            value={classId || ""}
            onChange={e => { setClassId(Number(e.target.value)); setBatchId(null) }}
            options={classes.map(c => ({ value: c.id, label: c.name }))}
            placeholder="Select class"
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

        <Input label="Total Marks" type="number" value={totalMarks} onChange={e => setTotalMarks(e.target.value)} min={1} />

        <p className="text-xs text-gray-400">
          Mark entry rows will be auto-created for all active students in the selected class{batchId ? "/batch" : ""}.
        </p>
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={pending === "marks"} disabled={loading}>Save &amp; Enter Marks</Button>
        <Button type="button" variant="secondary" loading={pending === "draft"} disabled={loading} onClick={() => submit(false)}>
          Save as Draft
        </Button>
        <Button type="button" variant="outline" disabled={loading} onClick={() => router.back()}>Cancel</Button>
      </div>
      <p className="text-xs text-gray-400 -mt-3">
        Both options create the exam as a <span className="font-medium">Draft</span>. “Save as Draft” returns to the exam list; “Save &amp; Enter Marks” opens the marks sheet.
      </p>
    </form>
  )
}
