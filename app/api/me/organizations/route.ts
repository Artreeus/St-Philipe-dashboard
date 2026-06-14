import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = session.user.id
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      orgId: true,
      org: { select: { id: true, name: true, slug: true, isActive: true } },
      extraOrgs: {
        select: { org: { select: { id: true, name: true, slug: true, isActive: true } } },
      },
    },
  })

  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const orgs: { id: string; name: string; slug: string; isActive: boolean }[] = []
  if (user.org) orgs.push(user.org)
  for (const uo of user.extraOrgs) {
    if (!orgs.find(o => o.id === uo.org.id)) orgs.push(uo.org)
  }

  return NextResponse.json(orgs)
}
