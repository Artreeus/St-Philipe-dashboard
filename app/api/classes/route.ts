import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { z } from "zod"

const schema = z.object({ name: z.string().min(1), order: z.number().optional() })

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const classes = await prisma.class.findMany({
    include: {
      _count: { select: { students: true, batches: true } },
    },
    orderBy: { order: "asc" },
  })
  return NextResponse.json(classes)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  try {
    const cls = await prisma.class.create({ data: parsed.data })
    return NextResponse.json(cls, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Class name already exists" }, { status: 409 })
  }
}
