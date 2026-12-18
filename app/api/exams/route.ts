import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

export async function GET(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.EXAMS_READ)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { searchParams } = req.nextUrl
  const classId = searchParams.get("classId") ? Number(searchParams.get("classId")) : undefined
  const batchId = searchParams.get("batchId") ? Number(searchParams.get("batchId")) : undefined
  const status = searchParams.get("status") as any ?? undefined
  const type = searchParams.get("type") as any ?? undefined
  const dateFrom = searchParams.get("dateFrom") ?? undefined
  const dateTo = searchParams.get("dateTo") ?? undefined
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
  const limit = 20

  const where: any = { orgId }
  if (classId) where.classId = classId
  if (batchId) where.batchId = batchId
  if (status) where.status = status
  if (type) where.type = type
  if (dateFrom || dateTo) {
    where.examDate = {}
    if (dateFrom) where.examDate.gte = new Date(dateFrom)
    if (dateTo) {
      const end = new Date(dateTo)
      end.setHours(23, 59, 59, 999)
      where.examDate.lte = end
    }
  }

  const [exams, total] = await Promise.all([
    prisma.exam.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        batch: { select: { id: true, name: true, teacher: { select: { name: true, phone: true } } } },
        createdBy: { select: { name: true } },
        _count: { select: { marks: true } },
      },
      orderBy: { examDate: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.exam.count({ where }),
  ])

  return NextResponse.json({ exams, total, page, pages: Math.ceil(total / limit) })
}

export async function POST(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.EXAMS_WRITE)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const body = await req.json()
  const { title, type, classId, batchId, examDate, totalMarks } = body

  if (!title || !type || !classId || !examDate) {
    return NextResponse.json({ error: "title, type, classId, examDate are required" }, { status: 400 })
  }

  const examDateParsed = new Date(examDate)
  if (Number.isNaN(examDateParsed.getTime())) {
    return NextResponse.json({ error: "Invalid exam date" }, { status: 400 })
  }

  try {
    const cls = await prisma.class.findUnique({ where: { id: Number(classId), orgId } })
    if (!cls) return NextResponse.json({ error: "Invalid class selected" }, { status: 400 })

    if (batchId) {
      const batch = await prisma.batch.findUnique({ where: { id: Number(batchId), orgId, classId: Number(classId) } })
      if (!batch) return NextResponse.json({ error: "Invalid batch selected" }, { status: 400 })
    }

    // fetch students to create blank mark rows
    const students = await prisma.student.findMany({
      where: {
        orgId,
        classId: Number(classId),
        ...(batchId ? { batchId: Number(batchId) } : {}),
        isActive: true,
      },
      select: { id: true },
    })

    const exam = await prisma.exam.create({
      data: {
        title,
        type,
        orgId,
        classId: Number(classId),
        batchId: batchId ? Number(batchId) : null,
        examDate: examDateParsed,
        totalMarks: totalMarks ? Number(totalMarks) : 100,
        createdById: userId,
        marks: {
          create: students.map(s => ({ studentId: s.id })),
        },
      },
      include: {
        class: { select: { name: true } },
        batch: { select: { name: true } },
        _count: { select: { marks: true } },
      },
    })

    await logAction(userId, orgId, "CREATE", "Exam", String(exam.id), exam.title, getClientIp(req))
    return NextResponse.json(exam, { status: 201 })
  } catch (err) {
    console.error("Failed to create exam:", err)
    return NextResponse.json({ error: "Failed to create exam. Please try again." }, { status: 500 })
  }
}
