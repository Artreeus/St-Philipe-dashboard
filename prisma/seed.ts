import {
  PrismaClient,
  RoleName,
  FeeStatus,
  PaymentMethod,
  Grade,
} from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

function gradeOf(obtained: number, total: number): Grade {
  const p = (obtained / total) * 100
  if (p >= 80) return "APLUS"
  if (p >= 70) return "A"
  if (p >= 60) return "AMINUS"
  if (p >= 50) return "B"
  if (p >= 40) return "C"
  if (p >= 33) return "D"
  return "F"
}

function rcpt(year: number, month: number, seq: number) {
  return `SP-${year}${String(month).padStart(2, "0")}-${String(seq).padStart(4, "0")}`
}

async function main() {
  console.log("Seeding database…\n")

  // ── 1. Roles ───────────────────────────────────────────────────────────────
  const roleNames: RoleName[] = [
    "SUPER_ADMIN", "ADMIN", "TEACHER", "ACCOUNTANT",
    "RECEPTIONIST", "SMS_MANAGER", "READ_ONLY",
  ]
  for (const name of roleNames) {
    await prisma.role.upsert({ where: { name }, update: {}, create: { name } })
  }
  console.log("✓ Roles")

  // ── 2. Permissions ─────────────────────────────────────────────────────────
  const PERMS: Record<RoleName, { module: string; action: string }[]> = {
    SUPER_ADMIN: [{ module: "*", action: "*" }],
    ADMIN: [
      { module: "students", action: "read" }, { module: "students", action: "write" }, { module: "students", action: "delete" },
      { module: "guardians", action: "read" }, { module: "guardians", action: "write" },
      { module: "classes", action: "read" }, { module: "classes", action: "write" },
      { module: "exams", action: "read" }, { module: "exams", action: "write" },
      { module: "marks", action: "read" }, { module: "marks", action: "write" },
      { module: "sms", action: "send" }, { module: "reports", action: "read" },
    ],
    TEACHER: [
      { module: "students", action: "read" }, { module: "classes", action: "read" },
      { module: "exams", action: "read" }, { module: "exams", action: "write" },
      { module: "marks", action: "read" }, { module: "marks", action: "write" },
    ],
    ACCOUNTANT: [
      { module: "students", action: "read" },
      { module: "fees", action: "read" }, { module: "fees", action: "write" },
      { module: "payments", action: "read" }, { module: "payments", action: "write" },
      { module: "sms", action: "send" }, { module: "reports", action: "read" },
    ],
    RECEPTIONIST: [
      { module: "students", action: "read" }, { module: "students", action: "write" },
      { module: "guardians", action: "read" }, { module: "guardians", action: "write" },
      { module: "classes", action: "read" },
    ],
    SMS_MANAGER: [
      { module: "students", action: "read" },
      { module: "sms", action: "send" }, { module: "sms", action: "read" },
    ],
    READ_ONLY: [
      { module: "students", action: "read" }, { module: "classes", action: "read" },
      { module: "exams", action: "read" }, { module: "reports", action: "read" },
    ],
  }
  for (const [rn, perms] of Object.entries(PERMS)) {
    const role = await prisma.role.findUnique({ where: { name: rn as RoleName } })
    if (!role) continue
    for (const p of perms) {
      await prisma.permission.upsert({
        where: { module_action_roleId: { module: p.module, action: p.action, roleId: role.id } },
        update: {},
        create: { module: p.module, action: p.action, roleId: role.id },
      })
    }
  }
  console.log("✓ Permissions")

  // ── 3. Users ───────────────────────────────────────────────────────────────
  const pw = await bcrypt.hash("Admin@123", 12)
  const userData = [
    { name: "Super Admin",   email: "admin@stphilipe.com",    role: "SUPER_ADMIN"  as RoleName },
    { name: "Md. Karim",     email: "manager@stphilipe.com",  role: "ADMIN"        as RoleName },
    { name: "Rina Akter",    email: "teacher@stphilipe.com",  role: "TEACHER"      as RoleName },
    { name: "Farhan Ahmed",  email: "accounts@stphilipe.com", role: "ACCOUNTANT"   as RoleName },
    { name: "Sadia Islam",   email: "front@stphilipe.com",    role: "RECEPTIONIST" as RoleName },
    { name: "Jahir Hossain", email: "sms@stphilipe.com",      role: "SMS_MANAGER"  as RoleName },
    { name: "Nusrat Jahan",  email: "viewer@stphilipe.com",   role: "READ_ONLY"    as RoleName },
  ]
  for (const u of userData) {
    const role = await prisma.role.findUniqueOrThrow({ where: { name: u.role } })
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { name: u.name, email: u.email, password: pw, roleId: role.id, isActive: true },
    })
  }
  console.log("✓ Users")

  const adminUser      = await prisma.user.findUniqueOrThrow({ where: { email: "admin@stphilipe.com" } })
  const teacherUser    = await prisma.user.findUniqueOrThrow({ where: { email: "teacher@stphilipe.com" } })
  const accountantUser = await prisma.user.findUniqueOrThrow({ where: { email: "accounts@stphilipe.com" } })

  // ── 4. Classes & Subjects ──────────────────────────────────────────────────
  const classData = [
    { name: "Class 8",        order: 1, subjects: ["Bengali", "English", "Mathematics", "Science", "Social Studies", "ICT"] },
    { name: "Class 9",        order: 2, subjects: ["Bengali", "English", "Mathematics", "Physics", "Chemistry", "Biology", "Higher Math"] },
    { name: "Class 10 (SSC)", order: 3, subjects: ["Bengali", "English", "Mathematics", "Physics", "Chemistry", "Biology", "Higher Math", "ICT"] },
    { name: "HSC 1st Year",   order: 4, subjects: ["Bengali", "English", "Physics", "Chemistry", "Mathematics", "Biology", "ICT"] },
    { name: "HSC 2nd Year",   order: 5, subjects: ["Bengali", "English", "Physics", "Chemistry", "Mathematics", "Biology", "ICT"] },
  ]
  const classMap: Record<string, number> = {}
  for (const c of classData) {
    const cls = await prisma.class.upsert({
      where: { name: c.name }, update: { order: c.order },
      create: { name: c.name, order: c.order },
    })
    classMap[c.name] = cls.id
    for (const subj of c.subjects) {
      await prisma.subject.upsert({
        where: { name_classId: { name: subj, classId: cls.id } },
        update: {}, create: { name: subj, classId: cls.id },
      })
    }
  }
  console.log("✓ Classes & subjects")

  // ── 5. Batches ─────────────────────────────────────────────────────────────
  const batchMap: Record<string, number> = {}
  for (const c of classData) {
    const classId = classMap[c.name]
    for (const [bname, days, start, end, room] of [
      ["Morning", ["Sat", "Mon", "Wed"], "08:00", "10:00", "Room 101"],
      ["Evening", ["Sun", "Tue", "Thu"], "16:00", "18:00", "Room 102"],
    ] as [string, string[], string, string, string][]) {
      const batch = await prisma.batch.upsert({
        where: { name_classId: { name: bname, classId } },
        update: {},
        create: { name: bname, classId, teacherId: teacherUser.id, room, days, timeStart: start, timeEnd: end, capacity: 30, isActive: true },
      })
      batchMap[`${c.name}:${bname}`] = batch.id
    }
  }
  console.log("✓ Batches")

  // ── 6. Guardians ───────────────────────────────────────────────────────────
  const guardianData = [
    { name: "Mohammad Hasan",   phone: "01711001001", relation: "Father", address: "Mirpur, Dhaka" },
    { name: "Abdur Rahman",     phone: "01711001002", relation: "Father", address: "Uttara, Dhaka" },
    { name: "Nurul Islam",      phone: "01711001003", relation: "Father", address: "Motijheel, Dhaka" },
    { name: "Kamal Hossain",    phone: "01711001004", relation: "Father", address: "Gulshan, Dhaka" },
    { name: "Rahim Uddin",      phone: "01711001005", relation: "Father", address: "Banani, Dhaka" },
    { name: "Jahed Ali",        phone: "01711001006", relation: "Father", address: "Dhanmondi, Dhaka" },
    { name: "Selim Reza",       phone: "01711001007", relation: "Father", address: "Tejgaon, Dhaka" },
    { name: "Monirul Islam",    phone: "01711001008", relation: "Father", address: "Bashundhara, Dhaka" },
    { name: "Shahidul Haque",   phone: "01711001009", relation: "Father", address: "Khilgaon, Dhaka" },
    { name: "Belal Hossain",    phone: "01711001010", relation: "Father", address: "Demra, Dhaka" },
    { name: "Sufia Khatun",     phone: "01711001011", relation: "Mother", address: "Rayer Bazar, Dhaka" },
    { name: "Halima Begum",     phone: "01711001012", relation: "Mother", address: "Kafrul, Dhaka" },
    { name: "Nasrin Akter",     phone: "01711001013", relation: "Mother", address: "Malibagh, Dhaka" },
    { name: "Farida Parvin",    phone: "01711001014", relation: "Mother", address: "Shyampur, Dhaka" },
    { name: "Amina Begum",      phone: "01711001015", relation: "Mother", address: "Lalbagh, Dhaka" },
    { name: "Tayebur Rahman",   phone: "01711001016", relation: "Father", address: "Hazaribagh, Dhaka" },
    { name: "Mizanur Rahman",   phone: "01711001017", relation: "Father", address: "Jatrabari, Dhaka" },
    { name: "Enamul Haque",     phone: "01711001018", relation: "Father", address: "Wari, Dhaka" },
    { name: "Zakir Hossain",    phone: "01711001019", relation: "Father", address: "Sutrapur, Dhaka" },
    { name: "Alauddin Ahmed",   phone: "01711001020", relation: "Father", address: "Kotwali, Dhaka" },
    { name: "Hamidur Rahman",   phone: "01711001021", relation: "Father", address: "Chawkbazar, Dhaka" },
    { name: "Jabbar Sheikh",    phone: "01711001022", relation: "Father", address: "Badda, Dhaka" },
    { name: "Mahbub Alam",      phone: "01711001023", relation: "Father", address: "Pallabi, Dhaka" },
    { name: "Rafiqul Islam",    phone: "01711001024", relation: "Father", address: "Khilkhet, Dhaka" },
    { name: "Azizul Haque",     phone: "01711001025", relation: "Father", address: "Cantonment, Dhaka" },
    { name: "Nazrul Islam",     phone: "01711001026", relation: "Father", address: "Airport, Dhaka" },
    { name: "Siddiqur Rahman",  phone: "01711001027", relation: "Father", address: "Tongi, Gazipur" },
    { name: "Tofazzal Hossain", phone: "01711001028", relation: "Father", address: "Savar, Dhaka" },
    { name: "Nur Mohammad",     phone: "01711001029", relation: "Father", address: "Narayanganj" },
    { name: "Anwar Hossain",    phone: "01711001030", relation: "Father", address: "Keraniganj, Dhaka" },
  ]
  const guardianIds: string[] = []
  for (const g of guardianData) {
    const guardian = await prisma.guardian.upsert({
      where: { phone: g.phone }, update: {},
      create: { name: g.name, phone: g.phone, relation: g.relation, address: g.address },
    })
    guardianIds.push(guardian.id)
  }
  console.log("✓ Guardians")

  // ── 7. Students ────────────────────────────────────────────────────────────
  const studentData = [
    // Class 8 (8 students, indices 0–7)
    { sid: "SP-2026-0001", name: "Tanvir Ahmed",      ck: "Class 8",        b: "Morning", roll: "01", adm: "2026-01-05", gi: 0  },
    { sid: "SP-2026-0002", name: "Riya Islam",         ck: "Class 8",        b: "Morning", roll: "02", adm: "2026-01-05", gi: 1,  ph: "01912001001" },
    { sid: "SP-2026-0003", name: "Sajid Hossain",      ck: "Class 8",        b: "Morning", roll: "03", adm: "2026-01-06", gi: 2  },
    { sid: "SP-2026-0004", name: "Nadia Akter",        ck: "Class 8",        b: "Evening", roll: "04", adm: "2026-01-07", gi: 3  },
    { sid: "SP-2026-0005", name: "Mehedi Hasan",       ck: "Class 8",        b: "Evening", roll: "05", adm: "2026-02-01", gi: 4  },
    { sid: "SP-2026-0006", name: "Sumaya Khanam",      ck: "Class 8",        b: "Evening", roll: "06", adm: "2026-02-03", gi: 5  },
    { sid: "SP-2026-0007", name: "Rasel Mahmud",       ck: "Class 8",        b: "Morning", roll: "07", adm: "2026-02-10", gi: 6  },
    { sid: "SP-2026-0008", name: "Popy Akter",         ck: "Class 8",        b: "Evening", roll: "08", adm: "2026-02-15", gi: 7  },
    // Class 9 (7 students, indices 8–14)
    { sid: "SP-2026-0009", name: "Rakib Islam",        ck: "Class 9",        b: "Morning", roll: "01", adm: "2026-01-05", gi: 8  },
    { sid: "SP-2026-0010", name: "Tasnim Jahan",       ck: "Class 9",        b: "Morning", roll: "02", adm: "2026-01-05", gi: 9,  ph: "01912001010" },
    { sid: "SP-2026-0011", name: "Masum Billah",       ck: "Class 9",        b: "Evening", roll: "03", adm: "2026-01-08", gi: 10 },
    { sid: "SP-2026-0012", name: "Afroza Begum",       ck: "Class 9",        b: "Evening", roll: "04", adm: "2026-01-10", gi: 11 },
    { sid: "SP-2026-0013", name: "Zahirul Islam",      ck: "Class 9",        b: "Morning", roll: "05", adm: "2026-02-05", gi: 12 },
    { sid: "SP-2026-0014", name: "Kohinoor Begum",     ck: "Class 9",        b: "Morning", roll: "06", adm: "2026-02-08", gi: 13 },
    { sid: "SP-2026-0015", name: "Arman Hossain",      ck: "Class 9",        b: "Evening", roll: "07", adm: "2026-03-01", gi: 14 },
    // Class 10 SSC (6 students, indices 15–20)
    { sid: "SP-2025-0001", name: "Sazzad Hossain",     ck: "Class 10 (SSC)", b: "Morning", roll: "01", adm: "2025-01-05", gi: 15, ph: "01912001020" },
    { sid: "SP-2025-0002", name: "Sumaiya Islam",      ck: "Class 10 (SSC)", b: "Morning", roll: "02", adm: "2025-01-05", gi: 16 },
    { sid: "SP-2025-0003", name: "Rabiul Alam",        ck: "Class 10 (SSC)", b: "Morning", roll: "03", adm: "2025-01-06", gi: 17 },
    { sid: "SP-2025-0004", name: "Farhana Akter",      ck: "Class 10 (SSC)", b: "Evening", roll: "04", adm: "2025-01-08", gi: 18 },
    { sid: "SP-2025-0005", name: "Nahid Hasan",        ck: "Class 10 (SSC)", b: "Evening", roll: "05", adm: "2025-02-01", gi: 19 },
    { sid: "SP-2025-0006", name: "Sharmin Nahar",      ck: "Class 10 (SSC)", b: "Evening", roll: "06", adm: "2025-02-05", gi: 20 },
    // HSC 1st Year (5 students, indices 21–25)
    { sid: "SP-2025-0101", name: "Imran Hossain",      ck: "HSC 1st Year",   b: "Morning", roll: "01", adm: "2025-07-10", gi: 21, ph: "01912001025" },
    { sid: "SP-2025-0102", name: "Mehjabin Chowdhury", ck: "HSC 1st Year",   b: "Morning", roll: "02", adm: "2025-07-10", gi: 22 },
    { sid: "SP-2025-0103", name: "Ridwan Ahmed",       ck: "HSC 1st Year",   b: "Evening", roll: "03", adm: "2025-07-12", gi: 23 },
    { sid: "SP-2025-0104", name: "Tonima Khatun",      ck: "HSC 1st Year",   b: "Evening", roll: "04", adm: "2025-08-01", gi: 24 },
    { sid: "SP-2025-0105", name: "Abid Hassan",        ck: "HSC 1st Year",   b: "Morning", roll: "05", adm: "2025-08-05", gi: 25 },
    // HSC 2nd Year (4 students, indices 26–29)
    { sid: "SP-2024-0001", name: "Nusrat Sultana",     ck: "HSC 2nd Year",   b: "Morning", roll: "01", adm: "2024-07-15", gi: 26, ph: "01912001028" },
    { sid: "SP-2024-0002", name: "Siful Islam",        ck: "HSC 2nd Year",   b: "Morning", roll: "02", adm: "2024-07-15", gi: 27 },
    { sid: "SP-2024-0003", name: "Poly Akter",         ck: "HSC 2nd Year",   b: "Evening", roll: "03", adm: "2024-07-20", gi: 28 },
    { sid: "SP-2024-0004", name: "Mahfuz Rahman",      ck: "HSC 2nd Year",   b: "Evening", roll: "04", adm: "2024-08-01", gi: 29 },
  ] as { sid: string; name: string; ck: string; b: string; roll: string; adm: string; gi: number; ph?: string }[]

  const studentIds: string[] = []
  for (const s of studentData) {
    const student = await prisma.student.upsert({
      where: { studentId: s.sid },
      update: {},
      create: {
        studentId: s.sid, name: s.name, phone: s.ph ?? null,
        classId: classMap[s.ck], batchId: batchMap[`${s.ck}:${s.b}`],
        guardianId: guardianIds[s.gi], roll: s.roll,
        admissionDate: new Date(s.adm), isActive: true,
      },
    })
    studentIds.push(student.id)
  }
  console.log(`✓ Students (${studentIds.length})`)

  // ── 8. Fee Categories ──────────────────────────────────────────────────────
  const feeCatData = [
    { name: "Monthly Tuition", amount: 2500, isRecurring: true,  desc: "Monthly coaching fee" },
    { name: "Admission Fee",   amount: 5000, isRecurring: false, desc: "One-time admission charge" },
    { name: "Exam Fee",        amount:  500, isRecurring: true,  desc: "Per-exam assessment fee" },
    { name: "Library Fee",     amount:  200, isRecurring: true,  desc: "Monthly library access" },
  ]
  const feeCatIds: Record<string, number> = {}
  const feeCatAmts: Record<string, number> = {}
  for (const fc of feeCatData) {
    const cat = await prisma.feeCategory.upsert({
      where: { name: fc.name }, update: {},
      create: { name: fc.name, amount: fc.amount, isRecurring: fc.isRecurring, description: fc.desc, isActive: true },
    })
    feeCatIds[fc.name] = cat.id
    feeCatAmts[fc.name] = fc.amount
  }
  console.log("✓ Fee categories")

  // ── 9. Student Fees + Payments ─────────────────────────────────────────────
  // Admission fee: all students, PAID (sentinel month=0, year=2026)
  // Monthly tuition Jan–Jun 2026:
  //   indices 0–9  → all PAID
  //   indices 10–19 → Jan–Apr PAID, May–Jun PENDING
  //   indices 20–29 → Jan–Feb PAID, Mar–Jun OVERDUE
  const tuitionCatId   = feeCatIds["Monthly Tuition"]
  const admissionCatId = feeCatIds["Admission Fee"]
  const tuitionAmt     = feeCatAmts["Monthly Tuition"]
  const admissionAmt   = feeCatAmts["Admission Fee"]

  for (let si = 0; si < studentIds.length; si++) {
    const sid = studentIds[si]

    // Admission fee
    const admFee = await prisma.studentFee.upsert({
      where: { studentId_categoryId_month_year: { studentId: sid, categoryId: admissionCatId, month: 0, year: 2026 } },
      update: {},
      create: { studentId: sid, categoryId: admissionCatId, amount: admissionAmt, month: 0, year: 2026, dueDate: new Date("2026-01-15"), status: "PAID", discount: 0 },
    })
    await prisma.payment.upsert({
      where: { receiptNumber: rcpt(2026, 1, si + 1) },
      update: {},
      create: { studentFeeId: admFee.id, amount: admissionAmt, method: "CASH", receiptNumber: rcpt(2026, 1, si + 1), paidAt: new Date("2026-01-15"), collectedById: accountantUser.id },
    })

    // Monthly tuition Jan–Jun
    for (const month of [1, 2, 3, 4, 5, 6]) {
      let status: FeeStatus
      if (si < 10) {
        status = "PAID"
      } else if (si < 20) {
        status = month <= 4 ? "PAID" : "PENDING"
      } else {
        status = month <= 2 ? "PAID" : "OVERDUE"
      }

      const fee = await prisma.studentFee.upsert({
        where: { studentId_categoryId_month_year: { studentId: sid, categoryId: tuitionCatId, month, year: 2026 } },
        update: {},
        create: { studentId: sid, categoryId: tuitionCatId, amount: tuitionAmt, month, year: 2026, dueDate: new Date(`2026-${String(month).padStart(2, "0")}-10`), status, discount: 0 },
      })

      if (status === "PAID") {
        // seq 100 + (si*6) + (month-1) → well above the 0–29 range used for admission fees
        const seq = 100 + si * 6 + (month - 1)
        const method: PaymentMethod = si % 3 === 0 ? "MOBILE_BANKING" : "CASH"
        await prisma.payment.upsert({
          where: { receiptNumber: rcpt(2026, month, seq) },
          update: {},
          create: { studentFeeId: fee.id, amount: tuitionAmt, method, receiptNumber: rcpt(2026, month, seq), paidAt: new Date(`2026-${String(month).padStart(2, "0")}-12`), collectedById: accountantUser.id },
        })
      }
    }
  }
  console.log("✓ Student fees & payments")

  // ── 10. Exams ──────────────────────────────────────────────────────────────
  // Use findFirst+create to avoid explicit IDs — explicit IDs break PostgreSQL sequences
  const cls10Id        = classMap["Class 10 (SSC)"]
  const cls9Id         = classMap["Class 9"]
  const cls8Id         = classMap["Class 8"]
  const hsc1Id         = classMap["HSC 1st Year"]
  const cls10MorningId = batchMap["Class 10 (SSC):Morning"]
  const cls9MorningId  = batchMap["Class 9:Morning"]

  async function findOrCreateExam(title: string, data: Parameters<typeof prisma.exam.create>[0]["data"]) {
    return (await prisma.exam.findFirst({ where: { title } })) ?? (await prisma.exam.create({ data }))
  }

  const exam1 = await findOrCreateExam("Monthly Test — February 2026", {
    title: "Monthly Test — February 2026", type: "MONTHLY", classId: cls10Id,
    examDate: new Date("2026-02-20"), totalMarks: 100, passMarks: 33, status: "ARCHIVED", createdById: adminUser.id,
  })
  const exam2 = await findOrCreateExam("Monthly Test — April 2026", {
    title: "Monthly Test — April 2026", type: "MONTHLY", classId: cls10Id, batchId: cls10MorningId,
    examDate: new Date("2026-04-25"), totalMarks: 100, passMarks: 33, status: "PUBLISHED", createdById: teacherUser.id,
  })
  await findOrCreateExam("Weekly Test — June Week 1", {
    title: "Weekly Test — June Week 1", type: "WEEKLY", classId: cls9Id, batchId: cls9MorningId,
    examDate: new Date("2026-06-15"), totalMarks: 50, passMarks: 20, status: "DRAFT", createdById: teacherUser.id,
  })
  const exam4 = await findOrCreateExam("Monthly Test — May 2026", {
    title: "Monthly Test — May 2026", type: "MONTHLY", classId: cls8Id,
    examDate: new Date("2026-05-28"), totalMarks: 100, passMarks: 33, status: "PUBLISHED", createdById: adminUser.id,
  })
  const exam5 = await findOrCreateExam("Model Test — January 2026", {
    title: "Model Test — January 2026", type: "MODEL_TEST", classId: hsc1Id,
    examDate: new Date("2026-01-25"), totalMarks: 100, passMarks: 40, status: "ARCHIVED", createdById: teacherUser.id,
  })
  console.log("✓ Exams")

  // ── 11. Marks ──────────────────────────────────────────────────────────────
  // Exam 1: Class 10 all students (ARCHIVED), indices 15–20
  const e1raw = [
    { idx: 15, m: 85 }, { idx: 16, m: 72 }, { idx: 17, m: 68 },
    { idx: 18, m: 55 }, { idx: 19, m: 40 }, { idx: 20, m: 38 },
  ].sort((a, b) => b.m - a.m)
  for (let rank = 0; rank < e1raw.length; rank++) {
    const { idx, m } = e1raw[rank]
    await prisma.mark.upsert({
      where: { examId_studentId: { examId: exam1.id, studentId: studentIds[idx] } },
      update: {},
      create: { examId: exam1.id, studentId: studentIds[idx], obtainedMarks: m, isAbsent: false, isRetake: false, grade: gradeOf(m, 100), rank: rank + 1 },
    })
  }

  // Exam 2: Class 10 Morning batch (PUBLISHED), indices 15–17
  const e2raw = [
    { idx: 15, m: 92 }, { idx: 16, m: 78 }, { idx: 17, m: 61 },
  ].sort((a, b) => b.m - a.m)
  for (let rank = 0; rank < e2raw.length; rank++) {
    const { idx, m } = e2raw[rank]
    await prisma.mark.upsert({
      where: { examId_studentId: { examId: exam2.id, studentId: studentIds[idx] } },
      update: {},
      create: { examId: exam2.id, studentId: studentIds[idx], obtainedMarks: m, isAbsent: false, isRetake: false, grade: gradeOf(m, 100), rank: rank + 1 },
    })
  }

  // Exam 4: Class 8 all students (PUBLISHED), indices 0–7, last one absent
  const e4raw = [
    { idx: 0, m: 88 }, { idx: 1, m: 75 }, { idx: 2, m: 70 }, { idx: 3, m: 52 },
    { idx: 4, m: 45 }, { idx: 5, m: 35 }, { idx: 6, m: 82 }, { idx: 7, m: 0, absent: true },
  ].sort((a, b) => (b.absent ? -1 : 0) - (a.absent ? -1 : 0) || b.m - a.m)
  let e4rank = 1
  for (const { idx, m, absent } of e4raw) {
    const isAbsent = absent === true
    await prisma.mark.upsert({
      where: { examId_studentId: { examId: exam4.id, studentId: studentIds[idx] } },
      update: {},
      create: { examId: exam4.id, studentId: studentIds[idx], obtainedMarks: isAbsent ? null : m, isAbsent, isRetake: false, grade: isAbsent ? null : gradeOf(m, 100), rank: isAbsent ? null : e4rank++ },
    })
  }

  // Exam 5: HSC 1st Year all students (ARCHIVED), indices 21–25
  const e5raw = [
    { idx: 21, m: 90 }, { idx: 22, m: 84 }, { idx: 23, m: 72 },
    { idx: 24, m: 55 }, { idx: 25, m: 48 },
  ].sort((a, b) => b.m - a.m)
  for (let rank = 0; rank < e5raw.length; rank++) {
    const { idx, m } = e5raw[rank]
    await prisma.mark.upsert({
      where: { examId_studentId: { examId: exam5.id, studentId: studentIds[idx] } },
      update: {},
      create: { examId: exam5.id, studentId: studentIds[idx], obtainedMarks: m, isAbsent: false, isRetake: false, grade: gradeOf(m, 100), rank: rank + 1 },
    })
  }
  console.log("✓ Marks")

  // ── 12. SMS Templates ──────────────────────────────────────────────────────
  const templates = [
    {
      name: "exam_result",
      body: "Dear {guardian_name}, {student_name} scored {obtained}/{total} ({percentage}%) in {exam_title}. Grade: {grade}. Result: {result}. - St. Philipe Academic",
      variables: ["guardian_name", "student_name", "obtained", "total", "percentage", "exam_title", "grade", "result"],
    },
    {
      name: "due_reminder",
      body: "Dear {guardian_name}, {student_name} has an outstanding fee of BDT {due_amount} for {month_year}. Please pay by {due_date}. - St. Philipe Academic",
      variables: ["guardian_name", "student_name", "due_amount", "month_year", "due_date"],
    },
    {
      name: "admission_confirm",
      body: "Dear {guardian_name}, {student_name} has been successfully admitted to {class_name}. Student ID: {student_id}. Welcome to St. Philipe Academic!",
      variables: ["guardian_name", "student_name", "class_name", "student_id"],
    },
    {
      name: "exam_reminder",
      body: "Dear {guardian_name}, reminder: {student_name}'s {exam_title} is on {exam_date}. Total marks: {total_marks}. - St. Philipe Academic",
      variables: ["guardian_name", "student_name", "exam_title", "exam_date", "total_marks"],
    },
  ]
  for (const t of templates) {
    await prisma.smsTemplate.upsert({
      where: { name: t.name }, update: {},
      create: { name: t.name, body: t.body, variables: t.variables, isActive: true },
    })
  }
  console.log("✓ SMS templates")

  // ── 13. SMS Logs ───────────────────────────────────────────────────────────
  const existingLogs = await prisma.smsLog.count()
  if (existingLogs === 0) {
    await prisma.smsLog.createMany({
      data: [
        {
          recipient: guardianData[15].phone,
          message: "Dear Tayebur Rahman, Sazzad Hossain scored 85/100 (85%) in Monthly Test — February 2026. Grade: A+. Result: Passed. - St. Philipe Academic",
          studentId: studentIds[15], examId: exam1.id, status: "DELIVERED",
          sentAt: new Date("2026-02-22T10:00:00"), deliveredAt: new Date("2026-02-22T10:00:45"),
        },
        {
          recipient: guardianData[16].phone,
          message: "Dear Mizanur Rahman, Sumaiya Islam scored 72/100 (72%) in Monthly Test — February 2026. Grade: A. Result: Passed. - St. Philipe Academic",
          studentId: studentIds[16], examId: exam1.id, status: "DELIVERED",
          sentAt: new Date("2026-02-22T10:01:00"), deliveredAt: new Date("2026-02-22T10:01:52"),
        },
        {
          recipient: guardianData[17].phone,
          message: "Dear Enamul Haque, Rabiul Alam scored 68/100 (68%) in Monthly Test — February 2026. Grade: A-. Result: Passed. - St. Philipe Academic",
          studentId: studentIds[17], examId: exam1.id, status: "FAILED",
          failureReason: "Invalid phone number",
        },
        {
          recipient: guardianData[20].phone,
          message: "Dear Hamidur Rahman, Sharmin Nahar has an outstanding fee of BDT 2500 for May 2026. Please pay by 10-May-2026. - St. Philipe Academic",
          studentId: studentIds[20], status: "DELIVERED",
          sentAt: new Date("2026-05-05T09:00:00"), deliveredAt: new Date("2026-05-05T09:00:30"),
        },
        {
          recipient: guardianData[21].phone,
          message: "Dear Jabbar Sheikh, Imran Hossain has an outstanding fee of BDT 7500 (3 months). Please contact us. - St. Philipe Academic",
          studentId: studentIds[21], status: "QUEUED",
        },
        {
          recipient: guardianData[25].phone,
          message: "Dear Nazrul Islam, Abid Hassan has an outstanding fee of BDT 10000 (4 months). Please contact us urgently. - St. Philipe Academic",
          studentId: studentIds[25], status: "SENT",
          sentAt: new Date("2026-06-01T11:00:00"),
        },
      ],
    })
  }
  console.log("✓ SMS logs")

  // ── 14. System Settings ────────────────────────────────────────────────────
  const settings = [
    { key: "institute_name",    value: "St. Philipe Academic" },
    { key: "institute_address", value: "House 12, Road 5, Mirpur-2, Dhaka-1216" },
    { key: "institute_phone",   value: "01711-000000" },
    { key: "institute_email",   value: "info@stphilipe.com" },
    { key: "academic_year",     value: "2026" },
    { key: "currency",          value: "BDT" },
    { key: "receipt_prefix",    value: "SP" },
    { key: "sms_sender_id",     value: "STPHILIPE" },
    { key: "late_fee_per_day",  value: "50" },
    { key: "max_discount_pct",  value: "100" },
    { key: "working_days",      value: "Sat,Sun,Mon,Tue,Wed" },
  ]
  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key }, update: { value: s.value },
      create: { key: s.key, value: s.value },
    })
  }
  console.log("✓ System settings")

  // ── 15. Reset PostgreSQL sequences ────────────────────────────────────────
  // Inserting rows with explicit IDs (via upsert) does NOT advance the sequence.
  // Without this, the next INSERT would collide on ID 1.
  const tables = ["Exam","Class","Batch","Subject","FeeCategory","StudentFee","Payment","SmsTemplate","SmsLog","Mark","Role","Permission","AuditLog"]
  for (const t of tables) {
    await prisma.$executeRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('"${t}"', 'id'), COALESCE((SELECT MAX(id) FROM "${t}"), 0) + 1, false)`
    )
  }
  console.log("✓ Sequences reset")

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Seeding complete!

  Login credentials (all passwords: Admin@123)
  ─────────────────────────────────────────────
  SUPER_ADMIN  →  admin@stphilipe.com
  ADMIN        →  manager@stphilipe.com
  TEACHER      →  teacher@stphilipe.com
  ACCOUNTANT   →  accounts@stphilipe.com
  RECEPTIONIST →  front@stphilipe.com
  SMS_MANAGER  →  sms@stphilipe.com
  READ_ONLY    →  viewer@stphilipe.com
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
