import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { StudentTable } from "./StudentTable"
import { StudentFilters } from "./StudentFilters"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { Plus } from "lucide-react"

interface SearchParams {
  search?: string
  classId?: string
  batchId?: string
  status?: string
  page?: string
}

export default async function StudentsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams
  const search = params.search ?? ""
  const classId = params.classId ? Number(params.classId) : undefined
  const batchId = params.batchId ? Number(params.batchId) : undefined
  const status = params.status
  const page = Math.max(1, Number(params.page ?? "1"))
  const limit = 20

  const where = {
    AND: [
      { orgId },
      search ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { studentId: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
        ],
      } : {},
      classId ? { classId } : {},
      batchId ? { batchId } : {},
      status === "active" ? { isActive: true } : status === "inactive" ? { isActive: false } : {},
    ],
  }

  const [students, total, classes] = await Promise.all([
    prisma.student.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        batch: { select: { id: true, name: true } },
        guardian: { select: { name: true, phone: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.student.count({ where }),
    prisma.class.findMany({
      where: { orgId },
      include: { batches: { where: { isActive: true }, select: { id: true, name: true } } },
      orderBy: { order: "asc" },
    }),
  ])

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={`${total} student${total !== 1 ? "s" : ""} total`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Students" }]}
        action={
          <Link href="/dashboard/students/new">
            <Button size="sm"><Plus className="w-4 h-4" /> Add Student</Button>
          </Link>
        }
      />
      <StudentFilters classes={classes} currentClassId={classId} currentBatchId={batchId} currentStatus={status} currentSearch={search} />
      <StudentTable students={students} total={total} page={page} pages={Math.ceil(total / limit)} />
    </div>
  )
}
