import { prisma } from "./prisma"

export function pctLabel(obtained: number, total: number): string {
  return ((obtained / total) * 100).toFixed(1) + "%"
}

/**
 * Recompute ranks for an exam: highest score = rank 1, absent / unscored = no rank.
 * Used when publishing a draft and when rewriting marks on a published exam.
 */
export async function recomputeRanks(examId: number): Promise<void> {
  const marks = await prisma.mark.findMany({ where: { examId } })

  const scored = marks
    .filter(m => !m.isAbsent && m.obtainedMarks !== null)
    .sort((a, b) => (b.obtainedMarks ?? 0) - (a.obtainedMarks ?? 0))

  await prisma.$transaction(
    marks.map(m => {
      const pos = scored.findIndex(s => s.id === m.id)
      return prisma.mark.update({ where: { id: m.id }, data: { rank: pos >= 0 ? pos + 1 : null } })
    })
  )
}
