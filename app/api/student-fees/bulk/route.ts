import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { classId, batchId, categoryId, month, year, dueDate, discount } = body

  if (!classId || !categoryId || !month || !year) {
    return NextResponse.json({ error: "classId, categoryId, month, year required" }, { status: 400 })
  }

  const category = await prisma.feeCategory.findUnique({ where: { id: Number(categoryId) } })
  if (!category) return NextResponse.json({ error: "Category not found" }, { status: 404 })

  const students = await prisma.student.findMany({
    where: {
      classId: Number(classId),
      ...(batchId ? { batchId: Number(batchId) } : {}),
      isActive: true,
    },
    select: { id: true },
  })

  let created = 0, skipped = 0

  for (const student of students) {
    try {
      await prisma.studentFee.create({
        data: {
          studentId: student.id,
          categoryId: Number(categoryId),
          amount: category.amount,
          month: Number(month),
          year: Number(year),
          dueDate: dueDate ? new Date(dueDate) : null,
          discount: discount ? Number(discount) : 0,
        },
      })
      created++
    } catch (e: any) {
      if (e.code === "P2002") skipped++
      else throw e
    }
  }

  return NextResponse.json({ created, skipped, total: students.length })
}
