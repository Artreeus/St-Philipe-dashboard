import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { NewExamForm } from "./NewExamForm"

export default async function NewExamPage() {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const classes = await prisma.class.findMany({
    where: { orgId },
    orderBy: { order: "asc" },
    include: { batches: { where: { isActive: true }, select: { id: true, name: true } } },
  })

  return (
    <div>
      <PageHeader
        title="Create Exam"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Exams", href: "/dashboard/exams" },
          { label: "Create Exam" },
        ]}
      />
      <NewExamForm classes={classes as any} />
    </div>
  )
}
