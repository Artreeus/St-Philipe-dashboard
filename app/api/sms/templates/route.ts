import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getOrgId } from "@/lib/org"

export async function GET() {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

  const templates = await prisma.smsTemplate.findMany({
    where: { orgId },
    orderBy: { name: "asc" },
  })
  return NextResponse.json(templates)
}

export async function POST(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) return NextResponse.json({ error: "No organization context" }, { status: 403 })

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
      orgId,
    },
  })
  return NextResponse.json(template, { status: 201 })
}
