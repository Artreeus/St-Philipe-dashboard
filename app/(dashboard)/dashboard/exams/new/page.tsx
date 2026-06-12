import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { NewExamForm } from "./NewExamForm"

export default async function NewExamPage() {
  const classes = await prisma.class.findMany({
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
