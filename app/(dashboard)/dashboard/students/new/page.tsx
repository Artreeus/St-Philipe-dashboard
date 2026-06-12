import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { StudentForm } from "@/components/students/StudentForm"

export default async function NewStudentPage() {
  const classes = await prisma.class.findMany({
    orderBy: { order: "asc" },
    select: { id: true, name: true },
  })

  return (
    <div>
      <PageHeader
        title="Add Student"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Students", href: "/dashboard/students" },
          { label: "Add Student" },
        ]}
      />
      <StudentForm classes={classes} mode="create" />
    </div>
  )
}
