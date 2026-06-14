"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Input, Select, Textarea } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { PhotoUpload } from "./PhotoUpload"
import { Search, UserPlus, X } from "lucide-react"

interface Class { id: number; name: string }
interface Batch { id: number; name: string; classId: number }
interface Guardian { id: string; name: string; phone: string; relation: string; profession: string | null; altPhone: string | null; address: string | null }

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
  guardian?: Guardian | null
}

interface Props {
  classes: Class[]
  initialData?: StudentFormData
  mode: "create" | "edit"
}

export function StudentForm({ classes, initialData, mode }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [name, setName] = useState(initialData?.name ?? "")
  const [phone, setPhone] = useState(initialData?.phone ?? "")
  const [photoUrl, setPhotoUrl] = useState<string | null>(initialData?.photoUrl ?? null)
  const [classId, setClassId] = useState<number>(initialData?.classId ?? 0)
  const [batchId, setBatchId] = useState<number | null>(initialData?.batchId ?? null)
  const [roll, setRoll] = useState(initialData?.roll ?? "")
  const [admissionDate, setAdmissionDate] = useState(
    initialData?.admissionDate
      ? new Date(initialData.admissionDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  )
  const [notes, setNotes] = useState(initialData?.notes ?? "")

  // Batches for selected class
  const [batches, setBatches] = useState<Batch[]>([])

  useEffect(() => {
    if (!classId) { setBatches([]); return }
    fetch(`/api/classes/${classId}/batches`).then(r => r.json()).then(setBatches)
  }, [classId])

  // Guardian section
  const [guardianMode, setGuardianMode] = useState<"existing" | "new" | "none">(
    initialData?.guardian ? "existing" : "none"
  )
  const [selectedGuardian, setSelectedGuardian] = useState<Guardian | null>(initialData?.guardian ?? null)
  const [guardianSearch, setGuardianSearch] = useState("")
  const [guardianResults, setGuardianResults] = useState<Guardian[]>([])
  const [searching, setSearching] = useState(false)
  const [newGuardian, setNewGuardian] = useState({
    name: "", phone: "", relation: "Father", profession: "", altPhone: "", address: "",
  })

  async function searchGuardian() {
    if (!guardianSearch.trim()) return
    setSearching(true)
    const res = await fetch(`/api/guardians?search=${encodeURIComponent(guardianSearch)}`)
    setGuardianResults(await res.json())
    setSearching(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError("Name is required"); return }
    if (!classId) { setError("Class is required"); return }

    setLoading(true); setError("")

    const payload: any = {
      name: name.trim(),
      phone: phone || null,
      photoUrl,
      classId,
      batchId: batchId || null,
      roll: roll || null,
      admissionDate,
      notes: notes || null,
    }

    if (guardianMode === "existing" && selectedGuardian) {
      payload.guardianId = selectedGuardian.id
    } else if (guardianMode === "new" && newGuardian.name && newGuardian.phone) {
      payload.newGuardian = {
        name: newGuardian.name.trim(),
        phone: newGuardian.phone.trim(),
        relation: newGuardian.relation,
        profession: newGuardian.profession || null,
        altPhone: newGuardian.altPhone || null,
        address: newGuardian.address || null,
      }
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

    router.push(`/dashboard/students/${data.id}`)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {/* Photo */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <PhotoUpload value={photoUrl} onChange={setPhotoUrl} />
      </div>

      {/* Basic Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#1A2E6B] border-b pb-2">Student Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} required placeholder="Student's full name" />
          <Input label="Phone" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+880…" type="tel" />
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
            disabled={!classId || batches.length === 0}
          />
          <Input label="Roll Number" value={roll} onChange={e => setRoll(e.target.value)} placeholder="Optional" />
          <Input label="Admission Date" type="date" value={admissionDate} onChange={e => setAdmissionDate(e.target.value)} />
        </div>
        <Textarea label="Notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes…" />
      </div>

      {/* Guardian */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="text-sm font-semibold text-[#1A2E6B]">Guardian</h3>
          <div className="flex gap-2">
            {(["none", "existing", "new"] as const).map(m => (
              <button key={m} type="button" onClick={() => { setGuardianMode(m); setSelectedGuardian(null) }}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition ${guardianMode === m ? "bg-[#1A2E6B] text-white border-[#1A2E6B]" : "bg-white text-gray-500 border-gray-300 hover:border-[#1A2E6B]"}`}>
                {m === "none" ? "None" : m === "existing" ? "Search Existing" : "Create New"}
              </button>
            ))}
          </div>
        </div>

        {guardianMode === "existing" && (
          <div className="space-y-3">
            {selectedGuardian ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <div>
                  <p className="text-sm font-medium text-gray-900">{selectedGuardian.name} <span className="text-gray-400 font-normal">({selectedGuardian.relation})</span></p>
                  <p className="text-xs text-gray-500">{selectedGuardian.phone}</p>
                </div>
                <button type="button" onClick={() => setSelectedGuardian(null)} className="text-gray-400 hover:text-red-500"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Search by name or phone…"
                  value={guardianSearch}
                  onChange={e => setGuardianSearch(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && (e.preventDefault(), searchGuardian())}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]"
                />
                <Button type="button" variant="outline" size="sm" onClick={searchGuardian} loading={searching}>
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            )}
            {guardianResults.length > 0 && !selectedGuardian && (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                {guardianResults.map(g => (
                  <button key={g.id} type="button" onClick={() => { setSelectedGuardian(g); setGuardianResults([]) }}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-gray-50 border-b last:border-0 text-left">
                    <span className="text-sm font-medium">{g.name} <span className="text-gray-400 font-normal">({g.relation})</span></span>
                    <span className="text-xs text-gray-400">{g.phone}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {guardianMode === "new" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Guardian Name" value={newGuardian.name} onChange={e => setNewGuardian(g => ({...g, name: e.target.value}))} required placeholder="Full name" />
            <Input label="Phone" value={newGuardian.phone} onChange={e => setNewGuardian(g => ({...g, phone: e.target.value}))} required type="tel" />
            <Select
              label="Relation"
              value={newGuardian.relation}
              onChange={e => setNewGuardian(g => ({...g, relation: e.target.value}))}
              options={["Father","Mother","Guardian","Uncle","Aunt","Sibling"].map(r => ({ value: r, label: r }))}
            />
            <Input label="Profession" value={newGuardian.profession} onChange={e => setNewGuardian(g => ({...g, profession: e.target.value}))} placeholder="e.g. Teacher, Businessman" />
            <Input label="Alt. Phone" value={newGuardian.altPhone} onChange={e => setNewGuardian(g => ({...g, altPhone: e.target.value}))} />
            <div className="sm:col-span-2">
              <Input label="Address" value={newGuardian.address} onChange={e => setNewGuardian(g => ({...g, address: e.target.value}))} />
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" loading={loading}>
          {mode === "create" ? "Add Student" : "Save Changes"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
