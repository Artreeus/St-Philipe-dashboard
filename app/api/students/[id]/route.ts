import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getOrgId } from "@/lib/org"

const guardianSchema = z.object({
  name: z.string().min(1),
  phone: z.string().regex(/^\d{10,11}$/, "Phone must be 10-11 digits"),
  whatsapp: z.string().optional().nullable(),
  profession: z.string().min(1),
  email: z.string().email().optional().nullable(),
})

const schema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().regex(/^\d{10,11}$/, "Phone must be 10-11 digits").optional().nullable(),
  photoUrl: z.string().optional().nullable(),
  classId: z.number().optional(),
  batchId: z.number().optional().nullable(),
  roll: z.string().optional().nullable(),
  admissionDate: z.string().optional(),
  notes: z.string().optional().nullable(),
  religion: z.string().optional().nullable(),
  father: guardianSchema.optional().nullable(),
  mother: guardianSchema.optional().nullable(),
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
      guardians: { include: { guardian: true } },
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

  const { admissionDate, father, mother, ...data } = parsed.data

  await prisma.student.update({
    where: { id, orgId },
    data: {
      ...data,
      ...(admissionDate ? { admissionDate: new Date(admissionDate) } : {}),
    },
  })

  const safeOrgId: string = orgId

  async function updateGuardianLink(info: typeof father, role: "FATHER" | "MOTHER", relation: string) {
    await prisma.studentGuardian.deleteMany({ where: { studentId: id, role } })
    if (!info) return
    const guardian = await prisma.guardian.upsert({
      where: { phone_orgId: { phone: info.phone, orgId: safeOrgId } },
      update: { name: info.name, whatsapp: info.whatsapp ?? null, email: info.email ?? null, profession: info.profession, relation },
      create: { name: info.name, phone: info.phone, whatsapp: info.whatsapp ?? undefined, email: info.email ?? undefined, profession: info.profession, relation, orgId: safeOrgId },
    })
    await prisma.studentGuardian.create({ data: { studentId: id, guardianId: guardian.id, role } })
  }

  if ("father" in body) await updateGuardianLink(father, "FATHER", "Father")
  if ("mother" in body) await updateGuardianLink(mother, "MOTHER", "Mother")

  const student = await prisma.student.findUnique({
    where: { id, orgId },
    include: { class: true, batch: true, guardians: { include: { guardian: true } } },
  })
  return NextResponse.json(student)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { id } = await params

  // 1. Remove references in SmsLog if any
  await prisma.smsLog.updateMany({
    where: { studentId: id, orgId },
    data: { studentId: null },
  })

  // 2. Delete the student
  await prisma.student.delete({
    where: { id, orgId },
  })

  return NextResponse.json({ ok: true })
}

