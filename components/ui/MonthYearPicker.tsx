"use client"
import { useState, useRef, useEffect } from "react"
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react"
import { cn } from "@/lib/utils"

const MONTH_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
const MONTH_FULL  = ["January","February","March","April","May","June","July","August","September","October","November","December"]

interface Props {
  month: number          // 1–12
  year: number
  onChange: (month: number, year: number) => void
  minYear?: number
  maxYear?: number
  size?: "sm" | "md"
}

export function MonthYearPicker({ month, year, onChange, minYear = 2024, maxYear = 2030, size = "md" }: Props) {
  const [open, setOpen] = useState(false)
  const [panelYear, setPanelYear] = useState(year)
  const ref = useRef<HTMLDivElement>(null)

  // close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  // sync panel year when prop changes
  useEffect(() => { setPanelYear(year) }, [year])

  function prevMonth() {
    if (month === 1) onChange(12, year - 1)
    else onChange(month - 1, year)
  }
  function nextMonth() {
    if (month === 12) onChange(1, year + 1)
    else onChange(month + 1, year)
  }

  function selectMonth(m: number) {
    onChange(m, panelYear)
    setOpen(false)
  }

  const isSmall = size === "sm"

  return (
    <div ref={ref} className="relative inline-flex items-center">
      {/* Prev arrow */}
      <button
        onClick={prevMonth}
        className={cn(
          "flex items-center justify-center rounded-l-lg border border-r-0 border-gray-300 bg-white text-gray-500 hover:bg-gray-50 hover:text-[#1A2E6B] transition-colors",
          isSmall ? "w-7 h-8" : "w-8 h-9"
        )}
      >
        <ChevronLeft className={isSmall ? "w-3.5 h-3.5" : "w-4 h-4"} />
      </button>

      {/* Label button */}
      <button
        onClick={() => { setPanelYear(year); setOpen(o => !o) }}
        className={cn(
          "flex items-center gap-1.5 border border-gray-300 bg-white text-gray-800 hover:bg-gray-50 hover:text-[#1A2E6B] font-medium transition-colors whitespace-nowrap",
          isSmall ? "px-3 h-8 text-xs" : "px-4 h-9 text-sm"
        )}
      >
        <CalendarDays className={cn("text-[#3DB8E8]", isSmall ? "w-3 h-3" : "w-3.5 h-3.5")} />
        {MONTH_FULL[month - 1]} {year}
      </button>

      {/* Next arrow */}
      <button
        onClick={nextMonth}
        className={cn(
          "flex items-center justify-center rounded-r-lg border border-l-0 border-gray-300 bg-white text-gray-500 hover:bg-gray-50 hover:text-[#1A2E6B] transition-colors",
          isSmall ? "w-7 h-8" : "w-8 h-9"
        )}
      >
        <ChevronRight className={isSmall ? "w-3.5 h-3.5" : "w-4 h-4"} />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute top-full left-0 mt-1.5 z-50 bg-white border border-gray-200 rounded-xl shadow-lg p-3 w-56">
          {/* Year navigation */}
          <div className="flex items-center justify-between mb-2 px-1">
            <button
              onClick={() => setPanelYear(y => Math.max(minYear, y - 1))}
              disabled={panelYear <= minYear}
              className="p-1 rounded hover:bg-gray-100 text-gray-500 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-bold text-gray-800">{panelYear}</span>
            <button
              onClick={() => setPanelYear(y => Math.min(maxYear, y + 1))}
              disabled={panelYear >= maxYear}
              className="p-1 rounded hover:bg-gray-100 text-gray-500 disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Month grid */}
          <div className="grid grid-cols-3 gap-1">
            {MONTH_SHORT.map((m, i) => {
              const isSelected = i + 1 === month && panelYear === year
              return (
                <button
                  key={m}
                  onClick={() => selectMonth(i + 1)}
                  className={cn(
                    "py-1.5 rounded-lg text-xs font-medium transition-colors",
                    isSelected
                      ? "bg-[#1A2E6B] text-white"
                      : "text-gray-700 hover:bg-[#3DB8E8]/10 hover:text-[#1A2E6B]"
                  )}
                >
                  {m}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
