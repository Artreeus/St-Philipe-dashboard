import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const updated = await prisma.feeCategory.update({
    where: { id: Number(id), orgId },
    data: {
      name: body.name,
      amount: body.amount !== undefined ? Number(body.amount) : undefined,
      isRecurring: body.isRecurring,
      description: body.description ?? null,
      isActive: body.isActive,
    },
  })
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const count = await prisma.studentFee.count({ where: { categoryId: Number(id), orgId } })
  if (count > 0) {
    return NextResponse.json({ error: "Cannot delete — this category has assigned fees" }, { status: 400 })
  }
  await prisma.feeCategory.delete({ where: { id: Number(id), orgId } })
  return NextResponse.json({ ok: true })
}
