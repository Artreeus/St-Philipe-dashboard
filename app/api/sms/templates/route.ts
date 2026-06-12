import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const templates = await prisma.smsTemplate.findMany({ orderBy: { name: "asc" } })
  return NextResponse.json(templates)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, body: templateBody, variables } = body
  if (!name || !templateBody) {
    return NextResponse.json({ error: "name and body are required" }, { status: 400 })
  }
  const template = await prisma.smsTemplate.create({
    data: {
      name,
      body: templateBody,
      variables: variables ?? [],
    },
  })
  return NextResponse.json(template, { status: 201 })
}
