import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const payment = await prisma.payment.findUnique({
    where: { id: Number(id) },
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
