"use client"
import { useState, useTransition } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Badge } from "@/components/ui/Badge"
import { EmptyState } from "@/components/ui/EmptyState"
import { MessageSquare, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react"

interface SmsLog {
  id: number
  recipient: string
  message: string
  status: string
  sentAt: string | null
  failureReason: string | null
  createdAt: string
  student: { name: string; studentId: string } | null
  exam: { title: string } | null
}

interface Props {
  logs: SmsLog[]
  total: number
  page: number
  pages: number
  currentStatus?: string
  currentDateFrom?: string
  currentDateTo?: string
}

const STATUS_COLORS: Record<string, string> = {
  QUEUED: "warning", SENT: "secondary", DELIVERED: "active", FAILED: "destructive",
}

export function SmsLogsClient({ logs, total, page, pages, currentStatus, currentDateFrom, currentDateTo }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()
  const [resending, setResending] = useState<number | null>(null)

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value); else params.delete(key)
    params.delete("page")
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  function goPage(p: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("page", String(p))
    router.push(`${pathname}?${params.toString()}`)
  }

  async function resend(id: number) {
    setResending(id)
    await fetch(`/api/sms/resend/${id}`, { method: "POST" })
    setResending(null)
    router.refresh()
  }

  return (
    <div>
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 8h10M10 12h4" /></svg>
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filter</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <select value={currentStatus ?? ""} onChange={e => updateFilter("status", e.target.value)}
              className="pl-3 pr-9 py-2.5 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 font-medium appearance-none cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] hover:border-gray-400">
              <option value="">All Status</option>
              <option value="QUEUED">Queued</option>
              <option value="SENT">Sent</option>
              <option value="DELIVERED">Delivered</option>
              <option value="FAILED">Failed</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400 whitespace-nowrap">From</span>
            <input type="date" value={currentDateFrom ?? ""} onChange={e => updateFilter("dateFrom", e.target.value)}
              className="px-3 py-2.5 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 font-medium cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] hover:border-gray-400" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400 whitespace-nowrap">To</span>
            <input type="date" value={currentDateTo ?? ""} onChange={e => updateFilter("dateTo", e.target.value)}
              className="px-3 py-2.5 text-sm rounded-lg border border-gray-300 bg-white text-gray-900 font-medium cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] hover:border-gray-400" />
          </div>
        </div>
      </div>

      {logs.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No SMS logs" description="SMS logs will appear here after sending result or reminder messages." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Recipient</th>
                <th className="text-left px-4 py-3">Student / Exam</th>
                <th className="text-left px-4 py-3">Message</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map(log => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">
                    {new Date(log.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}{" "}
                    {new Date(log.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{log.recipient}</td>
                  <td className="px-4 py-3">
                    {log.student && <p className="font-medium text-gray-800">{log.student.name}</p>}
                    {log.exam && <p className="text-xs text-gray-400">{log.exam.title}</p>}
                    {!log.student && !log.exam && <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <p className="text-gray-600 text-xs truncate" title={log.message}>{log.message}</p>
                    {log.failureReason && <p className="text-red-500 text-xs mt-0.5">{log.failureReason}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_COLORS[log.status] as any}>{log.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {(log.status === "FAILED" || log.status === "QUEUED") && (
                      <button onClick={() => resend(log.id)} disabled={resending === log.id}
                        className="p-1.5 text-gray-400 hover:text-[#3DB8E8] rounded hover:bg-gray-100 disabled:opacity-40" title="Resend">
                        <RefreshCw className={`w-3.5 h-3.5 ${resending === log.id ? "animate-spin" : ""}`} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm text-gray-500">
              <span>Showing {(page - 1) * 25 + 1}–{Math.min(page * 25, total)} of {total}</span>
              <div className="flex items-center gap-1">
                <button onClick={() => goPage(page - 1)} disabled={page === 1} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => goPage(page + 1)} disabled={page === pages} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
