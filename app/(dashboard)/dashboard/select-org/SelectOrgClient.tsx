"use client"
import { useState } from "react"
import { Building2, LogIn } from "lucide-react"
import { Button } from "@/components/ui/Button"

interface Org {
  id: string
  name: string
  slug: string
  isActive: boolean
}

export function SelectOrgClient({ orgs }: { orgs: Org[] }) {
  const [entering, setEntering] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleEnter(id: string) {
    setEntering(id)
    setError(null)
    try {
      const res = await fetch(`/api/organizations/${id}/enter`, { method: "POST" })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? "Unable to enter organization")
        setEntering(null)
        return
      }
      window.location.href = "/dashboard"
    } catch {
      setError("Network error. Please try again.")
      setEntering(null)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#1A2E6B] flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Select Organization</h1>
          <p className="text-sm text-gray-500 mt-1">Choose which organization to work in</p>
        </div>

        <div className="space-y-3">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-center">
              {error}
            </p>
          )}
          {orgs.map(org => (
            <div
              key={org.id}
              className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#1A2E6B]/10 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-[#1A2E6B]" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{org.name}</p>
                  <p className="text-xs text-gray-400 font-mono truncate">{org.slug}</p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => handleEnter(org.id)}
                disabled={entering === org.id}
                className="flex-shrink-0"
              >
                <LogIn className="w-4 h-4" />
                {entering === org.id ? "Entering…" : "Enter"}
              </Button>
            </div>
          ))}

          {orgs.length === 0 && (
            <div className="text-center py-10 text-gray-400">
              <Building2 className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No organizations assigned. Contact your administrator.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
