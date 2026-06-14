import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { recalcFeeStatus } from "@/lib/receipt"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const fee = await prisma.studentFee.findUnique({
    where: { id: Number(id), orgId },
    include: {
      student: { select: { id: true, name: true, studentId: true, class: { select: { name: true } } } },
      category: true,
      payments: {
        include: { collectedBy: { select: { name: true } } },
        orderBy: { paidAt: "desc" },
      },
    },
  })
  if (!fee) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(fee)
}

export async function PUT(req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const updated = await prisma.studentFee.update({
    where: { id: Number(id), orgId },
    data: {
      amount: body.amount !== undefined ? Number(body.amount) : undefined,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
      discount: body.discount !== undefined ? Number(body.discount) : undefined,
      status: body.status,
      waiverReason: body.waiverReason ?? undefined,
    },
  })
  return NextResponse.json(updated)
}
