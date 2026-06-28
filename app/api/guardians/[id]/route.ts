import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getOrgId } from "@/lib/org"

const schema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().min(1).optional(),
  relation: z.string().min(1).optional(),
  profession: z.string().optional().nullable(),
  altPhone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
})

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const guardian = await prisma.guardian.findUnique({
    where: { id, orgId },
    include: { studentGuardians: { include: { student: { include: { class: true, batch: true } } } } },
  })
  if (!guardian) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(guardian)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  const guardian = await prisma.guardian.update({ where: { id, orgId }, data: parsed.data })
  return NextResponse.json(guardian)
}
