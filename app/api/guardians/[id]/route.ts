import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"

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
  const { id } = await params
  const guardian = await prisma.guardian.findUnique({
    where: { id },
    include: { students: { include: { class: true, batch: true } } },
  })
  if (!guardian) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(guardian)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id } = await params
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  const guardian = await prisma.guardian.update({ where: { id }, data: parsed.data })
  return NextResponse.json(guardian)
}
