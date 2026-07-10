import { prisma } from "./prisma"

export async function generateReceiptNumber(): Promise<string> {
  const now = new Date()
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`
  const prefix = `SP-${ym}-`

  const [lastPayment, lastFeePayment] = await Promise.all([
    prisma.payment.findFirst({
      where: { receiptNumber: { startsWith: prefix } },
      orderBy: { receiptNumber: "desc" },
      select: { receiptNumber: true },
    }),
    prisma.feePayment.findFirst({
      where: { receiptNumber: { startsWith: prefix } },
      orderBy: { receiptNumber: "desc" },
      select: { receiptNumber: true },
    }),
  ])

  const maxSeq = Math.max(
    lastPayment ? parseInt(lastPayment.receiptNumber.slice(prefix.length), 10) : 0,
    lastFeePayment ? parseInt(lastFeePayment.receiptNumber.slice(prefix.length), 10) : 0,
  )
  return `${prefix}${String(maxSeq + 1).padStart(4, "0")}`
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

export const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]
