"use client"
import { useState } from "react"
import { Building2, LogOut } from "lucide-react"

interface Props {
  orgName: string
  exitRedirect: string
}

export function OrgContextBanner({ orgName, exitRedirect }: Props) {
  const [exiting, setExiting] = useState(false)

  async function handleExit() {
    setExiting(true)
    try {
      const res = await fetch("/api/organizations/exit", { method: "POST" })
      if (!res.ok) {
        setExiting(false)
        return
      }
      window.location.href = exitRedirect
    } catch {
      setExiting(false)
    }
  }

  return (
    <div className="flex items-center justify-between px-6 py-2 bg-[#C8922A]/10 border-b border-[#C8922A]/30 text-sm">
      <div className="flex items-center gap-2 text-[#C8922A] font-medium">
        <Building2 className="w-4 h-4" />
        <span>Viewing: <strong>{orgName}</strong></span>
      </div>
      <button
        onClick={handleExit}
        disabled={exiting}
        className="flex items-center gap-1.5 text-xs text-[#C8922A] hover:text-[#a8771f] font-medium disabled:opacity-50 transition-colors"
      >
        <LogOut className="w-3.5 h-3.5" />
        {exiting ? "Switching…" : "Switch Org"}
      </button>
    </div>
  )
}
