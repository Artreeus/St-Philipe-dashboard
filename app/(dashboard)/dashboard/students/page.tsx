import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { StudentTable } from "./StudentTable"
import { StudentFilters } from "./StudentFilters"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { Plus } from "lucide-react"
import { getStudentResultPath } from "@/lib/resultLink"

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
  const status = params.status === "inactive" ? "inactive" : "active"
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
      status === "active" ? { isActive: true } : { isActive: false },
    ],
  }

  const [students, total, classes] = await Promise.all([
    prisma.student.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        batch: { select: { id: true, name: true } },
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

  function buildStatusUrl(newStatus: string) {
    const q = new URLSearchParams()
    if (search) q.set("search", search)
    if (classId) q.set("classId", String(classId))
    if (batchId) q.set("batchId", String(batchId))
    q.set("status", newStatus)
    return `/dashboard/students?${q.toString()}`
  }

  const resultPaths = Object.fromEntries(
    students.map(s => [s.id, getStudentResultPath(s.id)])
  )

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={`${total} student${total !== 1 ? "s" : ""} total`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Students" }]}
        action={
          <Link href="/dashboard/students/new">
            <Button size="sm"><Plus className="w-4 h-4" /> Add New Student</Button>
          </Link>
        }
      />

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <Link
          href={buildStatusUrl("active")}
          className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${status === "active" ? "border-[#1A2E6B] text-[#1A2E6B]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
        >
          Current Students
        </Link>
        <Link
          href={buildStatusUrl("inactive")}
          className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${status === "inactive" ? "border-[#1A2E6B] text-[#1A2E6B]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
        >
          Previous Students
        </Link>
      </div>

      <StudentFilters classes={classes} currentClassId={classId} currentBatchId={batchId} currentStatus={status} currentSearch={search} />
      <StudentTable students={students} total={total} page={page} pages={Math.ceil(total / limit)} resultPaths={resultPaths} />
    </div>
  )
}
