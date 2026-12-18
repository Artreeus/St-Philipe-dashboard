import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, User } from "lucide-react"
import { auth } from "@/auth"
import { getOrgId } from "@/lib/org"
import { getStudentResultPath, loadStudentResultCardData } from "@/lib/resultLink"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { StudentResultCard } from "@/components/results/StudentResultCard"

type Params = { params: Promise<{ id: string }> }

export default async function DashboardStudentResultCardPage({ params }: Params) {
  const session = await auth()
  const orgId = await getOrgId(session)
  if (!orgId) redirect("/dashboard")

  const { id } = await params
  const data = await loadStudentResultCardData(id, orgId)
  if (!data) notFound()

  const sharePath = getStudentResultPath(id)
  const role = session?.user?.role
  const canOpenProfile = role === "SUPER_ADMIN" || role === "ADMIN" || role === "RECEPTIONIST" || role === "READ_ONLY"

  return (
    <div className="space-y-4">
      <div className="print:hidden">
        <PageHeader
          title={`${data.student.name} — Result Card`}
          subtitle={`${data.student.className}${data.student.batchName ? ` · ${data.student.batchName}` : ""}${data.student.roll ? ` · Roll ${data.student.roll}` : ""}`}
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Result", href: "/dashboard/result" },
            { label: "Average Results", href: "/dashboard/result/average" },
            { label: data.student.name },
          ]}
          action={
            <div className="flex items-center gap-2 flex-wrap">
              <Link href="/dashboard/result/average">
                <Button size="sm" variant="outline">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </Button>
              </Link>
              {canOpenProfile && (
                <Link href={`/dashboard/students/${data.student.id}`}>
                  <Button size="sm" variant="outline">
                    <User className="w-3.5 h-3.5" /> Student Profile
                  </Button>
                </Link>
              )}
            </div>
          }
        />
      </div>
      <div className="max-w-5xl mx-auto">
        <StudentResultCard data={data} sharePath={sharePath} />
      </div>
    </div>
  )
}
