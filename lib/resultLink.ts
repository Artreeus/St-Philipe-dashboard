import { createHmac, timingSafeEqual } from "node:crypto"
import { prisma } from "@/lib/prisma"

function getSigningSecret(): string | null {
  return (
    process.env.RESULT_LINK_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    null
  )
}

export function signStudentResultToken(studentId: string): string {
  const secret = getSigningSecret()
  if (!secret) {
    throw new Error("Missing AUTH_SECRET / NEXTAUTH_SECRET / RESULT_LINK_SECRET for signing result links")
  }
  return createHmac("sha256", secret)
    .update(`student-result:v1:${studentId}`)
    .digest("base64url")
    .slice(0, 22)
}

export function verifyStudentResultToken(studentId: string, token: string): boolean {
  const secret = getSigningSecret()
  if (!secret || !studentId || !token) return false
  const expected = createHmac("sha256", secret)
    .update(`student-result:v1:${studentId}`)
    .digest("base64url")
    .slice(0, 22)
  const a = Buffer.from(expected, "utf8")
  const b = Buffer.from(token, "utf8")
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export function getStudentResultPath(studentId: string): string {
  return `/results/${encodeURIComponent(studentId)}/${signStudentResultToken(studentId)}`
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
  remarks: string | null
  status: string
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
  const scoredCounts = examIds.length > 0
    ? await prisma.mark.groupBy({
        by: ["examId"],
        where: {
          examId: { in: examIds },
          isAbsent: false,
          obtainedMarks: { not: null },
        },
        _count: { _all: true },
      })
    : []
  const scoredCountMap = new Map(scoredCounts.map(c => [c.examId, c._count._all]))

  const settingMap = new Map(settings.map(s => [s.key, s.value]))
  const instituteName = settingMap.get("institute_name")?.trim() || student.org.name

  let latestTs = 0
  const exams: StudentResultCardExam[] = marks.map(m => {
    const ts = Math.max(m.updatedAt.getTime(), m.exam.updatedAt.getTime())
    if (ts > latestTs) latestTs = ts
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
      totalScored: scoredCountMap.get(m.exam.id) ?? 0,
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
    lastUpdated: latestTs > 0 ? new Date(latestTs).toISOString() : null,
  }
}
