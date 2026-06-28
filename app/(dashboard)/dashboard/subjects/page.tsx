import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { SubjectsClient } from "./SubjectsClient"

export default async function SubjectsPage() {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const classes = await prisma.class.findMany({
    where: { orgId },
    include: { subjects: { orderBy: { name: "asc" } } },
    orderBy: { order: "asc" },
  })
  return <SubjectsClient initialClasses={classes} />
}
