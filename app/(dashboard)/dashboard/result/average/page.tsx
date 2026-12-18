import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"
import { getStudentResultPath } from "@/lib/resultLink"
import { PageHeader } from "@/components/ui/PageHeader"
import { AverageResultClient, type AvgClassOption } from "@/components/results/AverageResultClient"

interface SearchParams {
  classId?: string
  batchId?: string
}

export default async function AverageResultPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams

  const [classesRaw, org, nameSetting] = await Promise.all([
    prisma.class.findMany({
      where: { orgId },
      include: {
        batches: { where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } },
        _count: {
          select: {
            exams: { where: { status: { in: ["PUBLISHED", "ARCHIVED"] } } },
          },
        },
      },
      orderBy: { order: "asc" },
    }),
    prisma.organization.findUnique({ where: { id: orgId }, select: { name: true } }),
    prisma.systemSetting.findUnique({
      where: { orgId_key: { orgId, key: "institute_name" } },
      select: { value: true },
    }),
  ])

  const classes: AvgClassOption[] = classesRaw.map(c => ({
    id: c.id,
    name: c.name,
    batches: c.batches,
    publishedExamCount: c._count.exams,
  }))

  const requestedClassId = params.classId ? Number(params.classId) : null
  const validRequested = requestedClassId && classes.some(c => c.id === requestedClassId)
  const defaultClass = classes.find(c => c.publishedExamCount > 0) ?? classes[0] ?? null
  const selectedClassId = validRequested ? requestedClassId : (defaultClass?.id ?? null)

  const selectedClass = classes.find(c => c.id === selectedClassId) ?? null
  const requestedBatchId = params.batchId ? Number(params.batchId) : null
  const selectedBatchId =
    requestedBatchId && selectedClass?.batches.some(b => b.id === requestedBatchId)
      ? requestedBatchId
      : null

  const examsRaw = selectedClassId
    ? await prisma.exam.findMany({
        where: {
          orgId,
          classId: selectedClassId,
          status: { in: ["PUBLISHED", "ARCHIVED"] },
          ...(selectedBatchId ? { OR: [{ batchId: selectedBatchId }, { batchId: null }] } : {}),
        },
        select: {
          id: true,
          title: true,
          type: true,
          examDate: true,
          totalMarks: true,
          batchId: true,
        },
        orderBy: [{ examDate: "asc" }, { id: "asc" }],
      })
    : []

  const examIds = examsRaw.map(e => e.id)

  const [studentsRaw, marksRaw] = selectedClassId
    ? await Promise.all([
        prisma.student.findMany({
          where: {
            orgId,
            classId: selectedClassId,
            ...(selectedBatchId ? { batchId: selectedBatchId } : {}),
            OR: [
              { isActive: true },
              ...(examIds.length > 0 ? [{ marks: { some: { examId: { in: examIds } } } }] : []),
            ],
          },
          select: {
            id: true,
            studentId: true,
            name: true,
            roll: true,
            batch: { select: { name: true } },
          },
          orderBy: [{ roll: "asc" }, { name: "asc" }],
        }),
        examIds.length > 0
          ? prisma.mark.findMany({
              where: { examId: { in: examIds }, exam: { orgId } },
              select: {
                examId: true,
                studentId: true,
                obtainedMarks: true,
                isAbsent: true,
              },
            })
          : Promise.resolve([]),
      ])
    : [[], []]

  const instituteName = nameSetting?.value?.trim() || org?.name || "St. Philipe Academic"

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          title="Average & Combined Results"
          subtitle="Compare students across multiple exams, ranked 1st, 2nd, 3rd, and open individual result cards"
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Result", href: "/dashboard/result" },
            { label: "Average Results" },
          ]}
        />
      </div>
      <AverageResultClient
        key={`${selectedClassId ?? "none"}-${selectedBatchId ?? "all"}`}
        instituteName={instituteName}
        classes={classes}
        selectedClassId={selectedClassId}
        selectedBatchId={selectedBatchId}
        exams={examsRaw.map(e => ({ ...e, examDate: e.examDate.toISOString() }))}
        students={studentsRaw.map(s => ({
          id: s.id,
          studentId: s.studentId,
          name: s.name,
          roll: s.roll,
          batchName: s.batch?.name ?? null,
          resultPath: getStudentResultPath(s.id),
        }))}
        marks={marksRaw}
      />
    </div>
  )
}
