import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { ExpensesClient } from "./ExpensesClient"

interface SearchParams { month?: string; year?: string }

export default async function ExpensesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams
  const now = new Date()
  const month = params.month ? Number(params.month) : now.getMonth() + 1
  const year  = params.year  ? Number(params.year)  : now.getFullYear()

  const expenses = await prisma.expense.findMany({
    where: { orgId, month, year },
    include: { createdBy: { select: { name: true } } },
    orderBy: { date: "desc" },
  })

  const totalThisMonth = expenses.reduce((s, e) => s + e.amount, 0)

  // breakdown by category for summary bar
  const byCategory: Record<string, number> = {}
  expenses.forEach(e => { byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount })

  return (
    <div>
      <PageHeader
        title="Expenses"
        subtitle={`${expenses.length} record${expenses.length !== 1 ? "s" : ""} · Total: BDT ${totalThisMonth.toLocaleString()}`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Expenses" }]}
      />
      <ExpensesClient
        expenses={expenses as any}
        byCategory={byCategory}
        total={totalThisMonth}
        currentMonth={month}
        currentYear={year}
      />
    </div>
  )
}
