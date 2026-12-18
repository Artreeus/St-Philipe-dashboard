import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.FINANCE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  const { title, amount, category, month, year, date, notes } = await req.json()

  const expense = await prisma.expense.update({
    where: { id: Number(id), orgId },
    data: {
      ...(title    !== undefined && { title }),
      ...(amount   !== undefined && { amount: Number(amount) }),
      ...(category !== undefined && { category }),
      ...(month    !== undefined && { month: Number(month) }),
      ...(year     !== undefined && { year: Number(year) }),
      ...(date     !== undefined && { date: new Date(date) }),
      ...(notes    !== undefined && { notes: notes || null }),
    },
    include: { createdBy: { select: { name: true } } },
  })

  await logAction(userId, orgId, "UPDATE", "Expense", id, expense.title, getClientIp(req))
  return NextResponse.json(expense)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await requireOrgAccess(ROLES.FINANCE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const { id } = await params
  await prisma.expense.delete({ where: { id: Number(id), orgId } })
  await logAction(userId, orgId, "DELETE", "Expense", id, undefined, getClientIp(req))
  return NextResponse.json({ ok: true })
}
