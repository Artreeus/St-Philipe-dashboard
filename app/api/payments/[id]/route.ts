import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const payment = await prisma.payment.findUnique({
    where: { id: Number(id), studentFee: { orgId } },
    include: {
      studentFee: {
        include: {
          student: {
            include: {
              class: { select: { name: true } },
              batch: { select: { name: true } },
              guardian: { select: { name: true, phone: true } },
            },
          },
          category: true,
        },
      },
      collectedBy: { select: { name: true } },
    },
  })
  if (!payment) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(payment)
}
