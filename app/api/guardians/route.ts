import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

const schema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  relation: z.string().min(1),
  profession: z.string().optional().nullable(),
  altPhone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
})

export async function GET(req: Request) {
  const access = await requireOrgAccess(ROLES.GUARDIANS)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { searchParams } = new URL(req.url)
  const phone = searchParams.get("phone")
  const search = searchParams.get("search")

  const guardians = await prisma.guardian.findMany({
    where: phone
      ? { phone: { contains: phone }, orgId }
      : search
      ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { phone: { contains: search } }], orgId }
      : { orgId },
    include: { _count: { select: { studentGuardians: true } } },
    take: 20,
    orderBy: { name: "asc" },
  })
  return NextResponse.json(guardians)
}

export async function POST(req: Request) {
  const access = await requireOrgAccess(ROLES.GUARDIANS)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  try {
    const guardian = await prisma.guardian.create({ data: { ...parsed.data, orgId } })
    await logAction(userId, orgId, "CREATE", "Guardian", guardian.id, guardian.name, getClientIp(req))
    return NextResponse.json(guardian, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Guardian with this phone already exists" }, { status: 409 })
  }
}
