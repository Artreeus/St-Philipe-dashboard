import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { StatCard } from "@/components/dashboard/StatCard"
import { DashboardCharts } from "@/components/dashboard/DashboardCharts"
import {
  Users,
  GraduationCap,
  ClipboardList,
  MessageSquare,
  AlertCircle,
  Building2,
} from "lucide-react"
import type { RoleName } from "@prisma/client"

export default async function DashboardPage() {
  const session = await auth()
  const role = session?.user?.role as RoleName
  const name = session?.user?.name ?? "User"

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const SHORT_MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

  const [
    totalStudents,
    activeStudents,
    newThisMonth,
    activeBatches,
    totalClasses,
    staffCount,
    totalDueAgg,
    smsSentThisMonth,
    allClasses,
    collectedThisMonthAgg,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.student.count({ where: { isActive: true } }),
    prisma.student.count({ where: { admissionDate: { gte: startOfMonth } } }),
    prisma.batch.count({ where: { isActive: true } }),
    prisma.class.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.studentFee.aggregate({ where: { status: { in: ["PENDING", "OVERDUE"] } }, _sum: { amount: true } }),
    prisma.smsLog.count({ where: { createdAt: { gte: startOfMonth }, status: { in: ["SENT", "DELIVERED"] } } }),
    prisma.class.findMany({ include: { _count: { select: { students: true } } }, orderBy: { name: "asc" } }),
    prisma.payment.aggregate({ where: { paidAt: { gte: startOfMonth } }, _sum: { amount: true } }),
  ])

  const totalDue = totalDueAgg._sum.amount ?? 0
  const collectedThisMonth = collectedThisMonthAgg._sum.amount ?? 0

  // Build monthly admissions for last 6 months
  const monthlyAdmissions = await Promise.all(
    Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      const end = new Date(now.getFullYear(), now.getMonth() - (5 - i) + 1, 1)
      return prisma.student.count({ where: { admissionDate: { gte: d, lt: end } } }).then(count => ({
        month: SHORT_MONTHS[d.getMonth()],
        count,
      }))
    })
  )

  const studentsByClass = allClasses
    .filter(c => c._count.students > 0)
    .map(c => ({ name: c.name, students: c._count.students }))
    .slice(0, 8)

  const feeCollection = [
    { name: "Collected", value: collectedThisMonth },
    { name: "Outstanding", value: totalDue },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A2E6B]">
          Welcome back, {name.split(" ")[0]}!
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          St. Philipe Academic — Coaching Centre Management
        </p>
      </div>

      {(role === "SUPER_ADMIN" || role === "ADMIN") && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Active Students"
            value={activeStudents}
            subtitle={`${totalStudents} total enrolled`}
            icon={GraduationCap}
            color="primary"
          />
          <StatCard
            title="Active Batches"
            value={activeBatches}
            subtitle={`Across ${totalClasses} class${totalClasses !== 1 ? "es" : ""}`}
            icon={Building2}
            color="secondary"
          />
          <StatCard
            title="New This Month"
            value={newThisMonth}
            subtitle="Admissions this month"
            icon={Users}
            color="accent"
          />
          <StatCard
            title="Staff Members"
            value={staffCount}
            subtitle="Active users"
            icon={Users}
            color="success"
          />
          <StatCard
            title="Total Due"
            value={`৳${totalDue.toLocaleString()}`}
            subtitle="Outstanding fees"
            icon={AlertCircle}
            color="destructive"
          />
          <StatCard
            title="SMS This Month"
            value={smsSentThisMonth}
            subtitle="Messages sent"
            icon={MessageSquare}
            color="primary"
          />
        </div>
      )}

      {role === "TEACHER" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title="Active Students"
            value={activeStudents}
            subtitle="Total active students"
            icon={GraduationCap}
            color="primary"
          />
          <StatCard
            title="Active Batches"
            value={activeBatches}
            subtitle="Currently running"
            icon={Building2}
            color="secondary"
          />
          <StatCard
            title="Pending Marks"
            value="—"
            subtitle="Available in Phase 3"
            icon={ClipboardList}
            color="accent"
          />
        </div>
      )}

      {role === "ACCOUNTANT" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title="Total Due"
            value={`৳${totalDue.toLocaleString()}`}
            subtitle="Outstanding fees"
            icon={AlertCircle}
            color="destructive"
          />
          <StatCard
            title="Active Students"
            value={activeStudents}
            subtitle={`${newThisMonth} new this month`}
            icon={GraduationCap}
            color="primary"
          />
          <StatCard
            title="Batches"
            value={activeBatches}
            subtitle={`Across ${totalClasses} classes`}
            icon={Building2}
            color="secondary"
          />
        </div>
      )}

      {role === "RECEPTIONIST" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            title="Active Students"
            value={activeStudents}
            subtitle={`${totalStudents} total enrolled`}
            icon={GraduationCap}
            color="primary"
          />
          <StatCard
            title="New This Month"
            value={newThisMonth}
            subtitle="Admissions this month"
            icon={Users}
            color="secondary"
          />
        </div>
      )}

      {(role === "SUPER_ADMIN" || role === "ADMIN") && (
        <DashboardCharts
          monthlyAdmissions={monthlyAdmissions}
          studentsByClass={studentsByClass}
          feeCollection={feeCollection}
        />
      )}

      <div className="bg-[#1A2E6B]/5 border border-[#1A2E6B]/20 rounded-xl p-4 flex items-start gap-3">
        <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
        <div>
          <p className="text-[#1A2E6B] text-sm font-semibold">System Fully Operational</p>
          <p className="text-gray-600 text-xs mt-0.5">
            All modules active — students, exams, fees, SMS, reports, broadcast notices, staff management, and settings.
          </p>
        </div>
      </div>
    </div>
  )
}
