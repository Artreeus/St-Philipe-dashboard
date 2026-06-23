import { redirect } from "next/navigation"

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(`/dashboard/exams/${id}?tab=result`)
}
