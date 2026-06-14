import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getOrgId } from "@/lib/org"

const schema = z.object({
  name: z.string().min(1).optional(),
  teacherId: z.string().optional().nullable(),
  room: z.string().optional().nullable(),
  days: z.array(z.string()).optional(),
  timeStart: z.string().optional().nullable(),
  timeEnd: z.string().optional().nullable(),
  capacity: z.number().optional().nullable(),
  isActive: z.boolean().optional(),
})

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  const batch = await prisma.batch.update({ where: { id: Number(id), orgId }, data: parsed.data })
  return NextResponse.json(batch)
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const students = await prisma.student.count({ where: { batchId: Number(id), orgId } })
  if (students > 0) return NextResponse.json({ error: "Batch has students" }, { status: 409 })
  await prisma.batch.delete({ where: { id: Number(id), orgId } })
  return NextResponse.json({ ok: true })
}
