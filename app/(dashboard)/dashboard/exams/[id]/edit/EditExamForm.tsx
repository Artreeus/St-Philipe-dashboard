"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input, Select } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"

const EXAM_TYPES = [
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "MODEL_TEST", label: "Model Test" },
  { value: "SUBJECT_TEST", label: "Subject Test" },
  { value: "FINAL", label: "Final" },
]

interface Props {
  exam: { id: number; title: string; type: string; examDate: string | Date; totalMarks: number; passMarks: number }
}

export function EditExamForm({ exam }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [title, setTitle] = useState(exam.title)
  const [type, setType] = useState(exam.type)
  const [examDate, setExamDate] = useState(new Date(exam.examDate).toISOString().split("T")[0])
  const [totalMarks, setTotalMarks] = useState(String(exam.totalMarks))
  const [passMarks, setPassMarks] = useState(String(exam.passMarks))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError("")
    const res = await fetch(`/api/exams/${exam.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, type, examDate, totalMarks: Number(totalMarks), passMarks: Number(passMarks) }),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) { setError(data.error ?? "Failed to update"); return }
    router.push(`/dashboard/exams/${exam.id}`)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <Input label="Exam Title" value={title} onChange={e => setTitle(e.target.value)} required />
        <div className="grid grid-cols-2 gap-4">
          <Select label="Type" value={type} onChange={e => setType(e.target.value)} options={EXAM_TYPES} />
          <Input label="Exam Date" type="date" value={examDate} onChange={e => setExamDate(e.target.value)} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Total Marks" type="number" value={totalMarks} onChange={e => setTotalMarks(e.target.value)} min={1} />
          <Input label="Pass Marks" type="number" value={passMarks} onChange={e => setPassMarks(e.target.value)} min={1} />
        </div>
      </div>
      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" loading={loading}>Save Changes</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
