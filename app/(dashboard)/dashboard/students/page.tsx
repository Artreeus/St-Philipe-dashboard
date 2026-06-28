import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { StudentTable } from "./StudentTable"
import { StudentFilters } from "./StudentFilters"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { Plus } from "lucide-react"
import { renderTemplate } from "@/lib/mimsms"

const DEFAULT_ENROLL_BODY =
  "Dear {guardian_name}, {student_name} has been successfully admitted to {class_name}. Student ID: {student_id}. Welcome to St. Philipe Academic!"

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

  const [students, total, classes, enrollTemplate] = await Promise.all([
    prisma.student.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        batch: { select: { id: true, name: true } },
        guardians: { include: { guardian: { select: { name: true, phone: true } } } },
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
    prisma.smsTemplate.findFirst({ where: { name: "admission_confirm", isActive: true, orgId } }),
  ])

  const enrollBody = enrollTemplate?.body ?? DEFAULT_ENROLL_BODY

  const rows = students.map(s => {
    const primaryGuardian =
      s.guardians.find(g => g.role === "FATHER")?.guardian ??
      s.guardians.find(g => g.role === "MOTHER")?.guardian ??
      s.guardians[0]?.guardian ?? null

    return {
      ...s,
      guardian: primaryGuardian,
      enrollRecipient: s.phone || primaryGuardian?.phone || null,
      enrollPreview: renderTemplate(enrollBody, {
        guardian_name: primaryGuardian?.name ?? "Guardian",
        student_name: s.name,
        class_name: s.class.name,
        student_id: s.studentId,
      }),
    }
  })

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
      <StudentTable students={rows} total={total} page={page} pages={Math.ceil(total / limit)} />
    </div>
  )
}
