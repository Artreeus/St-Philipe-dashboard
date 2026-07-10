import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { getOrgId } from "@/lib/org"
import { generateReceiptNumber } from "@/lib/receipt"

const METHODS = ["CASH", "BKASH", "NAGAD", "BANK_TRANSFER"]

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const { studentId, amount, method, months, paidAt } = body

  if (!studentId || !amount || Number(amount) <= 0) {
    return NextResponse.json({ error: "studentId and a positive amount are required" }, { status: 400 })
  }
  if (!Array.isArray(months) || months.length === 0 || months.some((m: unknown) => typeof m !== "number" || m < 1 || m > 12)) {
    return NextResponse.json({ error: "Select at least one valid month" }, { status: 400 })
  }
  if (method && !METHODS.includes(method)) {
    return NextResponse.json({ error: "Invalid payment method" }, { status: 400 })
  }

  const student = await prisma.student.findUnique({ where: { id: studentId, orgId } })
  if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 })

  const date = paidAt ? new Date(paidAt) : new Date()
  const receiptNumber = await generateReceiptNumber()

  const payment = await prisma.feePayment.create({
    data: {
      studentId,
      orgId,
      amount: Number(amount),
      method: method ?? "CASH",
      months,
      year: date.getFullYear(),
      paidAt: date,
      receiptNumber,
      collectedById: session.user.id,
    },
    include: {
      student: {
        select: {
          name: true,
          roll: true,
          class: { select: { name: true } },
          batch: { select: { name: true } },
        },
      },
    },
  })

  return NextResponse.json(payment, { status: 201 })
}
