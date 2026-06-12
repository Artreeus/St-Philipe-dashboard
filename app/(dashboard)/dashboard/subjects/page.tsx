import { prisma } from "@/lib/prisma"
import { SubjectsClient } from "./SubjectsClient"

export default async function SubjectsPage() {
  const classes = await prisma.class.findMany({
    include: { subjects: { orderBy: { name: "asc" } } },
    orderBy: { order: "asc" },
  })
  return <SubjectsClient initialClasses={classes} />
}
