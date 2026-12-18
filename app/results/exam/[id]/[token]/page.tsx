import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { loadPublicExamResultData, verifyExamResultToken } from "@/lib/resultLink"
import { PublicExamResultClient } from "@/components/results/PublicExamResultClient"

export const dynamic = "force-dynamic"

type Params = { params: Promise<{ id: string; token: string }> }

function parseExamId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null
  const n = Number(raw)
  return Number.isSafeInteger(n) && n > 0 ? n : null
}

const PRIVATE_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id, token } = await params
  const examId = parseExamId(id)
  if (!examId || !verifyExamResultToken(examId, token)) {
    return { title: "Exam Result", robots: PRIVATE_ROBOTS }
  }
  const data = await loadPublicExamResultData(examId)
  return {
    title: data ? `${data.exam.title} | ${data.institute.name}` : "Exam Result",
    robots: PRIVATE_ROBOTS,
  }
}

export default async function PublicExamResultPage({ params }: Params) {
  const { id, token } = await params
  const examId = parseExamId(id)
  if (!examId || !verifyExamResultToken(examId, token)) notFound()

  const data = await loadPublicExamResultData(examId)
  if (!data) notFound()

  return (
    <div className="min-h-screen bg-[#EEF2FA] py-6 px-3 sm:py-10 sm:px-6 print:bg-white print:p-0">
      <div className="max-w-4xl mx-auto">
        <PublicExamResultClient data={data} />
      </div>
    </div>
  )
}
