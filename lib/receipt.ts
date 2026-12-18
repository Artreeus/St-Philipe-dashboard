import { prisma } from "./prisma"

export async function generateReceiptNumber(): Promise<string> {
  const now = new Date()
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`
  const prefix = `SP-${ym}-`

  const [payments, feePayments] = await Promise.all([
    prisma.payment.findMany({
      where: { receiptNumber: { startsWith: prefix } },
      select: { receiptNumber: true },
    }),
    prisma.feePayment.findMany({
      where: { receiptNumber: { startsWith: prefix } },
      select: { receiptNumber: true },
    }),
  ])

  let maxSeq = 0
  for (const row of [...payments, ...feePayments]) {
    const seq = Number.parseInt(row.receiptNumber.slice(prefix.length), 10)
    if (Number.isFinite(seq) && seq > maxSeq) maxSeq = seq
  }

  return `${prefix}${String(maxSeq + 1).padStart(4, "0")}`
}
