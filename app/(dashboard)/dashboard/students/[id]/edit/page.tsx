import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui/PageHeader"
import { StudentForm } from "@/components/students/StudentForm"

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const { id } = await params
  const [student, classes] = await Promise.all([
    prisma.student.findFirst({
      where: { id, orgId },
      include: {
        guardians: { include: { guardian: true } },
      },
    }),
    prisma.class.findMany({ where: { orgId }, orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ])

  if (!student) notFound()

  const fatherRecord = student.guardians.find(g => g.role === "FATHER")?.guardian ?? null
  const motherRecord = student.guardians.find(g => g.role === "MOTHER")?.guardian ?? null

  return (
    <div>
      <PageHeader
        title="Edit Student"
        subtitle={student.studentId}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Students", href: "/dashboard/students" },
          { label: student.name, href: `/dashboard/students/${student.id}` },
          { label: "Edit" },
        ]}
      />
      <StudentForm
        classes={classes}
        mode="edit"
        initialData={{
          id: student.id,
          name: student.name,
          phone: student.phone ?? undefined,
          photoUrl: student.photoUrl,
          classId: student.classId,
          batchId: student.batchId,
          roll: student.roll ?? undefined,
          admissionDate: student.admissionDate.toISOString(),
          notes: student.notes ?? undefined,
          religion: student.religion ?? undefined,
          father: fatherRecord ? {
            id: fatherRecord.id,
            name: fatherRecord.name,
            phone: fatherRecord.phone,
            whatsapp: fatherRecord.whatsapp,
            profession: fatherRecord.profession,
            email: fatherRecord.email,
          } : null,
          mother: motherRecord ? {
            id: motherRecord.id,
            name: motherRecord.name,
            phone: motherRecord.phone,
            whatsapp: motherRecord.whatsapp,
            profession: motherRecord.profession,
            email: motherRecord.email,
          } : null,
        }}
      />
    </div>
  )
}
