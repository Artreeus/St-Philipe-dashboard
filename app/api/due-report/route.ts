import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

export async function GET(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { searchParams } = req.nextUrl
  const classId = searchParams.get("classId") ? Number(searchParams.get("classId")) : undefined
  const batchId = searchParams.get("batchId") ? Number(searchParams.get("batchId")) : undefined
  const month = searchParams.get("month") ? Number(searchParams.get("month")) : undefined
  const year = searchParams.get("year") ? Number(searchParams.get("year")) : undefined

  const feeWhere: any = { status: { in: ["PENDING", "PARTIAL", "OVERDUE"] }, orgId }
  if (month) feeWhere.month = month
  if (year) feeWhere.year = year

  const studentWhere: any = { isActive: true, orgId }
  if (classId) studentWhere.classId = classId
  if (batchId) studentWhere.batchId = batchId

  const students = await prisma.student.findMany({
    where: { ...studentWhere, studentFees: { some: feeWhere } },
    include: {
      class: { select: { name: true } },
      batch: { select: { name: true } },
      guardians: { include: { guardian: { select: { name: true, phone: true } } } },
      studentFees: {
        where: feeWhere,
        include: { category: { select: { name: true } }, payments: { select: { amount: true } } },
      },
    },
    orderBy: { name: "asc" },
  })

  const result = students.map(s => {
    const primaryGuardian =
      s.guardians.find(g => g.role === "FATHER")?.guardian ??
      s.guardians.find(g => g.role === "MOTHER")?.guardian ??
      s.guardians[0]?.guardian ?? null

    const totalDue = s.studentFees.reduce((sum, f) => {
      const paid = f.payments.reduce((ps, p) => ps + p.amount, 0)
      return sum + Math.max(0, f.amount - f.discount - paid)
    }, 0)

    return {
      id: s.id,
      studentId: s.studentId,
      name: s.name,
      phone: s.phone,
      class: s.class,
      batch: s.batch,
      guardian: primaryGuardian,
      totalDue,
      feeCount: s.studentFees.length,
      fees: s.studentFees.map(f => ({
        id: f.id,
        category: f.category.name,
        month: f.month,
        year: f.year,
        amount: f.amount,
        discount: f.discount,
        paid: f.payments.reduce((ps, p) => ps + p.amount, 0),
        status: f.status,
      })),
    }
  })

  return NextResponse.json(result)
}
