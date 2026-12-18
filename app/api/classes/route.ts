import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

const schema = z.object({ name: z.string().min(1), order: z.number().optional() })

export async function GET() {
  const access = await requireOrgAccess(ROLES.ALL)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const classes = await prisma.class.findMany({
    where: { orgId },
    include: {
      _count: { select: { students: true, batches: true } },
    },
    orderBy: { order: "asc" },
  })
  return NextResponse.json(classes)
}

export async function POST(req: Request) {
  const access = await requireOrgAccess(ROLES.ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  try {
    const cls = await prisma.class.create({ data: { ...parsed.data, orgId } })
    await logAction(userId, orgId, "CREATE", "Class", String(cls.id), cls.name, getClientIp(req))
    return NextResponse.json(cls, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Class name already exists" }, { status: 409 })
  }
}
