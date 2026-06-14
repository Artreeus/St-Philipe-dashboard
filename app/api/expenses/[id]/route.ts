import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { getOrgId } from "@/lib/org"

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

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

  return NextResponse.json(expense)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  await prisma.expense.delete({ where: { id: Number(id), orgId } })
  return NextResponse.json({ ok: true })
}
