import { prisma } from "./prisma"

export async function generateStudentId(orgId: string): Promise<string> {
  const year = new Date().getFullYear()
  const count = await prisma.student.count({ where: { orgId } })
  return `SP-${year}-${String(count + 1).padStart(3, "0")}`
}
