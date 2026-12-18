import { getOrgId } from "@/lib/org"
import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { PageHeader } from "@/components/ui/PageHeader"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Pencil, Plus, User, Phone, Calendar, BookOpen, Users, FileText } from "lucide-react"
import { getStudentResultPath, loadStudentResultCardData } from "@/lib/resultLink"
import { CopyResultLinkButton } from "@/components/results/CopyResultLinkButton"
import { StudentResultCard } from "@/components/results/StudentResultCard"

export default async function StudentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const orgId = await getOrgId(session)
  if (!orgId) redirect("/dashboard")

  const { id } = await params
  const student = await prisma.student.findFirst({
    where: { id, orgId },
    include: {
      class: true,
      batch: true,
      guardians: {
        include: {
          guardian: {
            include: {
              studentGuardians: {
                include: { student: { select: { id: true, name: true, studentId: true } } },
              },
            },
          },
        },
      },
    },
  })

  if (!student) notFound()

  const resultCardData = await loadStudentResultCardData(student.id, orgId)
  const resultPath = getStudentResultPath(student.id)
  const canOpenFullCard = session?.user?.role !== "RECEPTIONIST"

  const father = student.guardians.find(g => g.role === "FATHER")?.guardian ?? null
  const mother = student.guardians.find(g => g.role === "MOTHER")?.guardian ?? null

  const infoRow = (icon: React.ReactNode, label: string, value: React.ReactNode) => (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-[#1A2E6B]/5 flex items-center justify-center flex-shrink-0 mt-0.5">
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <div className="text-sm font-medium text-gray-900 mt-0.5">{value}</div>
      </div>
    </div>
  )

  const GuardianCard = ({ guardian, role }: { guardian: NonNullable<typeof father>; role: string }) => (
    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
      <p className="text-xs font-semibold text-[#C8922A] uppercase tracking-wide">{role}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-gray-400">Name</p>
          <p className="font-medium">{guardian.name}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Phone</p>
          <p className="font-medium">{guardian.phone}</p>
        </div>
        {guardian.whatsapp && (
          <div>
            <p className="text-xs text-gray-400">WhatsApp</p>
            <p className="font-medium">{guardian.whatsapp}</p>
          </div>
        )}
        {guardian.profession && (
          <div>
            <p className="text-xs text-gray-400">Profession</p>
            <p className="font-medium">{guardian.profession}</p>
          </div>
        )}
        {guardian.email && (
          <div>
            <p className="text-xs text-gray-400">Email</p>
            <p className="font-medium">{guardian.email}</p>
          </div>
        )}
        {guardian.address && (
          <div className="sm:col-span-2">
            <p className="text-xs text-gray-400">Address</p>
            <p className="font-medium">{guardian.address}</p>
          </div>
        )}
      </div>
      {guardian.studentGuardians.length > 1 && (
        <div>
          <p className="text-xs text-gray-400 mb-1">Other students</p>
          <div className="flex flex-wrap gap-2">
            {guardian.studentGuardians
              .filter(sg => sg.student.id !== student.id)
              .map(sg => (
                <Link key={sg.student.id} href={`/dashboard/students/${sg.student.id}`}
                  className="text-xs bg-[#1A2E6B]/5 text-[#1A2E6B] px-2 py-1 rounded hover:bg-[#1A2E6B]/10 transition">
                  {sg.student.name} ({sg.student.studentId})
                </Link>
              ))}
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title={student.name}
          subtitle={student.studentId}
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Students", href: "/dashboard/students" },
            { label: student.name },
          ]}
          action={
            <div className="flex items-center gap-2 flex-wrap">
              <CopyResultLinkButton path={resultPath} label="Result Link" />
              <Link href={`/dashboard/students/${student.id}/edit`}>
                <Button size="sm" variant="outline"><Pencil className="w-4 h-4" /> Edit</Button>
              </Link>
              <Link href="/dashboard/students/new">
                <Button size="sm"><Plus className="w-4 h-4" /> Add New</Button>
              </Link>
            </div>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — photo + status */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center gap-4">
          <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-[#1A2E6B]/10 flex-shrink-0">
            {student.photoUrl ? (
              <Image src={student.photoUrl} alt={student.name} width={112} height={112} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#1A2E6B]/10 flex items-center justify-center">
                <User className="w-12 h-12 text-[#1A2E6B]/30" />
              </div>
            )}
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900">{student.name}</h2>
            <p className="text-sm font-mono text-gray-500 mt-0.5">{student.studentId}</p>
            <div className="mt-2">
              <Badge variant={student.isActive ? "active" : "inactive"}>
                {student.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Middle column — student details */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-[#1A2E6B] mb-4 pb-2 border-b">Student Details</h3>
          {infoRow(<Phone className="w-4 h-4 text-[#1A2E6B]" />, "Phone", student.phone || "—")}
          {infoRow(<BookOpen className="w-4 h-4 text-[#1A2E6B]" />, "Class", student.class.name)}
          {infoRow(<Users className="w-4 h-4 text-[#1A2E6B]" />, "Batch", student.batch?.name || "—")}
          {infoRow(<FileText className="w-4 h-4 text-[#1A2E6B]" />, "Roll Number", student.roll || "—")}
          {student.religion && infoRow(<FileText className="w-4 h-4 text-[#1A2E6B]" />, "Religion", student.religion)}
          {infoRow(<Calendar className="w-4 h-4 text-[#1A2E6B]" />, "Admission Date",
            new Date(student.admissionDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
          )}
          {student.notes && infoRow(<FileText className="w-4 h-4 text-[#1A2E6B]" />, "Notes", student.notes)}
        </div>

        {/* Guardian cards */}
        {(father || mother) && (
          <div className="lg:col-span-3 bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-[#1A2E6B] mb-4 pb-2 border-b">Guardian Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {father && <GuardianCard guardian={father} role="Father" />}
              {mother && <GuardianCard guardian={mother} role="Mother" />}
            </div>
          </div>
        )}
        </div>
      </div>

      {resultCardData && (
        <StudentResultCard
          data={resultCardData}
          sharePath={resultPath}
          standalonePath={canOpenFullCard ? `/dashboard/result/student/${student.id}` : undefined}
        />
      )}
    </div>
  )
}
