import { createHmac, timingSafeEqual } from "node:crypto"
import { prisma } from "@/lib/prisma"
import { computeCompetitionRanks } from "@/lib/rank"

function getSigningSecret(): string | null {
  return (
    process.env.RESULT_LINK_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    null
  )
}

function signToken(payload: string): string {
  const secret = getSigningSecret()
  if (!secret) {
    throw new Error("Missing AUTH_SECRET / NEXTAUTH_SECRET / RESULT_LINK_SECRET for signing result links")
  }
  return createHmac("sha256", secret)
    .update(payload)
    .digest("base64url")
    .slice(0, 22)
}

function verifyToken(payload: string, token: string): boolean {
  const secret = getSigningSecret()
  if (!secret || !token) return false
  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url")
    .slice(0, 22)
  const a = Buffer.from(expected, "utf8")
  const b = Buffer.from(token, "utf8")
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export function signStudentResultToken(studentId: string): string {
  return signToken(`student-result:v1:${studentId}`)
}

export function verifyStudentResultToken(studentId: string, token: string): boolean {
  if (!studentId) return false
  return verifyToken(`student-result:v1:${studentId}`, token)
}

export function getStudentResultPath(studentId: string): string {
  return `/results/${encodeURIComponent(studentId)}/${signStudentResultToken(studentId)}`
}

export function signExamResultToken(examId: number): string {
  if (!Number.isInteger(examId) || examId <= 0) {
    throw new Error("Invalid examId")
  }
  return signToken(`exam-result:v1:${examId}`)
}

export function verifyExamResultToken(examId: number, token: string): boolean {
  if (!Number.isInteger(examId) || examId <= 0) return false
  return verifyToken(`exam-result:v1:${examId}`, token)
}

export function getExamResultPath(examId: number): string {
  return `/results/exam/${examId}/${signExamResultToken(examId)}`
}

export interface StudentResultCardExam {
  markId: number
  examId: number
  title: string
  type: string
  examDate: string
  totalMarks: number
  obtainedMarks: number | null
  isAbsent: boolean
  isRetake: boolean
  rank: number | null
  totalScored: number
  highestMarks: number | null
  classAvgMarks: number | null
  remarks: string | null
  status: string
}

export interface OverallRankSummary {
  rank: number | null
  totalRanked: number
}

export interface StudentResultCardData {
  institute: {
    name: string
    phone: string | null
    address: string | null
  }
  student: {
    id: string
    studentId: string
    name: string
    photoUrl: string | null
    roll: string | null
    className: string
    batchName: string | null
  }
  exams: StudentResultCardExam[]
  overallRankByType: Record<string, OverallRankSummary>
  lastUpdated: string | null
}

/**
 * Loads only safe, non-PII student report-card data for PUBLISHED and ARCHIVED exams.
 * Never exposes DRAFT exams, phone numbers, emails, addresses, or internal notes.
 */
export async function loadStudentResultCardData(
  studentId: string,
  orgId?: string
): Promise<StudentResultCardData | null> {
  const student = await prisma.student.findFirst({
    where: {
      id: studentId,
      ...(orgId ? { orgId } : { org: { isActive: true } }),
    },
    select: {
      id: true,
      studentId: true,
      name: true,
      photoUrl: true,
      roll: true,
      orgId: true,
      classId: true,
      batchId: true,
      class: { select: { name: true } },
      batch: { select: { name: true } },
      org: { select: { name: true } },
    },
  })

  if (!student) return null

  const [settings, marks] = await Promise.all([
    prisma.systemSetting.findMany({
      where: {
        orgId: student.orgId,
        key: { in: ["institute_name", "institute_phone", "institute_address"] },
      },
      select: { key: true, value: true },
    }),
    prisma.mark.findMany({
      where: {
        studentId: student.id,
        exam: {
          orgId: student.orgId,
          status: { in: ["PUBLISHED", "ARCHIVED"] },
        },
      },
      select: {
        id: true,
        obtainedMarks: true,
        isAbsent: true,
        isRetake: true,
        rank: true,
        remarks: true,
        updatedAt: true,
        exam: {
          select: {
            id: true,
            title: true,
            type: true,
            examDate: true,
            totalMarks: true,
            status: true,
            updatedAt: true,
          },
        },
      },
      orderBy: [{ exam: { examDate: "asc" } }, { exam: { id: "asc" } }],
    }),
  ])

  const examIds = marks.map(m => m.exam.id)
  const [examStats, peerMarks] = examIds.length > 0
    ? await Promise.all([
        prisma.mark.groupBy({
          by: ["examId"],
          where: {
            examId: { in: examIds },
            isAbsent: false,
            obtainedMarks: { not: null },
          },
          _count: { _all: true },
          _avg: { obtainedMarks: true },
          _max: { obtainedMarks: true },
        }),
        prisma.mark.findMany({
          where: {
            examId: { in: examIds },
            isAbsent: false,
            obtainedMarks: { not: null },
            student: {
              orgId: student.orgId,
              classId: student.classId,
              ...(student.batchId ? { batchId: student.batchId } : {}),
            },
          },
          select: {
            examId: true,
            studentId: true,
            obtainedMarks: true,
          },
        }),
      ])
    : [[], []]

  const statsMap = new Map(
    examStats.map(c => [
      c.examId,
      {
        totalScored: c._count._all,
        highestMarks: c._max.obtainedMarks ?? null,
        classAvgMarks: c._avg.obtainedMarks ?? null,
      },
    ])
  )

  const examMetaMap = new Map(marks.map(m => [m.exam.id, { type: m.exam.type, totalMarks: m.exam.totalMarks }]))
  const types = Array.from(new Set(marks.map(m => m.exam.type)))
  const overallRankByType: Record<string, OverallRankSummary> = {}

  for (const bucket of ["ALL", ...types]) {
    const totals = new Map<string, { obtained: number; possible: number }>()
    for (const pm of peerMarks) {
      if (pm.obtainedMarks === null) continue
      const meta = examMetaMap.get(pm.examId)
      if (!meta || meta.totalMarks <= 0) continue
      if (bucket !== "ALL" && meta.type !== bucket) continue
      const prev = totals.get(pm.studentId) ?? { obtained: 0, possible: 0 }
      prev.obtained += pm.obtainedMarks
      prev.possible += meta.totalMarks
      totals.set(pm.studentId, prev)
    }
    const rankMap = computeCompetitionRanks(
      Array.from(totals.entries()).map(([sid, t]) => ({
        id: sid,
        score: t.possible > 0 ? (t.obtained / t.possible) * 100 : null,
      }))
    )
    overallRankByType[bucket] = {
      rank: rankMap.get(student.id) ?? null,
      totalRanked: rankMap.size,
    }
  }

  const settingMap = new Map(settings.map(s => [s.key, s.value]))
  const instituteName = settingMap.get("institute_name")?.trim() || student.org.name

  let latestTs = 0
  const exams: StudentResultCardExam[] = marks.map(m => {
    const ts = Math.max(m.updatedAt.getTime(), m.exam.updatedAt.getTime())
    if (ts > latestTs) latestTs = ts
    const st = statsMap.get(m.exam.id)
    return {
      markId: m.id,
      examId: m.exam.id,
      title: m.exam.title,
      type: m.exam.type,
      examDate: m.exam.examDate.toISOString(),
      totalMarks: m.exam.totalMarks,
      obtainedMarks: m.obtainedMarks,
      isAbsent: m.isAbsent,
      isRetake: m.isRetake,
      rank: m.rank,
      totalScored: st?.totalScored ?? 0,
      highestMarks: st?.highestMarks ?? null,
      classAvgMarks: st?.classAvgMarks ?? null,
      remarks: m.remarks,
      status: m.exam.status,
    }
  })

  return {
    institute: {
      name: instituteName,
      phone: settingMap.get("institute_phone")?.trim() || null,
      address: settingMap.get("institute_address")?.trim() || null,
    },
    student: {
      id: student.id,
      studentId: student.studentId,
      name: student.name,
      photoUrl: student.photoUrl,
      roll: student.roll,
      className: student.class.name,
      batchName: student.batch?.name ?? null,
    },
    exams,
    overallRankByType,
    lastUpdated: latestTs > 0 ? new Date(latestTs).toISOString() : null,
  }
}

export interface PublicExamResultMark {
  id: number
  obtainedMarks: number | null
  isAbsent: boolean
  isRetake: boolean
  rank: number | null
  remarks: string | null
  student: {
    name: string
    roll: string | null
  }
}

export interface PublicExamResultData {
  institute: {
    name: string
    phone: string | null
    address: string | null
  }
  exam: {
    title: string
    type: string
    examDate: string
    totalMarks: number
    className: string
    batchName: string | null
  }
  marks: PublicExamResultMark[]
  lastUpdated: string
}

/**
 * Loads minimal, non-PII data for a single PUBLISHED exam shared via signed link.
 * Returns null for DRAFT/ARCHIVED exams, inactive orgs, or unknown IDs.
 * Excludes student IDs, photos, phone numbers, guardians, notes, and internal links.
 */
export async function loadPublicExamResultData(
  examId: number
): Promise<PublicExamResultData | null> {
  if (!Number.isInteger(examId) || examId <= 0) return null

  const exam = await prisma.exam.findFirst({
    where: {
      id: examId,
      status: "PUBLISHED",
      org: { isActive: true },
    },
    select: {
      id: true,
      title: true,
      type: true,
      examDate: true,
      totalMarks: true,
      orgId: true,
      updatedAt: true,
      class: { select: { name: true } },
      batch: { select: { name: true } },
      org: { select: { name: true } },
    },
  })

  if (!exam) return null

  const [settings, marks] = await Promise.all([
    prisma.systemSetting.findMany({
      where: {
        orgId: exam.orgId,
        key: { in: ["institute_name", "institute_phone", "institute_address"] },
      },
      select: { key: true, value: true },
    }),
    prisma.mark.findMany({
      where: { examId: exam.id },
      select: {
        id: true,
        obtainedMarks: true,
        isAbsent: true,
        isRetake: true,
        rank: true,
        remarks: true,
        updatedAt: true,
        student: { select: { name: true, roll: true } },
      },
      orderBy: [{ rank: { sort: "asc", nulls: "last" } }, { student: { name: "asc" } }],
    }),
  ])

  const settingMap = new Map(settings.map(s => [s.key, s.value]))
  const instituteName = settingMap.get("institute_name")?.trim() || exam.org.name

  let latestTs = exam.updatedAt.getTime()
  const safeMarks: PublicExamResultMark[] = marks.map(m => {
    if (m.updatedAt.getTime() > latestTs) latestTs = m.updatedAt.getTime()
    return {
      id: m.id,
      obtainedMarks: m.obtainedMarks,
      isAbsent: m.isAbsent,
      isRetake: m.isRetake,
      rank: m.rank,
      remarks: m.remarks,
      student: {
        name: m.student.name,
        roll: m.student.roll,
      },
    }
  })

  return {
    institute: {
      name: instituteName,
      phone: settingMap.get("institute_phone")?.trim() || null,
      address: settingMap.get("institute_address")?.trim() || null,
    },
    exam: {
      title: exam.title,
      type: exam.type,
      examDate: exam.examDate.toISOString(),
      totalMarks: exam.totalMarks,
      className: exam.class.name,
      batchName: exam.batch?.name ?? null,
    },
    marks: safeMarks,
    lastUpdated: new Date(latestTs).toISOString(),
  }
}
