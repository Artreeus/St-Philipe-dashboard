import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

type Params = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const updated = await prisma.smsTemplate.update({
    where: { id: Number(id), orgId },
    data: {
      name: body.name,
      body: body.body,
      variables: body.variables ?? [],
      isActive: body.isActive ?? true,
    },
  })
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  await prisma.smsTemplate.delete({ where: { id: Number(id), orgId } })
  return NextResponse.json({ ok: true })
}
