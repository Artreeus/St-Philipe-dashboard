import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

export async function GET(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { searchParams } = req.nextUrl
  const status = searchParams.get("status") as any ?? undefined
  const examId = searchParams.get("examId") ? Number(searchParams.get("examId")) : undefined
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
  const limit = 25

  const where: any = { orgId }
  if (status) where.status = status
  if (examId) where.examId = examId

  const [logs, total] = await Promise.all([
    prisma.smsLog.findMany({
      where,
      include: {
        student: { select: { name: true, studentId: true } },
        exam: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.smsLog.count({ where }),
  ])

  return NextResponse.json({ logs, total, page, pages: Math.ceil(total / limit) })
}
