import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const classId = searchParams.get("classId") ? Number(searchParams.get("classId")) : undefined
  const batchId = searchParams.get("batchId") ? Number(searchParams.get("batchId")) : undefined
  const status = searchParams.get("status")
  const from = searchParams.get("from")
  const to = searchParams.get("to")

  const where: any = {}
  if (classId) where.classId = classId
  if (batchId) where.batchId = batchId
  if (status === "active") where.isActive = true
  if (status === "inactive") where.isActive = false
  if (from || to) {
    where.admissionDate = {}
    if (from) where.admissionDate.gte = new Date(from)
    if (to) where.admissionDate.lte = new Date(to)
  }

  const students = await prisma.student.findMany({
    where,
    include: {
      class: { select: { name: true } },
      batch: { select: { name: true } },
      guardian: { select: { name: true, phone: true } },
    },
    orderBy: [{ class: { order: "asc" } }, { name: "asc" }],
  })

  return NextResponse.json(students)
}
