import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { loadStudentResultCardData, verifyStudentResultToken } from "@/lib/resultLink"
import { StudentResultCard } from "@/components/results/StudentResultCard"

export const dynamic = "force-dynamic"

type Params = { params: Promise<{ id: string; token: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id, token } = await params
  if (!verifyStudentResultToken(id, token)) {
    return {
      title: "Result Card",
      robots: { index: false, follow: false },
    }
  }
  const data = await loadStudentResultCardData(id)
  return {
    title: data ? `${data.student.name} — Result Card | ${data.institute.name}` : "Result Card",
    robots: { index: false, follow: false },
  }
}

export default async function PublicStudentResultPage({ params }: Params) {
  const { id, token } = await params
  if (!verifyStudentResultToken(id, token)) notFound()

  const data = await loadStudentResultCardData(id)
  if (!data) notFound()

  return (
    <div className="min-h-screen bg-[#EEF2FA] py-6 px-3 sm:py-10 sm:px-6 print:bg-white print:p-0">
      <div className="max-w-4xl mx-auto">
        <StudentResultCard data={data} isPublic />
      </div>
    </div>
  )
}
