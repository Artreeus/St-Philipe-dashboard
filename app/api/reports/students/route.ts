import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, ROLES } from "@/lib/authz"

export async function GET(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.REPORTS)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const { searchParams } = req.nextUrl
  const classId = searchParams.get("classId") ? Number(searchParams.get("classId")) : undefined
  const batchId = searchParams.get("batchId") ? Number(searchParams.get("batchId")) : undefined
  const status = searchParams.get("status")
  const from = searchParams.get("from")
  const to = searchParams.get("to")

  const where: any = { orgId }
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
      guardians: { include: { guardian: { select: { name: true, phone: true } } } },
    },
    orderBy: [{ class: { order: "asc" } }, { name: "asc" }],
  })

  const rows = students.map(s => ({
    ...s,
    guardian: s.guardians.find(g => g.role === "FATHER")?.guardian
      ?? s.guardians.find(g => g.role === "MOTHER")?.guardian
      ?? s.guardians[0]?.guardian ?? null,
  }))

  return NextResponse.json({ students: rows })
}
