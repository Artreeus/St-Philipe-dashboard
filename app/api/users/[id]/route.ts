import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const updated = await prisma.user.update({
    where: { id, orgId },
    data: {
      name: body.name,
      roleId: body.roleId ? Number(body.roleId) : undefined,
      isActive: body.isActive,
      phone: body.phone !== undefined ? (body.phone || null) : undefined,
    },
    include: { role: { select: { id: true, name: true } } },
  })
  return NextResponse.json({ ...updated, password: undefined })
}
