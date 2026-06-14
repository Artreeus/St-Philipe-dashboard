import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

export async function GET(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { searchParams } = req.nextUrl
  const month = searchParams.get("month") ? Number(searchParams.get("month")) : undefined
  const year = searchParams.get("year") ? Number(searchParams.get("year")) : new Date().getFullYear()

  const where: any = { orgId }
  if (month) where.month = month
  if (year) where.year = year

  const fees = await prisma.studentFee.findMany({
    where,
    include: {
      student: { include: { class: { select: { id: true, name: true, order: true } } } },
      payments: { select: { amount: true } },
      category: { select: { name: true } },
    },
  })

  // Group by class
  const classMap = new Map<number, { id: number; name: string; assigned: number; collected: number; due: number; count: number }>()

  for (const fee of fees) {
    const cls = fee.student.class
    if (!classMap.has(cls.id)) {
      classMap.set(cls.id, { id: cls.id, name: cls.name, assigned: 0, collected: 0, due: 0, count: 0 })
    }
    const entry = classMap.get(cls.id)!
    const net = fee.amount - fee.discount
    const paid = fee.payments.reduce((s, p) => s + p.amount, 0)
    entry.assigned += net
    entry.collected += paid
    entry.due += Math.max(0, net - paid)
    entry.count++
  }

  const summary = Array.from(classMap.values()).map(c => ({
    ...c,
    pct: c.assigned > 0 ? ((c.collected / c.assigned) * 100).toFixed(1) : "0.0",
  }))

  const totals = summary.reduce(
    (acc, c) => ({ assigned: acc.assigned + c.assigned, collected: acc.collected + c.collected, due: acc.due + c.due }),
    { assigned: 0, collected: 0, due: 0 }
  )

  return NextResponse.json({ summary, totals, month, year })
}
