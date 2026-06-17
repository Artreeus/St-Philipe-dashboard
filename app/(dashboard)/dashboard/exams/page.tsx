import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { Plus } from "lucide-react"
import { ExamsClient } from "./ExamsClient"

interface SearchParams {
  classId?: string
  batchId?: string
  status?: string
  type?: string
  page?: string
}

export default async function ExamsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams
  const classId = params.classId ? Number(params.classId) : undefined
  const batchId = params.batchId ? Number(params.batchId) : undefined
  const status = params.status as any ?? undefined
  const type = params.type as any ?? undefined
  const page = Math.max(1, Number(params.page ?? "1"))
  const limit = 20

  const where: any = { orgId }
  if (classId) where.classId = classId
  if (batchId) where.batchId = batchId
  if (status) where.status = status
  if (type) where.type = type

  const [exams, total, classes] = await Promise.all([
    prisma.exam.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        batch: { select: { id: true, name: true, teacher: { select: { name: true, phone: true } } } },
        createdBy: { select: { name: true } },
        _count: { select: { marks: true } },
      },
      orderBy: { examDate: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.exam.count({ where }),
    prisma.class.findMany({
      where: { orgId },
      orderBy: { order: "asc" },
      include: { batches: { where: { isActive: true }, select: { id: true, name: true } } },
    }),
  ])

  return (
    <div>
      <PageHeader
        title="Examinations"
        subtitle={`${total} exam${total !== 1 ? "s" : ""}`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Exams" }]}
        action={
          <Link href="/dashboard/exams/new">
            <Button size="sm"><Plus className="w-4 h-4" /> Create Exam</Button>
          </Link>
        }
      />
      <ExamsClient
        exams={exams as any}
        total={total}
        page={page}
        pages={Math.ceil(total / limit)}
        classes={classes as any}
        currentClassId={classId}
        currentBatchId={batchId}
        currentStatus={params.status}
        currentType={params.type}
      />
    </div>
  )
}
