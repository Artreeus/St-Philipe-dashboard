import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui/PageHeader"
import { Badge } from "@/components/ui/Badge"
import { MarksEntry } from "@/components/exams/MarksEntry"

const TYPE_LABELS: Record<string, string> = {
  WEEKLY: "Weekly", MONTHLY: "Monthly", MODEL_TEST: "Model Test",
  SUBJECT_TEST: "Subject Test", FINAL: "Final",
}

export default async function EditMarksPage({ params }: { params: Promise<{ id: string }> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const { id } = await params
  const examId = Number(id)

  const exam = await prisma.exam.findFirst({
    where: { id: examId, orgId },
    include: { class: true, batch: true },
  })
  if (!exam || exam.status !== "PUBLISHED") notFound()

  const marks = await prisma.mark.findMany({
    where: { examId },
    include: {
      student: { select: { id: true, studentId: true, name: true, photoUrl: true, roll: true } },
    },
    orderBy: [{ student: { roll: "asc" } }, { student: { name: "asc" } }],
  })

  return (
    <div>
      <PageHeader
        title={exam.title}
        subtitle={`${TYPE_LABELS[exam.type]} · ${exam.class.name}${exam.batch ? " · " + exam.batch.name : ""}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Result", href: "/dashboard/result" },
          { label: exam.title, href: `/dashboard/result/${examId}` },
          { label: "Edit Marks" },
        ]}
        action={<Badge variant="active">Published</Badge>}
      />
      <MarksEntry
        examId={examId}
        totalMarks={exam.totalMarks}
        status="PUBLISHED"
        marks={marks as any}
      />
    </div>
  )
}
