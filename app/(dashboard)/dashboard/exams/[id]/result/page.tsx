import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui/PageHeader"
import { Badge } from "@/components/ui/Badge"
import { ResultClient } from "./ResultClient"

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const { id } = await params
  const examId = Number(id)

  const exam = await prisma.exam.findFirst({
    where: { id: examId, orgId },
    include: { class: true, batch: true },
  })
  if (!exam || exam.status === "DRAFT") notFound()

  const marks = await prisma.mark.findMany({
    where: { examId },
    include: {
      student: {
        select: { id: true, studentId: true, name: true, photoUrl: true, roll: true },
      },
    },
    orderBy: [{ rank: "asc" }, { student: { name: "asc" } }],
  })

  const smsTemplate = await prisma.smsTemplate.findFirst({ where: { orgId, name: "exam_result", isActive: true } })

  const TYPE_LABELS: Record<string, string> = {
    WEEKLY: "Weekly", MONTHLY: "Monthly", MODEL_TEST: "Model Test",
    SUBJECT_TEST: "Subject Test", FINAL: "Final",
  }

  return (
    <div>
      <PageHeader
        title={exam.title}
        subtitle={`${TYPE_LABELS[exam.type]} · ${exam.class.name}${exam.batch ? " · " + exam.batch.name : ""} · ${new Date(exam.examDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Exams", href: "/dashboard/exams" },
          { label: exam.title },
        ]}
        action={
          <Badge variant={exam.status === "PUBLISHED" ? "active" : "secondary"}>
            {exam.status}
          </Badge>
        }
      />
      <ResultClient
        examId={examId}
        totalMarks={exam.totalMarks}
        status={exam.status}
        marks={marks as any}
        examTitle={exam.title}
        smsTemplate={smsTemplate ? { name: smsTemplate.name, body: smsTemplate.body, variables: smsTemplate.variables } : null}
      />
    </div>
  )
}
