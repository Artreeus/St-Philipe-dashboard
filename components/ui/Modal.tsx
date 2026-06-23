"use client"
import { useEffect } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  size?: "sm" | "md" | "lg"
}

const SIZE = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-2xl" }

export function Modal({ open, onClose, title, children, size = "md" }: ModalProps) {
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0B1629]/55 backdrop-blur-[3px]"
        style={{ animation: "backdrop-in 0.15s ease" }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={cn(
          "relative bg-white w-full flex flex-col",
          "rounded-2xl border border-[#E2EAF4]",
          "shadow-[0_20px_60px_rgba(10,20,60,0.18),0_4px_16px_rgba(10,20,60,0.08)]",
          "max-h-[90vh]",
          SIZE[size]
        )}
        style={{ animation: "modal-in 0.18s cubic-bezier(0.16,1,0.3,1)" }}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2EAF4] flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-[3px] h-5 rounded-full bg-[#C8922A] flex-shrink-0" />
              <h2 className="text-base font-semibold text-[#1A2E6B] tracking-tight">{title}</h2>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Scrollable content */}
        <div className="overflow-y-auto p-6 flex-1">{children}</div>
      </div>
    </div>
  )
}
