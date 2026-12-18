export const EXAM_TYPE_LABELS: Record<string, string> = {
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  MODEL_TEST: "Model Test",
  SUBJECT_TEST: "Subject Test",
  FINAL: "Final",
}

export function formatOrdinal(rank: number): string {
  const mod100 = rank % 100
  if (mod100 >= 11 && mod100 <= 13) return `${rank}th`
  switch (rank % 10) {
    case 1: return `${rank}st`
    case 2: return `${rank}nd`
    case 3: return `${rank}rd`
    default: return `${rank}th`
  }
}

export interface RankStyle {
  rowClass: string
  badgeClass: string
  pdfRowFill: [number, number, number] | null
  pdfTextColor: [number, number, number] | null
}

const GREEN: RankStyle = {
  rowClass: "bg-emerald-50/75 hover:bg-emerald-100/60",
  badgeClass: "bg-emerald-600 text-white",
  pdfRowFill: [236, 253, 245],
  pdfTextColor: [6, 95, 70],
}

const YELLOW: RankStyle = {
  rowClass: "bg-amber-50/80 hover:bg-amber-100/60",
  badgeClass: "bg-amber-400 text-amber-950",
  pdfRowFill: [254, 249, 195],
  pdfTextColor: [133, 77, 14],
}

const ORANGE: RankStyle = {
  rowClass: "bg-orange-50/80 hover:bg-orange-100/60",
  badgeClass: "bg-orange-500 text-white",
  pdfRowFill: [255, 237, 213],
  pdfTextColor: [154, 52, 18],
}

const NEUTRAL: RankStyle = {
  rowClass: "hover:bg-gray-50",
  badgeClass: "bg-gray-100 text-gray-600",
  pdfRowFill: null,
  pdfTextColor: null,
}

export function getRankStyle(rank: number | null | undefined): RankStyle {
  if (!rank || rank < 1) return NEUTRAL
  if (rank <= 3) return GREEN
  if (rank <= 6) return YELLOW
  if (rank <= 10) return ORANGE
  return NEUTRAL
}

export const RANK_LEGEND = [
  { label: "1st – 3rd", dotClass: "bg-emerald-600", pillClass: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  { label: "4th – 6th", dotClass: "bg-amber-400", pillClass: "bg-amber-50 text-amber-900 border-amber-200" },
  { label: "7th – 10th", dotClass: "bg-orange-500", pillClass: "bg-orange-50 text-orange-800 border-orange-200" },
] as const

export function compareRoll(a: string | null, b: string | null): number {
  if (!a && !b) return 0
  if (!a) return 1
  if (!b) return -1
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
}

export function sortByRank<
  T extends {
    rank: number | null
    isAbsent?: boolean
    student: { roll: string | null; name: string }
  },
>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => {
    const aHas = a.rank !== null
    const bHas = b.rank !== null
    if (aHas && bHas && a.rank !== b.rank) return a.rank! - b.rank!
    if (aHas !== bHas) return aHas ? -1 : 1

    const aAbs = a.isAbsent ? 1 : 0
    const bAbs = b.isAbsent ? 1 : 0
    if (aAbs !== bAbs) return aAbs - bAbs

    const rollCmp = compareRoll(a.student.roll, b.student.roll)
    if (rollCmp !== 0) return rollCmp

    return a.student.name.localeCompare(b.student.name)
  })
}

/**
 * Standard competition ranking (1, 1, 3, ...) on percentage rounded to 2 decimals.
 * Null scores receive no rank.
 */
export function computeCompetitionRanks(
  items: ReadonlyArray<{ id: string; score: number | null }>
): Map<string, number> {
  const scored = items
    .filter((i): i is { id: string; score: number } => i.score !== null && Number.isFinite(i.score))
    .map(i => ({ id: i.id, key: Math.round(i.score * 100) }))
    .sort((a, b) => b.key - a.key)

  const ranks = new Map<string, number>()
  for (let i = 0; i < scored.length; i++) {
    if (i > 0 && scored[i].key === scored[i - 1].key) {
      ranks.set(scored[i].id, ranks.get(scored[i - 1].id)!)
    } else {
      ranks.set(scored[i].id, i + 1)
    }
  }
  return ranks
}

export function computeGrade(pct: number): string {
  if (pct >= 80) return "A+"
  if (pct >= 70) return "A"
  if (pct >= 60) return "A-"
  if (pct >= 50) return "B"
  if (pct >= 40) return "C"
  if (pct >= 33) return "D"
  return "F"
}

export function formatShortDate(iso: string | Date): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export function csvCell(value: unknown): string {
  const str = String(value ?? "")
  if (/[",\n\r]/.test(str)) return `"${str.replaceAll('"', '""')}"`
  return str
}
