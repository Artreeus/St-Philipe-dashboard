"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Input, Select, Textarea } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { PhotoUpload } from "./PhotoUpload"

interface Class { id: number; name: string }
interface Batch { id: number; name: string; classId: number }

interface GuardianInput {
  id?: string
  name: string | null
  phone: string | null
  whatsapp: string | null
  profession: string | null
  email: string | null
}

interface StudentFormData {
  id?: string
  name?: string
  phone?: string
  photoUrl?: string | null
  classId?: number
  batchId?: number | null
  roll?: string
  admissionDate?: string
  notes?: string
  religion?: string
  father?: GuardianInput | null
  mother?: GuardianInput | null
}

interface Props {
  classes: Class[]
  initialData?: StudentFormData
  mode: "create" | "edit"
}

const EMPTY_GUARDIAN: GuardianInput = { name: "", phone: "", whatsapp: "", profession: "", email: "" }

function phoneOnly(val: string) {
  return val.replace(/\D/g, "").slice(0, 11)
}

// Defined outside StudentForm so React never remounts it on re-render
function GuardianSection({
  label,
  enabled,
  onToggle,
  data,
  onChange,
}: {
  label: string
  enabled: boolean
  onToggle: () => void
  data: GuardianInput
  onChange: (patch: Partial<GuardianInput>) => void
}) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold transition ${
          enabled ? "bg-[#1A2E6B] text-white" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
        }`}
      >
        <span>{label}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full ${enabled ? "bg-white/20" : "bg-gray-200"}`}>
          {enabled ? "Active" : "Add"}
        </span>
      </button>

      {enabled && (
        <div className="p-4 space-y-3 bg-white">
          <div className="grid grid-cols-1 gap-3">
            <Input
              label="Name *"
              value={data.name ?? ""}
              onChange={e => onChange({ name: e.target.value })}
              placeholder="Full name"
            />
            <Input
              label="Phone *"
              value={data.phone ?? ""}
              onChange={e => onChange({ phone: phoneOnly(e.target.value) })}
              type="tel"
              placeholder="01XXXXXXXXX"
              maxLength={11}
            />
            <Input
              label="WhatsApp"
              value={data.whatsapp ?? ""}
              onChange={e => onChange({ whatsapp: phoneOnly(e.target.value) })}
              type="tel"
              placeholder="01XXXXXXXXX"
              maxLength={11}
            />
            <Input
              label="Profession *"
              value={data.profession ?? ""}
              onChange={e => onChange({ profession: e.target.value })}
              placeholder="e.g. Teacher, Businessman"
            />
            <Input
              label="Email"
              value={data.email ?? ""}
              onChange={e => onChange({ email: e.target.value })}
              type="email"
              placeholder="optional@email.com"
            />
          </div>
        </div>
      )}
    </div>
  )
}

export function StudentForm({ classes, initialData, mode }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [successMsg, setSuccessMsg] = useState<{ name: string; studentId: string; id: string } | null>(null)

  const [name, setName] = useState(initialData?.name ?? "")
  const [phone, setPhone] = useState(initialData?.phone ?? "")
  const [photoUrl, setPhotoUrl] = useState<string | null>(initialData?.photoUrl ?? null)
  const [classId, setClassId] = useState<number>(initialData?.classId ?? 0)
  const [batchId, setBatchId] = useState<number | null>(initialData?.batchId ?? null)
  const [roll, setRoll] = useState(initialData?.roll ?? "")
  const [religion, setReligion] = useState(initialData?.religion ?? "")
  const [admissionDate, setAdmissionDate] = useState(
    initialData?.admissionDate
      ? new Date(initialData.admissionDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  )
  const [notes, setNotes] = useState(initialData?.notes ?? "")

  const [batches, setBatches] = useState<Batch[]>([])
  useEffect(() => {
    if (!classId) { setBatches([]); return }
    fetch(`/api/classes/${classId}/batches`).then(r => r.json()).then(setBatches)
  }, [classId])

  const [fatherEnabled, setFatherEnabled] = useState(!!initialData?.father)
  const [father, setFather] = useState<GuardianInput>(
    initialData?.father ? { ...initialData.father } : { ...EMPTY_GUARDIAN }
  )

  const [motherEnabled, setMotherEnabled] = useState(!!initialData?.mother)
  const [mother, setMother] = useState<GuardianInput>(
    initialData?.mother ? { ...initialData.mother } : { ...EMPTY_GUARDIAN }
  )

  function resetForNextStudent() {
    setName("")
    setPhone("")
    setPhotoUrl(null)
    setRoll("")
    setReligion("")
    setNotes("")
    setFatherEnabled(false)
    setFather({ ...EMPTY_GUARDIAN })
    setMotherEnabled(false)
    setMother({ ...EMPTY_GUARDIAN })
    setError("")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  async function saveStudent(addAnother: boolean) {
    if (!name.trim()) { setError("Name is required"); return }
    if (!classId) { setError("Class is required"); return }

    const fatherPayload = fatherEnabled && father.name?.trim() && father.phone?.trim() ? {
      name: father.name.trim(),
      phone: father.phone.trim(),
      whatsapp: father.whatsapp?.trim() || null,
      profession: father.profession?.trim() || "",
      email: father.email?.trim() || null,
    } : null

    const motherPayload = motherEnabled && mother.name?.trim() && mother.phone?.trim() ? {
      name: mother.name.trim(),
      phone: mother.phone.trim(),
      whatsapp: mother.whatsapp?.trim() || null,
      profession: mother.profession?.trim() || "",
      email: mother.email?.trim() || null,
    } : null

    setLoading(true); setError(""); setSuccessMsg(null)

    const payload: any = {
      name: name.trim(),
      phone: phone || null,
      photoUrl,
      classId,
      batchId: batchId || null,
      roll: roll || null,
      admissionDate,
      notes: notes || null,
      religion: religion || null,
      father: fatherPayload,
      mother: motherPayload,
    }

    const url = mode === "create" ? "/api/students" : `/api/students/${initialData?.id}`
    const method = mode === "create" ? "POST" : "PUT"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Failed to save student")
      return
    }

    if (addAnother && mode === "create") {
      setSuccessMsg({ name: data.name, studentId: data.studentId, id: data.id })
      resetForNextStudent()
      router.refresh()
      return
    }

    router.push(`/dashboard/students/${data.id}`)
    router.refresh()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await saveStudent(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {successMsg && (
        <div className="flex items-center justify-between gap-3 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <span>
            Added <strong>{successMsg.name}</strong> (<span className="font-mono">{successMsg.studentId}</span>). Ready for the next student.
          </span>
          <button
            type="button"
            onClick={() => router.push(`/dashboard/students/${successMsg.id}`)}
            className="text-xs font-semibold text-emerald-900 underline whitespace-nowrap"
          >
            View profile
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Left: Photo + Student Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <PhotoUpload value={photoUrl} onChange={setPhotoUrl} />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#1A2E6B] border-b pb-2">Student Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} required placeholder="Student's full name" />
              <Input
                label="Phone"
                value={phone}
                onChange={e => setPhone(phoneOnly(e.target.value))}
                placeholder="01XXXXXXXXX"
                type="tel"
                maxLength={11}
              />
              <Select
                label="Class"
                required
                value={classId || ""}
                onChange={e => { setClassId(Number(e.target.value)); setBatchId(null) }}
                options={classes.map(c => ({ value: c.id, label: c.name }))}
                placeholder="Select class"
              />
              <Select
                label="Batch"
                value={batchId ?? ""}
                onChange={e => setBatchId(e.target.value ? Number(e.target.value) : null)}
                options={batches.map(b => ({ value: b.id, label: b.name }))}
                placeholder="Select batch"
                disabled={!classId}
              />
              <Input label="Roll Number" value={roll} onChange={e => setRoll(e.target.value)} placeholder="Optional" />
              <Input label="Admission Date" type="date" value={admissionDate} onChange={e => setAdmissionDate(e.target.value)} />
              <Select
                label="Religion"
                value={religion}
                onChange={e => setReligion(e.target.value)}
                options={[
                  { value: "Islam", label: "Islam" },
                  { value: "Hindu", label: "Hindu" },
                  { value: "Christian", label: "Christian" },
                  { value: "Buddhist", label: "Buddhist" },
                ]}
                placeholder="Select religion"
              />
            </div>
            <Textarea label="Notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes…" />
          </div>
        </div>

        {/* Right: Guardians */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#1A2E6B] border-b pb-2">Guardian Information</h3>
          <p className="text-xs text-gray-400">Optional. Add Father and/or Mother details.</p>

          <GuardianSection
            label="Father"
            enabled={fatherEnabled}
            onToggle={() => setFatherEnabled(v => !v)}
            data={father}
            onChange={patch => setFather(f => ({ ...f, ...patch }))}
          />

          <GuardianSection
            label="Mother"
            enabled={motherEnabled}
            onToggle={() => setMotherEnabled(v => !v)}
            data={mother}
            onChange={patch => setMother(m => ({ ...m, ...patch }))}
          />
        </div>

      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={loading}>
          {mode === "create" ? "Add Student" : "Save Changes"}
        </Button>
        {mode === "create" && (
          <Button type="button" variant="outline" loading={loading} onClick={() => saveStudent(true)}>
            Save &amp; Add New
          </Button>
        )}
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
