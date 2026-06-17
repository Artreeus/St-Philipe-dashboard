import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui/PageHeader"
import { Badge } from "@/components/ui/Badge"
import { MarksEntry } from "./MarksEntry"

export default async function ExamMarksPage({ params }: { params: Promise<{ id: string }> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const { id } = await params
  const examId = Number(id)

  const exam = await prisma.exam.findFirst({
    where: { id: examId, orgId },
    include: {
      class: true,
      batch: true,
    },
  })
  if (!exam) notFound()

  // Drafts and published exams are editable here; archived exams are read-only.
  if (exam.status === "ARCHIVED") {
    redirect(`/dashboard/exams/${examId}/result`)
  }

  const marks = await prisma.mark.findMany({
    where: { examId },
    include: {
      student: { select: { id: true, studentId: true, name: true, photoUrl: true, roll: true } },
    },
    orderBy: [{ student: { roll: "asc" } }, { student: { name: "asc" } }],
  })

  const TYPE_LABELS: Record<string, string> = {
    WEEKLY: "Weekly", MONTHLY: "Monthly", MODEL_TEST: "Model Test",
    SUBJECT_TEST: "Subject Test", FINAL: "Final",
  }

  return (
    <div>
      <PageHeader
        title={exam.title}
        subtitle={`${TYPE_LABELS[exam.type]} · ${exam.class.name}${exam.batch ? " · " + exam.batch.name : ""}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Exams", href: "/dashboard/exams" },
          { label: exam.title },
        ]}
        action={<Badge variant={exam.status === "PUBLISHED" ? "active" : "inactive"}>{exam.status === "PUBLISHED" ? "Published" : "Draft"}</Badge>}
      />
      <MarksEntry
        examId={examId}
        totalMarks={exam.totalMarks}
        status={exam.status as "DRAFT" | "PUBLISHED"}
        marks={marks as any}
      />
    </div>
  )
}
