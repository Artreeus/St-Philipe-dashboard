import { prisma } from "./prisma"

export async function generateReceiptNumber(): Promise<string> {
  const now = new Date()
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`
  const prefix = `SP-${ym}-`

  const last = await prisma.payment.findFirst({
    where: { receiptNumber: { startsWith: prefix } },
    orderBy: { receiptNumber: "desc" },
    select: { receiptNumber: true },
  })

  const seq = last ? parseInt(last.receiptNumber.slice(prefix.length), 10) + 1 : 1
  return `${prefix}${String(seq).padStart(4, "0")}`
}

export function recalcFeeStatus(paid: number, amount: number, discount: number, dueDate: Date | null): "PENDING" | "PARTIAL" | "PAID" | "OVERDUE" {
  const net = amount - discount
  if (paid >= net) return "PAID"
  if (paid > 0) return "PARTIAL"
  if (dueDate && dueDate < new Date()) return "OVERDUE"
  return "PENDING"
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

export function monthYearLabel(month: number | null, year: number | null): string {
  if (!month || !year) return "One-time"
  return `${MONTH_NAMES[month - 1]} ${year}`
}
