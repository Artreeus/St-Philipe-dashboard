import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const from = searchParams.get("from")
  const to = searchParams.get("to")

  const where: any = {}
  if (from || to) {
    where.createdAt = {}
    if (from) where.createdAt.gte = new Date(from)
    if (to) where.createdAt.lte = new Date(to + "T23:59:59")
  }

  const logs = await prisma.smsLog.findMany({
    where,
    select: { status: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  })

  const totals = { QUEUED: 0, SENT: 0, DELIVERED: 0, FAILED: 0 }
  for (const log of logs) {
    totals[log.status as keyof typeof totals] = (totals[log.status as keyof typeof totals] ?? 0) + 1
  }

  return NextResponse.json({ totals, total: logs.length })
}
