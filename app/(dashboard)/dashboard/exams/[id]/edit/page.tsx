import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui/PageHeader"
import { EditExamForm } from "./EditExamForm"

export default async function EditExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const exam = await prisma.exam.findUnique({
    where: { id: Number(id) },
    include: {
      class: { select: { name: true } },
      batch: { select: { name: true } },
    },
  })
  if (!exam || exam.status !== "DRAFT") notFound()

  return (
    <div>
      <PageHeader
        title="Edit Exam"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Exams", href: "/dashboard/exams" },
          { label: exam.title, href: `/dashboard/exams/${exam.id}` },
          { label: "Edit" },
        ]}
      />
      <EditExamForm exam={exam as any} />
    </div>
  )
}
