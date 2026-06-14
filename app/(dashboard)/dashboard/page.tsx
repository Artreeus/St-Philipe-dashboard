import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"
import { StatCard } from "@/components/dashboard/StatCard"
import { DashboardCharts } from "@/components/dashboard/DashboardCharts"
import {
  Users, GraduationCap, MessageSquare, AlertCircle,
  TrendingUp, Receipt, BookOpen, Wallet,
} from "lucide-react"
import { auth } from "@/auth"
import type { RoleName } from "@prisma/client"

export default async function DashboardPage() {
  const session = await auth()
  const role = session?.user?.role as RoleName
  const name = session?.user?.name ?? "User"

  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard/organizations")

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const SHORT_MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

  const [
    totalStudents,
    activeStudents,
    newThisMonth,
    staffCount,
    totalDueAgg,
    smsSentThisMonth,
    collectedThisMonthAgg,
    expensesThisMonthAgg,
    totalExams,
    allClassesWithBatches,
    salaryExpensesAgg,
  ] = await Promise.all([
    prisma.student.count({ where: { orgId } }),
    prisma.student.count({ where: { orgId, isActive: true } }),
    prisma.student.count({ where: { orgId, admissionDate: { gte: startOfMonth } } }),
    prisma.user.count({ where: { orgId, isActive: true } }),
    prisma.studentFee.aggregate({ where: { orgId, status: { in: ["PENDING", "OVERDUE"] } }, _sum: { amount: true } }),
    prisma.smsLog.count({ where: { orgId, createdAt: { gte: startOfMonth }, status: { in: ["SENT", "DELIVERED"] } } }),
    prisma.payment.aggregate({ where: { paidAt: { gte: startOfMonth }, studentFee: { orgId } }, _sum: { amount: true } }),
    prisma.expense.aggregate({ where: { orgId, month: now.getMonth() + 1, year: now.getFullYear() }, _sum: { amount: true } }),
    prisma.exam.count({ where: { orgId } }),
    prisma.class.findMany({
      where: { orgId },
      include: {
        batches: {
          where: { orgId },
          select: { name: true, _count: { select: { students: true } } },
        },
      },
      orderBy: { order: "asc" },
    }),
    prisma.expense.aggregate({
      where: {
        orgId,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        category: { contains: "Salary", mode: "insensitive" },
      },
      _sum: { amount: true },
    }),
  ])

  const totalDue = totalDueAgg._sum.amount ?? 0
  const collectedThisMonth = collectedThisMonthAgg._sum.amount ?? 0
  const expensesThisMonth = expensesThisMonthAgg._sum.amount ?? 0
  const salaryThisMonth = salaryExpensesAgg._sum.amount ?? 0

  const monthlyAdmissions = await Promise.all(
    Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      const end = new Date(now.getFullYear(), now.getMonth() - (5 - i) + 1, 1)
      return prisma.student.count({ where: { orgId, admissionDate: { gte: d, lt: end } } }).then(count => ({
        month: SHORT_MONTHS[d.getMonth()],
        count,
      }))
    })
  )

  const allBatchNames = Array.from(
    new Set(allClassesWithBatches.flatMap(c => c.batches.map(b => b.name)))
  )

  const studentsByClassAndBatch = allClassesWithBatches
    .filter(c => c.batches.some(b => b._count.students > 0))
    .map(c => {
      const row: Record<string, string | number> = { name: c.name }
      for (const b of c.batches) row[b.name] = b._count.students
      return row
    })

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
        <>
          {/* Row 1 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Students"
              value={activeStudents}
              subtitle={`${totalStudents} enrolled · ${newThisMonth} new this month`}
              icon={GraduationCap}
              color="primary"
            />
            <StatCard
              title="Batch SMS"
              value={smsSentThisMonth}
              subtitle="Messages sent this month"
              icon={MessageSquare}
              color="secondary"
            />
            <StatCard
              title="Expenses"
              value={`৳${expensesThisMonth.toLocaleString()}`}
              subtitle="Total expenses this month"
              icon={Receipt}
              color="destructive"
            />
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Salary Statement"
              value={`৳${salaryThisMonth.toLocaleString()}`}
              subtitle={`${staffCount} active staff members`}
              icon={Wallet}
              color="accent"
            />
            <StatCard
              title="Exam Sheets"
              value={totalExams}
              subtitle="Total assessments created"
              icon={BookOpen}
              color="success"
            />
            <StatCard
              title="Total Earning"
              value={`৳${collectedThisMonth.toLocaleString()}`}
              subtitle="Collected this month"
              icon={TrendingUp}
              color="primary"
            />
          </div>
        </>
      )}

      {role === "TEACHER" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Active Students" value={activeStudents} subtitle="Total active students" icon={GraduationCap} color="primary" />
          <StatCard title="Exam Sheets" value={totalExams} subtitle="Total assessments" icon={BookOpen} color="secondary" />
          <StatCard title="New This Month" value={newThisMonth} subtitle="Admissions this month" icon={Users} color="accent" />
        </div>
      )}

      {role === "ACCOUNTANT" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Total Earning" value={`৳${collectedThisMonth.toLocaleString()}`} subtitle="Collected this month" icon={TrendingUp} color="primary" />
          <StatCard title="Total Due" value={`৳${totalDue.toLocaleString()}`} subtitle="Outstanding fees" icon={AlertCircle} color="destructive" />
          <StatCard title="Expenses" value={`৳${expensesThisMonth.toLocaleString()}`} subtitle="This month" icon={Receipt} color="accent" />
        </div>
      )}

      {role === "RECEPTIONIST" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard title="Active Students" value={activeStudents} subtitle={`${totalStudents} total enrolled`} icon={GraduationCap} color="primary" />
          <StatCard title="New This Month" value={newThisMonth} subtitle="Admissions this month" icon={Users} color="secondary" />
        </div>
      )}

      {(role === "SUPER_ADMIN" || role === "ADMIN") && (
        <DashboardCharts
          monthlyAdmissions={monthlyAdmissions}
          studentsByClassAndBatch={studentsByClassAndBatch}
          batchNames={allBatchNames}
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
