import type { Grade } from "@prisma/client"

export function calculateGrade(obtained: number, total: number): Grade {
  const pct = (obtained / total) * 100
  if (pct >= 80) return "APLUS"
  if (pct >= 70) return "A"
  if (pct >= 60) return "AMINUS"
  if (pct >= 50) return "B"
  if (pct >= 40) return "C"
  if (pct >= 33) return "D"
  return "F"
}

export function gradeLabel(grade: Grade): string {
  const map: Record<Grade, string> = {
    APLUS: "A+", A: "A", AMINUS: "A-", B: "B", C: "C", D: "D", F: "F",
  }
  return map[grade]
}

export function gradeColor(grade: Grade): string {
  if (grade === "APLUS" || grade === "A") return "text-green-600 bg-green-50"
  if (grade === "AMINUS") return "text-teal-600 bg-teal-50"
  if (grade === "B") return "text-blue-600 bg-blue-50"
  if (grade === "C") return "text-yellow-600 bg-yellow-50"
  if (grade === "D") return "text-orange-600 bg-orange-50"
  return "text-red-600 bg-red-50"
}

export function isPassed(obtained: number, passMarks: number): boolean {
  return obtained >= passMarks
}
