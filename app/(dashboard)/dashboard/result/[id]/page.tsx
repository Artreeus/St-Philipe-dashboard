import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui/PageHeader"
import { Badge } from "@/components/ui/Badge"
import { MarksEntry } from "@/components/exams/MarksEntry"
import { ResultClient } from "@/components/exams/ResultClient"
import { getExamResultPath, getStudentResultPath } from "@/lib/resultLink"

const TYPE_LABELS: Record<string, string> = {
  WEEKLY: "Weekly", MONTHLY: "Monthly", MODEL_TEST: "Model Test",
  SUBJECT_TEST: "Subject Test", FINAL: "Final",
}

export default async function ResultDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const { id } = await params
  const examId = Number(id)

  const [exam, org] = await Promise.all([
    prisma.exam.findFirst({
      where: { id: examId, orgId },
      include: { class: true, batch: true },
    }),
    prisma.organization.findUnique({ where: { id: orgId }, select: { name: true } }),
  ])
  if (!exam) notFound()

  const subtitle = `${TYPE_LABELS[exam.type]} · ${exam.class.name}${exam.batch ? " · " + exam.batch.name : ""} · ${new Date(exam.examDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`
  const breadcrumbs = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Result", href: "/dashboard/result" },
    { label: exam.title },
  ]
  const statusVariant = exam.status === "PUBLISHED" ? "active" : exam.status === "ARCHIVED" ? "secondary" : "inactive"
  const statusLabel = exam.status.charAt(0) + exam.status.slice(1).toLowerCase()

  // DRAFT → marks entry form
  if (exam.status === "DRAFT") {
    const marks = await prisma.mark.findMany({
      where: { examId },
      include: {
        student: { select: { id: true, studentId: true, name: true, photoUrl: true, roll: true } },
      },
      orderBy: [{ student: { roll: "asc" } }, { student: { name: "asc" } }],
    })

    return (
      <div>
        <PageHeader title={exam.title} subtitle={subtitle} breadcrumbs={breadcrumbs}
          action={<Badge variant={statusVariant as any}>{statusLabel}</Badge>} />
        <MarksEntry
          examId={examId}
          totalMarks={exam.totalMarks}
          status="DRAFT"
          marks={marks as any}
        />
      </div>
    )
  }

  // PUBLISHED or ARCHIVED → results view (sorted 1st, 2nd, 3rd, ...; unscored/absent last)
  const marks = await prisma.mark.findMany({
    where: { examId },
    include: {
      student: { select: { id: true, studentId: true, name: true, photoUrl: true, roll: true } },
    },
    orderBy: [{ rank: { sort: "asc", nulls: "last" } }, { student: { name: "asc" } }],
  })

  const smsTemplate = exam.status === "PUBLISHED"
    ? await prisma.smsTemplate.findFirst({ where: { orgId, name: "exam_result", isActive: true } })
    : null

  const resultPaths = Object.fromEntries(
    marks.map(m => [m.student.id, getStudentResultPath(m.student.id)])
  )
  const examSharePath = exam.status === "PUBLISHED" ? getExamResultPath(examId) : undefined

  return (
    <div>
      <div className="print:hidden">
        <PageHeader title={exam.title} subtitle={subtitle} breadcrumbs={breadcrumbs}
          action={<Badge variant={statusVariant as any}>{statusLabel}</Badge>} />
      </div>
      <ResultClient
        examId={examId}
        totalMarks={exam.totalMarks}
        status={exam.status}
        marks={marks as any}
        examTitle={exam.title}
        examType={TYPE_LABELS[exam.type]}
        examDate={new Date(exam.examDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
        orgName={org?.name ?? "St. Philipe Academic"}
        smsTemplate={smsTemplate ? { name: smsTemplate.name, body: smsTemplate.body, variables: smsTemplate.variables } : null}
        resultPaths={resultPaths}
        examSharePath={examSharePath}
      />
    </div>
  )
}
