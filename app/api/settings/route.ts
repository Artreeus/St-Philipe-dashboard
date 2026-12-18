import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireOrgAccess, getClientIp, ROLES } from "@/lib/authz"
import { logAction } from "@/lib/audit"

const DEFAULT_SETTINGS: Record<string, string> = {
  institute_name: "St. Philipe Academic",
  institute_address: "",
  institute_phone: "",
  institute_email: "",
  sms_sender_name: "StPhilipe",
  receipt_footer: "Thank you for your payment.",
}

export async function GET() {
  const access = await requireOrgAccess(ROLES.SUPER_ADMIN)
  if (access.error) return access.error
  const { orgId } = access.ctx

  const rows = await prisma.systemSetting.findMany({ where: { orgId } })
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS }
  for (const row of rows) settings[row.key] = row.value
  return NextResponse.json(settings)
}

export async function PUT(req: NextRequest) {
  const access = await requireOrgAccess(ROLES.SUPER_ADMIN)
  if (access.error) return access.error
  const { userId, orgId } = access.ctx

  const body: Record<string, string> = await req.json()
  const ops = Object.entries(body).map(([key, value]) =>
    prisma.systemSetting.upsert({
      where: { orgId_key: { orgId, key } },
      update: { value },
      create: { orgId, key, value },
    })
  )
  await prisma.$transaction(ops)
  await logAction(userId, orgId, "UPDATE", "SystemSetting", undefined, `Updated keys: ${Object.keys(body).join(", ")}`, getClientIp(req))
  return NextResponse.json({ ok: true })
}
