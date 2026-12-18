import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, ROLES } from "@/lib/authz"

export async function GET(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.SUPER_ADMIN)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { searchParams } = req.nextUrl
  const userId = searchParams.get("userId") ?? undefined
  const action = searchParams.get("action") ?? undefined
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
  const limit = 30

  const where: any = { orgId }
  if (userId) where.userId = userId
  if (action) where.action = { contains: action, mode: "insensitive" }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: { user: { select: { name: true, role: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ])

  return NextResponse.json({ logs, total, page, pages: Math.ceil(total / limit) })
}
