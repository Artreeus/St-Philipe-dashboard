import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getOrgId } from "@/lib/org"

const schema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  relation: z.string().min(1),
  profession: z.string().optional().nullable(),
  altPhone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
})

export async function GET(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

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
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  try {
    const guardian = await prisma.guardian.create({ data: { ...parsed.data, orgId } })
    return NextResponse.json(guardian, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Guardian with this phone already exists" }, { status: 409 })
  }
}
