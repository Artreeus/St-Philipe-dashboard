import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { SmsLogsClient } from "./SmsLogsClient"

interface SearchParams { status?: string; page?: string }

export default async function SmsLogsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams
  const status = params.status as any ?? undefined
  const page = Math.max(1, Number(params.page ?? "1"))
  const limit = 25

  const where: any = { orgId }
  if (status) where.status = status

  const [logs, total] = await Promise.all([
    prisma.smsLog.findMany({
      where,
      include: {
        student: { select: { name: true, studentId: true } },
        exam: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.smsLog.count({ where }),
  ])

  return (
    <div>
      <PageHeader
        title="SMS Logs"
        subtitle={`${total} message${total !== 1 ? "s" : ""} total`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "SMS Logs" }]}
      />
      <SmsLogsClient logs={logs as any} total={total} page={page} pages={Math.ceil(total / limit)} currentStatus={params.status} />
    </div>
  )
}
