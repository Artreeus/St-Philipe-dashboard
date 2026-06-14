import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { generateStudentId } from "@/lib/studentId"
import { getOrgId } from "@/lib/org"

const schema = z.object({
  name: z.string().min(1),
  phone: z.string().optional().nullable(),
  photoUrl: z.string().optional().nullable(),
  classId: z.number(),
  batchId: z.number().optional().nullable(),
  roll: z.string().optional().nullable(),
  admissionDate: z.string().optional(),
  notes: z.string().optional().nullable(),
  guardianId: z.string().optional().nullable(),
  newGuardian: z.object({
    name: z.string().min(1),
    phone: z.string().min(1),
    relation: z.string().min(1),
    altPhone: z.string().optional().nullable(),
    address: z.string().optional().nullable(),
  }).optional().nullable(),
})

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
        guardian: { select: { id: true, name: true, phone: true, relation: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.student.count({ where }),
  ])

  return NextResponse.json({ students, total, page, pages: Math.ceil(total / limit) })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { newGuardian, guardianId, admissionDate, ...data } = parsed.data

  let finalGuardianId = guardianId ?? null
  if (newGuardian && !guardianId) {
    try {
      const guardian = await prisma.guardian.create({ data: { ...newGuardian, orgId } })
      finalGuardianId = guardian.id
    } catch {
      return NextResponse.json({ error: "Guardian phone already exists" }, { status: 409 })
    }
  }

  const studentId = await generateStudentId(orgId)
  const student = await prisma.student.create({
    data: {
      ...data,
      studentId,
      orgId,
      guardianId: finalGuardianId,
      admissionDate: admissionDate ? new Date(admissionDate) : new Date(),
    },
    include: {
      class: true,
      batch: true,
      guardian: true,
    },
  })

  return NextResponse.json(student, { status: 201 })
}
