import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { generateStudentId } from "@/lib/studentId"
import { getOrgId } from "@/lib/org"

const guardianSchema = z.object({
  name: z.string().min(1),
  phone: z.string().regex(/^\d{10,11}$/, "Phone must be 10-11 digits"),
  whatsapp: z.string().optional().nullable(),
  profession: z.string().min(1),
  email: z.string().email().optional().nullable(),
})

const schema = z.object({
  name: z.string().min(1),
  phone: z.string().regex(/^\d{10,11}$/, "Phone must be 10-11 digits").optional().nullable(),
  photoUrl: z.string().optional().nullable(),
  classId: z.number(),
  batchId: z.number().optional().nullable(),
  roll: z.string().optional().nullable(),
  admissionDate: z.string().optional(),
  notes: z.string().optional().nullable(),
  religion: z.string().optional().nullable(),
  father: guardianSchema.optional().nullable(),
  mother: guardianSchema.optional().nullable(),
})

function primaryGuardian(guardians: Array<{ role: string; guardian: { name: string; phone: string } | null }>) {
  return (
    guardians.find(g => g.role === "FATHER")?.guardian ??
    guardians.find(g => g.role === "MOTHER")?.guardian ??
    guardians[0]?.guardian ??
    null
  )
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const search = searchParams.get("search") ?? ""
  const classId = searchParams.get("classId")
  const batchId = searchParams.get("batchId")
  const status = searchParams.get("status")
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
  const limit = 20

  const where = {
    AND: [
      { orgId },
      search ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { studentId: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
        ],
      } : {},
      classId ? { classId: Number(classId) } : {},
      batchId ? { batchId: Number(batchId) } : {},
      status === "active" ? { isActive: true } : status === "inactive" ? { isActive: false } : {},
    ],
  }

  const [students, total] = await Promise.all([
    prisma.student.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        batch: { select: { id: true, name: true } },
        guardians: { include: { guardian: { select: { id: true, name: true, phone: true, relation: true } } } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.student.count({ where }),
  ])

  const rows = students.map(s => ({
    ...s,
    guardian: primaryGuardian(s.guardians as any),
  }))

  return NextResponse.json({ students: rows, total, page, pages: Math.ceil(total / limit) })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { father, mother, admissionDate, ...data } = parsed.data

  if (!father && !mother) {
    return NextResponse.json({ error: "At least one guardian (Father or Mother) is required" }, { status: 400 })
  }

  const studentId = await generateStudentId(orgId)
  const student = await prisma.student.create({
    data: {
      ...data,
      studentId,
      orgId,
      admissionDate: admissionDate ? new Date(admissionDate) : new Date(),
    },
  })

  const safeOrgId: string = orgId

  async function linkGuardian(info: typeof father, role: "FATHER" | "MOTHER", relation: string) {
    if (!info) return
    let guardian = await prisma.guardian.findUnique({ where: { phone_orgId: { phone: info.phone, orgId: safeOrgId } } })
    if (!guardian) {
      guardian = await prisma.guardian.create({
        data: { name: info.name, phone: info.phone, whatsapp: info.whatsapp ?? undefined, email: info.email ?? undefined, profession: info.profession, relation, orgId: safeOrgId },
      })
    }
    await prisma.studentGuardian.create({ data: { studentId: student.id, guardianId: guardian.id, role } })
  }

  await linkGuardian(father, "FATHER", "Father")
  await linkGuardian(mother, "MOTHER", "Mother")

  const final = await prisma.student.findUnique({
    where: { id: student.id },
    include: { class: true, batch: true, guardians: { include: { guardian: true } } },
  })

  return NextResponse.json(final, { status: 201 })
}
