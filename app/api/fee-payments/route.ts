import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"
import { generateReceiptNumber } from "@/lib/receipt"

const METHODS = ["CASH", "BKASH", "NAGAD", "BANK_TRANSFER"]

function isReceiptConflict(err: unknown): boolean {
  if (!err || typeof err !== "object") return false
  const e = err as { code?: unknown; meta?: { target?: unknown } }
  if (e.code !== "P2002") return false
  const target = e.meta?.target
  if (Array.isArray(target)) return target.includes("receiptNumber")
  if (typeof target === "string") return target.includes("receiptNumber")
  return false
}

export async function POST(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.FINANCE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const body = await req.json()
  const { studentId, amount, method, months, paidAt, year } = body

  if (!studentId || !amount || Number(amount) <= 0) {
    return NextResponse.json({ error: "studentId and a positive amount are required" }, { status: 400 })
  }
  if (!Array.isArray(months) || months.length === 0 || months.some((m: unknown) => typeof m !== "number" || !Number.isInteger(m) || m < 1 || m > 12)) {
    return NextResponse.json({ error: "Select at least one valid month" }, { status: 400 })
  }
  if (method && !METHODS.includes(method)) {
    return NextResponse.json({ error: "Invalid payment method" }, { status: 400 })
  }

  const date = paidAt ? new Date(paidAt) : new Date()
  if (Number.isNaN(date.getTime())) {
    return NextResponse.json({ error: "Invalid payment date" }, { status: 400 })
  }

  let billingYear = date.getFullYear()
  if (year !== undefined && year !== null && year !== "") {
    const parsedYear = Number(year)
    if (!Number.isInteger(parsedYear) || parsedYear < 2000 || parsedYear > 2100) {
      return NextResponse.json({ error: "Invalid billing year" }, { status: 400 })
    }
    billingYear = parsedYear
  }

  const student = await prisma.student.findUnique({ where: { id: studentId, orgId } })
  if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 })

  const include = {
    student: {
      select: {
        name: true,
        roll: true,
        class: { select: { name: true } },
        batch: { select: { name: true } },
      },
    },
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const receiptNumber = await generateReceiptNumber()
    try {
      const payment = await prisma.feePayment.create({
        data: {
          studentId,
          orgId,
          amount: Number(amount),
          method: method ?? "CASH",
          months,
          year: billingYear,
          paidAt: date,
          receiptNumber,
          collectedById: userId,
        },
        include,
      })

      await logAction(
        userId,
        orgId,
        "CREATE",
        "FeePayment",
        String(payment.id),
        `${payment.receiptNumber} · ${student.name} · ${payment.amount}`,
        getClientIp(req)
      )

      return NextResponse.json(payment, { status: 201 })
    } catch (err) {
      if (isReceiptConflict(err) && attempt < 4) continue
      throw err
    }
  }

  return NextResponse.json({ error: "Could not allocate receipt number. Please retry." }, { status: 409 })
}
