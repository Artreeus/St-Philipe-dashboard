import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

export async function GET() {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const categories = await prisma.feeCategory.findMany({
    where: { orgId },
    orderBy: { name: "asc" },
    include: { _count: { select: { studentFees: true } } },
  })
  return NextResponse.json(categories)
}

export async function POST(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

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
      orgId,
    },
  })
  return NextResponse.json(category, { status: 201 })
}
