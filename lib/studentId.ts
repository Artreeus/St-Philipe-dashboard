import { prisma } from "./prisma"

export async function generateStudentId(): Promise<string> {
  const year = new Date().getFullYear()
  const count = await prisma.student.count()
  return `SP-${year}-${String(count + 1).padStart(3, "0")}`
}
