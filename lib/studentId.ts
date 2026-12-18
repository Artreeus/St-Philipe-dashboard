import { prisma } from "./prisma"

export async function generateStudentId(orgId: string): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = `SP-${year}-`

  const existing = await prisma.student.findMany({
    where: { orgId, studentId: { startsWith: prefix } },
    select: { studentId: true },
  })

  let maxSeq = 0
  for (const row of existing) {
    const seq = Number.parseInt(row.studentId.slice(prefix.length), 10)
    if (Number.isFinite(seq) && seq > maxSeq) maxSeq = seq
  }

  return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`
}
