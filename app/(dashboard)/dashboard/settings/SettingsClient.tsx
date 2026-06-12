"use client"
import { useState } from "react"
import Link from "next/link"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { Building2, GraduationCap, MessageSquare, DollarSign, CheckCircle2 } from "lucide-react"

const TABS = [
  { id: "institute", label: "Institute Info", icon: Building2 },
  { id: "academic", label: "Academic", icon: GraduationCap },
  { id: "sms", label: "SMS Templates", icon: MessageSquare },
  { id: "fees", label: "Fee Categories", icon: DollarSign },
] as const

type TabId = (typeof TABS)[number]["id"]

interface NavShortcut {
  label: string
  description: string
  href: string
}

const SHORTCUTS: Record<string, NavShortcut[]> = {
  academic: [
    { label: "Classes", description: "Manage class levels (Class 1–10, etc.)", href: "/dashboard/classes" },
    { label: "Subjects", description: "Manage subjects offered per class", href: "/dashboard/subjects" },
    { label: "Batches", description: "Manage student batches and groups", href: "/dashboard/batches" },
  ],
  sms: [
    { label: "SMS Templates", description: "View and edit message templates", href: "/dashboard/sms/templates" },
    { label: "SMS Logs", description: "View sent message history", href: "/dashboard/sms" },
    { label: "Notices / Broadcast", description: "Send bulk SMS to students", href: "/dashboard/notices" },
  ],
  fees: [
    { label: "Fee Categories", description: "Define fee types (Tuition, Exam, etc.)", href: "/dashboard/fees" },
    { label: "Due Report", description: "View outstanding dues", href: "/dashboard/dues" },
    { label: "Fee Reports", description: "Monthly collection summaries", href: "/dashboard/reports" },
  ],
}

export function SettingsClient({ settings: initial }: { settings: Record<string, string> }) {
  const [activeTab, setActiveTab] = useState<TabId>("institute")

  const [form, setForm] = useState({
    institute_name: initial.institute_name ?? "",
    institute_address: initial.institute_address ?? "",
    institute_phone: initial.institute_phone ?? "",
    institute_email: initial.institute_email ?? "",
    sms_sender_name: initial.sms_sender_name ?? "",
    receipt_footer: initial.receipt_footer ?? "",
  })

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")

  function set(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm(prev => ({ ...prev, [key]: e.target.value }))
      setSaved(false)
    }
  }

  async function saveSettings() {
    setSaving(true); setError(""); setSaved(false)
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) { const d = await res.json(); setError(d.error ?? "Save failed"); return }
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setError("Network error")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Tab bar */}
      <div className="flex border-b border-gray-200">
        {TABS.map(tab => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 transition-colors
                ${active
                  ? "border-[#1A2E6B] text-[#1A2E6B]"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300"}`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className="p-6">
        {/* Institute Info tab */}
        {activeTab === "institute" && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-1">Institute Information</h3>
              <p className="text-sm text-gray-500">These details appear on receipts, reports, and SMS messages.</p>
            </div>

            <Input
              label="Institute Name"
              value={form.institute_name}
              onChange={set("institute_name")}
              placeholder="St. Philipe Academic"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea
                value={form.institute_address}
                onChange={set("institute_address")}
                rows={2}
                placeholder="Full address"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30 focus:border-[#1A2E6B] resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Phone"
                value={form.institute_phone}
                onChange={set("institute_phone")}
                placeholder="+880..."
              />
              <Input
                label="Email"
                type="email"
                value={form.institute_email}
                onChange={set("institute_email")}
                placeholder="admin@stphilipe.com"
              />
            </div>

            <Input
              label="SMS Sender Name"
              value={form.sms_sender_name}
              onChange={set("sms_sender_name")}
              placeholder="StPhilipe"
              helpText="Shown as the sender in SMS messages (max 11 characters)"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Receipt Footer Text</label>
              <textarea
                value={form.receipt_footer}
                onChange={set("receipt_footer")}
                rows={2}
                placeholder="Thank you for your payment."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30 focus:border-[#1A2E6B] resize-none"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex items-center gap-3 pt-1">
              <Button onClick={saveSettings} loading={saving}>
                Save Settings
              </Button>
              {saved && (
                <div className="flex items-center gap-1.5 text-green-600 text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  Saved
                </div>
              )}
            </div>
          </div>
        )}

        {/* Shortcut tabs */}
        {(activeTab === "academic" || activeTab === "sms" || activeTab === "fees") && (
          <div className="max-w-xl">
            <div className="space-y-3">
              {SHORTCUTS[activeTab].map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-[#1A2E6B]/30 hover:bg-[#1A2E6B]/5 transition-colors group"
                >
                  <div>
                    <div className="font-medium text-gray-900 group-hover:text-[#1A2E6B] text-sm">{link.label}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{link.description}</div>
                  </div>
                  <svg className="w-4 h-4 text-gray-400 group-hover:text-[#1A2E6B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
