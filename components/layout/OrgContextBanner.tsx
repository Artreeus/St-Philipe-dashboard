"use client"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { Building2, LogOut } from "lucide-react"

interface Props {
  orgName: string
}

export function OrgContextBanner({ orgName }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  async function handleExit() {
    await fetch("/api/organizations/exit", { method: "POST" })
    startTransition(() => router.push("/dashboard/organizations"))
  }

  return (
    <div className="flex items-center justify-between px-6 py-2 bg-[#C8922A]/10 border-b border-[#C8922A]/30 text-sm">
      <div className="flex items-center gap-2 text-[#C8922A] font-medium">
        <Building2 className="w-4 h-4" />
        <span>Viewing: <strong>{orgName}</strong></span>
      </div>
      <button
        onClick={handleExit}
        disabled={pending}
        className="flex items-center gap-1.5 text-xs text-[#C8922A] hover:text-[#a8771f] font-medium disabled:opacity-50 transition-colors"
      >
        <LogOut className="w-3.5 h-3.5" />
        Exit Org
      </button>
    </div>
  )
}
