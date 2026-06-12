"use client"
import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { Select } from "@/components/ui/Input"
import { Send, Eye, CheckCircle2, AlertCircle } from "lucide-react"

interface ClassItem { id: number; name: string }
interface BatchItem { id: number; name: string }
interface Template { id: number; name: string; body: string }

export function NoticesClient({
  classes, batches, templates,
}: { classes: ClassItem[]; batches: BatchItem[]; templates: Template[] }) {
  const [target, setTarget] = useState("all")
  const [classId, setClassId] = useState("")
  const [batchId, setBatchId] = useState("")
  const [useTemplate, setUseTemplate] = useState(templates.length > 0)
  const [templateId, setTemplateId] = useState(templates[0]?.id ? String(templates[0].id) : "")
  const [message, setMessage] = useState("")
  const [showPreview, setShowPreview] = useState(false)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ sent: number; failed: number; total: number } | null>(null)
  const [error, setError] = useState("")

  const selectedTemplate = templates.find(t => String(t.id) === templateId)
  const previewBody = useTemplate ? (selectedTemplate?.body ?? "") : message
  const previewRendered = previewBody
    .replace(/\{student_name\}/g, "Student Name")
    .replace(/\{guardian_name\}/g, "Guardian Name")
    .replace(/\{class_name\}/g, "Class Name")

  async function send() {
    const body = useTemplate ? null : message
    if (!useTemplate && !message.trim()) { setError("Please enter a message"); return }
    setSending(true); setError(""); setResult(null)

    const payload: any = { target }
    if (target === "class" && classId) payload.classId = classId
    if (target === "batch" && batchId) payload.batchId = batchId
    if (useTemplate && templateId) payload.templateId = templateId
    if (!useTemplate) payload.message = message

    try {
      const res = await fetch("/api/broadcast-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? "Failed to send"); return }
      setResult(data)
    } catch {
      setError("Network error")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-semibold text-gray-900">Compose Notice</h3>

        {/* Target selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Send To</label>
          <div className="flex gap-3">
            {[
              { value: "all", label: "All Students" },
              { value: "class", label: "By Class" },
              { value: "batch", label: "By Batch" },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => setTarget(opt.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors
                  ${target === opt.value
                    ? "bg-[#1A2E6B] text-white border-[#1A2E6B]"
                    : "text-gray-600 border-gray-200 hover:border-[#1A2E6B]/40 hover:text-[#1A2E6B]"}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {target === "class" && (
          <Select
            label="Select Class"
            value={classId}
            onChange={e => setClassId(e.target.value)}
            options={[{ value: "", label: "— Choose class —" }, ...classes.map(c => ({ value: c.id, label: c.name }))]}
          />
        )}

        {target === "batch" && (
          <Select
            label="Select Batch"
            value={batchId}
            onChange={e => setBatchId(e.target.value)}
            options={[{ value: "", label: "— Choose batch —" }, ...batches.map(b => ({ value: b.id, label: b.name }))]}
          />
        )}

        {/* Message source toggle */}
        {templates.length > 0 && (
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={useTemplate}
                onChange={() => setUseTemplate(true)}
                className="text-[#1A2E6B]"
              />
              <span className="text-sm text-gray-700">Use template</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={!useTemplate}
                onChange={() => setUseTemplate(false)}
                className="text-[#1A2E6B]"
              />
              <span className="text-sm text-gray-700">Write custom message</span>
            </label>
          </div>
        )}

        {useTemplate && templates.length > 0 ? (
          <Select
            label="Template"
            value={templateId}
            onChange={e => setTemplateId(e.target.value)}
            options={templates.map(t => ({ value: t.id, label: t.name }))}
          />
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={4}
              placeholder="Type your message here... Use {student_name}, {guardian_name}, {class_name} as placeholders."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A2E6B]/30 focus:border-[#1A2E6B] resize-none"
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-400">
                Placeholders: {"{student_name}"}, {"{guardian_name}"}, {"{class_name}"}
              </span>
              <span className="text-xs text-gray-400">{message.length} chars</span>
            </div>
          </div>
        )}

        {/* Preview */}
        {previewBody && (
          <div>
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-1.5 text-sm text-[#3DB8E8] hover:text-[#1A2E6B]"
            >
              <Eye className="w-4 h-4" />
              {showPreview ? "Hide preview" : "Show preview"}
            </button>
            {showPreview && (
              <div className="mt-2 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 whitespace-pre-wrap">
                <div className="text-xs font-medium text-gray-400 mb-1">Preview (sample values):</div>
                {previewRendered}
              </div>
            )}
          </div>
        )}

        {error && <p className="text-sm text-red-600 flex items-center gap-1.5"><AlertCircle className="w-4 h-4" />{error}</p>}

        <Button onClick={send} loading={sending}>
          <Send className="w-4 h-4" />
          Send Notice
        </Button>
      </div>

      {/* Result card */}
      {result && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5">
          <div className="flex items-center gap-2 text-green-700 font-medium mb-3">
            <CheckCircle2 className="w-5 h-5" />
            Notice Sent
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">{result.total}</div>
              <div className="text-xs text-gray-500">Total Recipients</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{result.sent}</div>
              <div className="text-xs text-gray-500">Sent</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-500">{result.failed}</div>
              <div className="text-xs text-gray-500">Failed</div>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">View full delivery status in SMS Logs.</p>
        </div>
      )}
    </div>
  )
}
