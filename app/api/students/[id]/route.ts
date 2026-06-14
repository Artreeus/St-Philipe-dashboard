import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getOrgId } from "@/lib/org"

const schema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().optional().nullable(),
  photoUrl: z.string().optional().nullable(),
  classId: z.number().optional(),
  batchId: z.number().optional().nullable(),
  guardianId: z.string().optional().nullable(),
  roll: z.string().optional().nullable(),
  admissionDate: z.string().optional(),
  notes: z.string().optional().nullable(),
})

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params
  const student = await prisma.student.findUnique({
    where: { id, orgId },
    include: {
      class: true,
      batch: { include: { teacher: { select: { id: true, name: true } } } },
      guardian: true,
    },
  })
  if (!student) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(student)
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
  const { admissionDate, ...data } = parsed.data
  const student = await prisma.student.update({
    where: { id, orgId },
    data: {
      ...data,
      ...(admissionDate ? { admissionDate: new Date(admissionDate) } : {}),
    },
    include: { class: true, batch: true, guardian: true },
  })
  return NextResponse.json(student)
}
