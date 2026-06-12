import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const month = searchParams.get("month") ? Number(searchParams.get("month")) : undefined
  const year  = searchParams.get("year")  ? Number(searchParams.get("year"))  : undefined

  const where: any = {}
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
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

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
      createdById: session.user.id,
    },
    include: { createdBy: { select: { name: true } } },
  })

  return NextResponse.json(expense, { status: 201 })
}
