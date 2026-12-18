import { prisma } from "./prisma"

export function pctLabel(obtained: number, total: number): string {
  return ((obtained / total) * 100).toFixed(1) + "%"
}

/**
 * Recompute ranks for an exam using standard competition ranking (1, 1, 3, ...).
 * Absent or unscored entries receive no rank.
 */
export async function recomputeRanks(examId: number): Promise<void> {
  const marks = await prisma.mark.findMany({ where: { examId } })

  const scored = marks
    .filter(m => !m.isAbsent && m.obtainedMarks !== null)
    .sort((a, b) => (b.obtainedMarks ?? 0) - (a.obtainedMarks ?? 0))

  const rankById = new Map<number, number>()
  for (let i = 0; i < scored.length; i++) {
    if (i > 0 && scored[i].obtainedMarks === scored[i - 1].obtainedMarks) {
      rankById.set(scored[i].id, rankById.get(scored[i - 1].id)!)
    } else {
      rankById.set(scored[i].id, i + 1)
    }
  }

  await prisma.$transaction(
    marks.map(m =>
      prisma.mark.update({
        where: { id: m.id },
        data: { rank: rankById.get(m.id) ?? null },
      })
    )
  )
}
