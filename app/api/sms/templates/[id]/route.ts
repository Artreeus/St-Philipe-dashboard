import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = await params
  const body = await req.json()
  const updated = await prisma.smsTemplate.update({
    where: { id: Number(id) },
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
  const { id } = await params
  await prisma.smsTemplate.delete({ where: { id: Number(id) } })
  return NextResponse.json({ ok: true })
}
