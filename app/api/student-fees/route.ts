import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

export async function GET(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { searchParams } = req.nextUrl
  const studentId = searchParams.get("studentId") ?? undefined
  const status = searchParams.get("status") as any ?? undefined
  const month = searchParams.get("month") ? Number(searchParams.get("month")) : undefined
  const year = searchParams.get("year") ? Number(searchParams.get("year")) : undefined
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
  const limit = 25

  const where: any = { orgId }
  if (studentId) where.studentId = studentId
  if (status) where.status = status
  if (month) where.month = month
  if (year) where.year = year

  const [fees, total] = await Promise.all([
    prisma.studentFee.findMany({
      where,
      include: {
        student: { select: { id: true, name: true, studentId: true, class: { select: { name: true } } } },
        category: { select: { id: true, name: true } },
        payments: { select: { amount: true } },
      },
      orderBy: [{ year: "desc" }, { month: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.studentFee.count({ where }),
  ])

  return NextResponse.json({ fees, total, page, pages: Math.ceil(total / limit) })
}

export async function POST(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const { studentId, categoryId, amount, month, year, dueDate, discount } = body
  if (!studentId || !categoryId || amount === undefined) {
    return NextResponse.json({ error: "studentId, categoryId, amount required" }, { status: 400 })
  }
  try {
    const fee = await prisma.studentFee.create({
      data: {
        studentId,
        categoryId: Number(categoryId),
        orgId,
        amount: Number(amount),
        month: month ? Number(month) : null,
        year: year ? Number(year) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        discount: discount ? Number(discount) : 0,
      },
    })
    return NextResponse.json(fee, { status: 201 })
  } catch (e: any) {
    if (e.code === "P2002") {
      return NextResponse.json({ error: "Fee already assigned for this student/category/month" }, { status: 409 })
    }
    throw e
  }
}
