import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"

export async function PATCH(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id } = await params
  const student = await prisma.student.findUnique({ where: { id } })
  if (!student) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const updated = await prisma.student.update({
    where: { id },
    data: { isActive: !student.isActive },
  })
  return NextResponse.json({ isActive: updated.isActive })
}
