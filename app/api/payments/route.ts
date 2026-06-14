import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { generateReceiptNumber, recalcFeeStatus } from "@/lib/receipt"
import { getOrgId } from "@/lib/org"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const { studentFeeId, amount, method, paidAt, notes } = body

  if (!studentFeeId || !amount) {
    return NextResponse.json({ error: "studentFeeId and amount required" }, { status: 400 })
  }

  const fee = await prisma.studentFee.findUnique({
    where: { id: Number(studentFeeId), orgId },
    include: { payments: { select: { amount: true } } },
  })
  if (!fee) return NextResponse.json({ error: "Fee not found" }, { status: 404 })
  if (fee.status === "WAIVED") return NextResponse.json({ error: "Fee is waived" }, { status: 400 })

  const receiptNumber = await generateReceiptNumber()

  const payment = await prisma.payment.create({
    data: {
      studentFeeId: Number(studentFeeId),
      amount: Number(amount),
      method: method ?? "CASH",
      receiptNumber,
      paidAt: paidAt ? new Date(paidAt) : new Date(),
      collectedById: session.user.id,
      notes: notes || null,
    },
    include: {
      studentFee: {
        include: {
          student: { select: { name: true, studentId: true, class: { select: { name: true } } } },
          category: { select: { name: true } },
        },
      },
      collectedBy: { select: { name: true } },
    },
  })

  // recalculate status
  const paidTotal = fee.payments.reduce((s, p) => s + p.amount, 0) + Number(amount)
  const newStatus = recalcFeeStatus(paidTotal, fee.amount, fee.discount, fee.dueDate)
  await prisma.studentFee.update({ where: { id: Number(studentFeeId) }, data: { status: newStatus } })

  return NextResponse.json(payment, { status: 201 })
}
