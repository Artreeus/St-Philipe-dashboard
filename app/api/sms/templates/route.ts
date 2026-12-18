import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

export async function GET() {
  const access = await requireOrgAccess(ROLES.SMS)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const templates = await prisma.smsTemplate.findMany({
    where: { orgId },
    orderBy: { name: "asc" },
  })
  return NextResponse.json(templates)
}

export async function POST(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.SMS)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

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
  await logAction(userId, orgId, "CREATE", "SmsTemplate", String(template.id), template.name, getClientIp(req))
  return NextResponse.json(template, { status: 201 })
}
