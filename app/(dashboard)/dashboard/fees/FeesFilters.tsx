"use client"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { useCallback, useTransition } from "react"
import { SlidersHorizontal } from "lucide-react"

interface Props {
  classes: { id: number; name: string; batches: { id: number; name: string }[] }[]
  currentClassId?: number
  currentBatchId?: number
  currentYear: number
  yearOptions: number[]
}

export function FeesFilters({ classes, currentClassId, currentBatchId, currentYear, yearOptions }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const update = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value); else params.delete(key)
    params.delete("page")
    if (key === "classId") params.delete("batchId")
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }, [pathname, router, searchParams])

  const selectedClass = classes.find(c => c.id === currentClassId)

  const batchOptions = selectedClass
    ? selectedClass.batches.map(b => ({ id: b.id, label: b.name }))
    : classes.flatMap(c => c.batches.map(b => ({ id: b.id, label: `${c.name} – ${b.name}` })))

  const selectCls = [
    "pl-3 pr-9 py-2.5 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 font-medium",
    "appearance-none cursor-pointer transition-all",
    "focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8]",
    "hover:border-gray-400",
  ].join(" ")

  return (
    <div className={`bg-white rounded-xl border border-gray-200 p-4 mb-5 transition-opacity ${isPending ? "opacity-60" : ""}`}>
      <div className="flex items-center gap-2 mb-3">
        <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filters</span>
      </div>
      <div className="flex flex-wrap gap-3">
        {/* Class */}
        <div className="relative">
          <select value={currentClassId ?? ""} onChange={e => update("classId", e.target.value)} className={selectCls}>
            <option value="">All Classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>

        {/* Batch / Version */}
        {batchOptions.length > 0 && (
          <div className="relative">
            <select value={currentBatchId ?? ""} onChange={e => update("batchId", e.target.value)} className={selectCls}>
              <option value="">All Batches</option>
              {batchOptions.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </div>
          </div>
        )}

        {/* Year */}
        <div className="relative">
          <select value={currentYear} onChange={e => update("year", e.target.value)} className={selectCls}>
            {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
      </div>
    </div>
  )
}
