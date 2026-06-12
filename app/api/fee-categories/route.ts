import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const categories = await prisma.feeCategory.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { studentFees: true } } },
  })
  return NextResponse.json(categories)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, amount, isRecurring, description } = body
  if (!name || amount === undefined) {
    return NextResponse.json({ error: "name and amount are required" }, { status: 400 })
  }
  const category = await prisma.feeCategory.create({
    data: {
      name,
      amount: Number(amount),
      isRecurring: isRecurring ?? true,
      description: description || null,
    },
  })
  return NextResponse.json(category, { status: 201 })
}
