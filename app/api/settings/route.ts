import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

const DEFAULT_SETTINGS: Record<string, string> = {
  institute_name: "St. Philipe Academic",
  institute_address: "",
  institute_phone: "",
  institute_email: "",
  sms_sender_name: "StPhilipe",
  receipt_footer: "Thank you for your payment.",
}

export async function GET() {
  const rows = await prisma.systemSetting.findMany()
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS }
  for (const row of rows) settings[row.key] = row.value
  return NextResponse.json(settings)
}

export async function PUT(req: NextRequest) {
  const body: Record<string, string> = await req.json()
  const ops = Object.entries(body).map(([key, value]) =>
    prisma.systemSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })
  )
  await prisma.$transaction(ops)
  return NextResponse.json({ ok: true })
}
