import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import Link from "next/link"
import { BarChart3 } from "lucide-react"
import { ResultListClient } from "./ResultListClient"

interface SearchParams {
  classId?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  page?: string
}

export default async function ResultPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams
  const classId = params.classId ? Number(params.classId) : undefined
  const status = params.status as any ?? undefined
  const dateFrom = params.dateFrom ?? undefined
  const dateTo = params.dateTo ?? undefined
  const page = Math.max(1, Number(params.page ?? "1"))
  const limit = 20

  const where: any = { orgId }
  if (classId) where.classId = classId
  if (status) where.status = status
  if (dateFrom || dateTo) {
    where.examDate = {}
    if (dateFrom) where.examDate.gte = new Date(dateFrom)
    if (dateTo) {
      const end = new Date(dateTo)
      end.setHours(23, 59, 59, 999)
      where.examDate.lte = end
    }
  }

  const [exams, total, classes] = await Promise.all([
    prisma.exam.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        batch: { select: { id: true, name: true } },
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
      select: { id: true, name: true },
    }),
  ])

  return (
    <div>
      <PageHeader
        title="Result"
        subtitle={`${total} exam${total !== 1 ? "s" : ""}`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Result" }]}
        action={
          <Link href="/dashboard/result/average">
            <Button size="sm">
              <BarChart3 className="w-4 h-4" /> Average &amp; Result Cards
            </Button>
          </Link>
        }
      />
      <ResultListClient
        exams={exams as any}
        total={total}
        page={page}
        pages={Math.ceil(total / limit)}
        classes={classes}
        currentClassId={classId}
        currentStatus={params.status}
        currentDateFrom={dateFrom}
        currentDateTo={dateTo}
      />
    </div>
  )
}
