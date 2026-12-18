import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

export async function GET(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.FINANCE)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { searchParams } = new URL(req.url)
  const month = searchParams.get("month") ? Number(searchParams.get("month")) : undefined
  const year  = searchParams.get("year")  ? Number(searchParams.get("year"))  : undefined

  const where: any = { orgId }
  if (month) where.month = month
  if (year)  where.year  = year

  const expenses = await prisma.expense.findMany({
    where,
    include: { createdBy: { select: { name: true } } },
    orderBy: { date: "desc" },
  })

  return NextResponse.json(expenses)
}

export async function POST(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.FINANCE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { title, amount, category, month, year, date, notes } = await req.json()
  if (!title || !amount || !category || !month || !year) {
    return NextResponse.json({ error: "title, amount, category, month, year are required" }, { status: 400 })
  }

  const expense = await prisma.expense.create({
    data: {
      title,
      amount: Number(amount),
      category,
      month: Number(month),
      year: Number(year),
      date: date ? new Date(date) : new Date(),
      notes: notes || null,
      orgId,
      createdById: userId,
    },
    include: { createdBy: { select: { name: true } } },
  })
  await logAction(userId, orgId, "CREATE", "Expense", String(expense.id), `${expense.title} (${expense.amount})`, getClientIp(req))

  return NextResponse.json(expense, { status: 201 })
}
