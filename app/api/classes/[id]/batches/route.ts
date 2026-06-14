import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getOrgId } from "@/lib/org"

const schema = z.object({
  name: z.string().min(1),
  teacherId: z.string().optional().nullable(),
  room: z.string().optional().nullable(),
  days: z.array(z.string()).optional(),
  timeStart: z.string().optional().nullable(),
  timeEnd: z.string().optional().nullable(),
  capacity: z.number().optional().nullable(),
})

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const batches = await prisma.batch.findMany({
    where: { classId: Number(id), orgId },
    include: {
      teacher: { select: { id: true, name: true } },
      _count: { select: { students: true } },
    },
    orderBy: { name: "asc" },
  })
  return NextResponse.json(batches)
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  try {
    const batch = await prisma.batch.create({ data: { ...parsed.data, classId: Number(id), orgId } })
    return NextResponse.json(batch, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Batch name already exists in this class" }, { status: 409 })
  }
}
