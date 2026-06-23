"use client"
import Link from "next/link"

interface Props {
  examId: number
  activeTab: "marks" | "result"
  status: string
}

export function ExamTabs({ examId, activeTab, status }: Props) {
  const base = "px-5 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px"
  const active = "border-[#1A2E6B] text-[#1A2E6B]"
  const inactive = "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"

  return (
    <div className="flex border-b border-gray-200 mb-5">
      {status !== "ARCHIVED" && (
        <Link href={`/dashboard/exams/${examId}?tab=marks`} className={`${base} ${activeTab === "marks" ? active : inactive}`}>
          Marks
        </Link>
      )}
      <Link href={`/dashboard/exams/${examId}?tab=result`} className={`${base} ${activeTab === "result" ? active : inactive}`}>
        Result
      </Link>
    </div>
  )
}
