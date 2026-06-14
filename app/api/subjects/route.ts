import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getOrgId } from "@/lib/org"

const schema = z.object({ name: z.string().min(1), classId: z.number() })

export async function GET(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const classId = searchParams.get("classId")
  const subjects = await prisma.subject.findMany({
    where: classId ? { classId: Number(classId), orgId } : { orgId },
    include: { class: { select: { id: true, name: true } } },
    orderBy: { name: "asc" },
  })
  return NextResponse.json(subjects)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  try {
    const subject = await prisma.subject.create({ data: { ...parsed.data, orgId } })
    return NextResponse.json(subject, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Subject already exists for this class" }, { status: 409 })
  }
}

export async function DELETE(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  await prisma.subject.delete({ where: { id: Number(id), orgId } })
  return NextResponse.json({ ok: true })
}
