import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const fees = await prisma.studentFee.findMany({
    where: { studentId: id, orgId },
    include: {
      category: { select: { id: true, name: true, isRecurring: true } },
      payments: {
        select: { id: true, amount: true, method: true, receiptNumber: true, paidAt: true },
        orderBy: { paidAt: "desc" },
      },
    },
    orderBy: [{ year: "desc" }, { month: "desc" }, { createdAt: "desc" }],
  })
  return NextResponse.json(fees)
}
