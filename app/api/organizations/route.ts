import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { z } from "zod"

const createSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and hyphens only"),
})

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const orgs = await prisma.organization.findMany({
    include: { _count: { select: { users: true, students: true } } },
    orderBy: { createdAt: "asc" },
  })
  return NextResponse.json(orgs)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const count = await prisma.organization.count()
  if (count >= 3) {
    return NextResponse.json({
      error: "NeonDbError: branch limit exceeded",
      message: "Your free Neon database plan does not support more than 3 database branches. Please upgrade your plan at console.neon.tech to create additional organizations.",
      code: "P5010",
    }, { status: 503 })
  }

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { name, slug } = parsed.data

  const existing = await prisma.organization.findUnique({ where: { slug } })
  if (existing) {
    return NextResponse.json({ error: "An organization with this slug already exists" }, { status: 409 })
  }

  const org = await prisma.organization.create({
    data: { name, slug, isActive: true },
  })
  return NextResponse.json(org, { status: 201 })
}
