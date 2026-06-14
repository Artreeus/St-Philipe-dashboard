import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ClassesClient } from "./ClassesClient"

export default async function ClassesPage() {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const classes = await prisma.class.findMany({
    where: { orgId },
    include: {
      _count: { select: { students: true, batches: true, subjects: true } },
    },
    orderBy: { order: "asc" },
  })

  const teachers = await prisma.user.findMany({
    where: { orgId, isActive: true, role: { name: "TEACHER" } },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  })

  return <ClassesClient initialClasses={classes} teachers={teachers} />
}
