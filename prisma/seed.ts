import {
  PrismaClient,
  RoleName,
} from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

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

  // ── 3. Default Organization ────────────────────────────────────────────────
  const defaultOrg = await prisma.organization.upsert({
    where: { slug: "st-philipe" },
    update: {},
    create: { name: "St. Philipe Academic", slug: "st-philipe", isActive: true },
  })
  console.log("✓ Organization")

  // ── 4. Users ───────────────────────────────────────────────────────────────
  const pw = await bcrypt.hash("Admin@123", 12)
  const userData = [
    { name: "Super Admin",   email: "admin@stphilipe.com",    role: "SUPER_ADMIN"  as RoleName, orgId: null },
    { name: "Md. Karim",     email: "manager@stphilipe.com",  role: "ADMIN"        as RoleName, orgId: defaultOrg.id },
    { name: "Rina Akter",    email: "teacher@stphilipe.com",  role: "TEACHER"      as RoleName, orgId: defaultOrg.id, phone: "01700000000" },
    { name: "Farhan Ahmed",  email: "accounts@stphilipe.com", role: "ACCOUNTANT"   as RoleName, orgId: defaultOrg.id },
    { name: "Sadia Islam",   email: "front@stphilipe.com",    role: "RECEPTIONIST" as RoleName, orgId: defaultOrg.id },
    { name: "Jahir Hossain", email: "sms@stphilipe.com",      role: "SMS_MANAGER"  as RoleName, orgId: defaultOrg.id },
    { name: "Nusrat Jahan",  email: "viewer@stphilipe.com",   role: "READ_ONLY"    as RoleName, orgId: defaultOrg.id },
  ]
  for (const u of userData) {
    const role = await prisma.role.findUniqueOrThrow({ where: { name: u.role } })
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { name: u.name, email: u.email, password: pw, roleId: role.id, isActive: true, orgId: u.orgId, phone: (u as any).phone ?? null },
    })
  }
  console.log("✓ Users")

  const adminUser   = await prisma.user.findUniqueOrThrow({ where: { email: "admin@stphilipe.com" } })
  const teacherUser = await prisma.user.findUniqueOrThrow({ where: { email: "teacher@stphilipe.com" } })

  // ── 5. Classes & Subjects ──────────────────────────────────────────────────
  const classData = [
    { name: "Class 3", order: 1, subjects: ["Bengali", "English", "Mathematics", "General Science", "Social Studies", "Religion"] },
    { name: "Class 4", order: 2, subjects: ["Bengali", "English", "Mathematics", "General Science", "Social Studies", "Religion"] },
    { name: "Class 5", order: 3, subjects: ["Bengali", "English", "Mathematics", "General Science", "Social Studies", "Religion"] },
    { name: "Class 6", order: 4, subjects: ["Bengali", "English", "Mathematics", "Science", "Social Studies", "Religion", "ICT"] },
    { name: "Class 7", order: 5, subjects: ["Bengali", "English", "Mathematics", "Science", "Social Studies", "Religion", "ICT"] },
    { name: "Class 8", order: 6, subjects: ["Bengali", "English", "Mathematics", "Science", "Social Studies", "Religion", "ICT", "Higher Math"] },
  ]
  const classMap: Record<string, number> = {}
  for (const c of classData) {
    const cls = await prisma.class.upsert({
      where: { name_orgId: { name: c.name, orgId: defaultOrg.id } },
      update: { order: c.order },
      create: { name: c.name, order: c.order, orgId: defaultOrg.id },
    })
    classMap[c.name] = cls.id
    for (const subj of c.subjects) {
      await prisma.subject.upsert({
        where: { name_classId: { name: subj, classId: cls.id } },
        update: {},
        create: { name: subj, classId: cls.id, orgId: defaultOrg.id },
      })
    }
  }
  console.log("✓ Classes & subjects")

  // ── 6. Batches ─────────────────────────────────────────────────────────────
  const batchMap: Record<string, number> = {}
  for (const c of classData) {
    const classId = classMap[c.name]
    for (const [vname, days, start, end, room] of [
      ["Bangla Version", ["Sat", "Mon", "Wed"], "08:00", "10:00", "Room 101"],
      ["English Version", ["Sun", "Tue", "Thu"], "10:00", "12:00", "Room 102"],
    ] as [string, string[], string, string, string][]) {
      const batch = await prisma.batch.upsert({
        where: { name_classId: { name: vname, classId } },
        update: {},
        create: { name: vname, classId, orgId: defaultOrg.id, teacherId: teacherUser.id, room, days, timeStart: start, timeEnd: end, capacity: 30, isActive: true },
      })
      batchMap[`${c.name}:${vname}`] = batch.id
    }
  }
  console.log("✓ Batches (Bangla Version & English Version)")

  // ── 7. Fee Categories ──────────────────────────────────────────────────────
  const feeCatData = [
    { name: "Monthly Tuition", amount: 2500, isRecurring: true,  desc: "Monthly coaching fee" },
    { name: "Admission Fee",   amount: 5000, isRecurring: false, desc: "One-time admission charge" },
    { name: "Exam Fee",        amount:  500, isRecurring: true,  desc: "Per-exam assessment fee" },
    { name: "Library Fee",     amount:  200, isRecurring: true,  desc: "Monthly library access" },
  ]
  for (const fc of feeCatData) {
    await prisma.feeCategory.upsert({
      where: { name_orgId: { name: fc.name, orgId: defaultOrg.id } },
      update: {},
      create: { name: fc.name, amount: fc.amount, isRecurring: fc.isRecurring, description: fc.desc, isActive: true, orgId: defaultOrg.id },
    })
  }
  console.log("✓ Fee categories")

  // ── 8. Exams ──────────────────────────────────────────────────────────────
  const cls8Id       = classMap["Class 8"]
  const cls6Id       = classMap["Class 6"]
  const cls5Id       = classMap["Class 5"]
  const cls8BanglaId = batchMap["Class 8:Bangla Version"]
  const cls6English  = batchMap["Class 6:English Version"]

  async function findOrCreateExam(title: string, data: Parameters<typeof prisma.exam.create>[0]["data"]) {
    return (await prisma.exam.findFirst({ where: { title, orgId: defaultOrg.id } })) ?? (await prisma.exam.create({ data }))
  }

  await findOrCreateExam("Monthly Test — February 2026", {
    title: "Monthly Test — February 2026", type: "MONTHLY", classId: cls8Id,
    examDate: new Date("2026-02-20"), totalMarks: 100, status: "ARCHIVED",
    createdById: adminUser.id, orgId: defaultOrg.id,
  })
  await findOrCreateExam("Monthly Test — April 2026", {
    title: "Monthly Test — April 2026", type: "MONTHLY", classId: cls8Id, batchId: cls8BanglaId,
    examDate: new Date("2026-04-25"), totalMarks: 100, status: "PUBLISHED",
    createdById: teacherUser.id, orgId: defaultOrg.id,
  })
  await findOrCreateExam("Weekly Test — June Week 1", {
    title: "Weekly Test — June Week 1", type: "WEEKLY", classId: cls6Id, batchId: cls6English,
    examDate: new Date("2026-06-15"), totalMarks: 50, status: "DRAFT",
    createdById: teacherUser.id, orgId: defaultOrg.id,
  })
  await findOrCreateExam("Monthly Test — May 2026", {
    title: "Monthly Test — May 2026", type: "MONTHLY", classId: cls6Id,
    examDate: new Date("2026-05-28"), totalMarks: 100, status: "PUBLISHED",
    createdById: adminUser.id, orgId: defaultOrg.id,
  })
  await findOrCreateExam("Model Test — January 2026", {
    title: "Model Test — January 2026", type: "MODEL_TEST", classId: cls5Id,
    examDate: new Date("2026-01-25"), totalMarks: 100, status: "ARCHIVED",
    createdById: teacherUser.id, orgId: defaultOrg.id,
  })
  console.log("✓ Exams")

  // ── 9. SMS Templates ──────────────────────────────────────────────────────
  const templates = [
    {
      name: "exam_result",
      body: "Dear {guardian_name}, {student_name} scored {obtained}/{total} ({percentage}%) in {exam_title}. - St. Philipe Academic",
      variables: ["guardian_name", "student_name", "obtained", "total", "percentage", "exam_title"],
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
    {
      name: "exam_teacher_reminder",
      body: "Reminder: {exam_title} ({exam_type}) for {class_name}{batch_name} is on {exam_date}. Total marks: {total_marks}. - St. Philipe Academic",
      variables: ["teacher_name", "exam_title", "exam_type", "class_name", "batch_name", "exam_date", "total_marks"],
    },
  ]
  for (const t of templates) {
    await prisma.smsTemplate.upsert({
      where: { name_orgId: { name: t.name, orgId: defaultOrg.id } },
      update: {},
      create: { name: t.name, body: t.body, variables: t.variables, isActive: true, orgId: defaultOrg.id },
    })
  }
  console.log("✓ SMS templates")

  // ── 10. System Settings ────────────────────────────────────────────────────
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
      where: { orgId_key: { orgId: defaultOrg.id, key: s.key } },
      update: { value: s.value },
      create: { orgId: defaultOrg.id, key: s.key, value: s.value },
    })
  }
  console.log("✓ System settings")

  // ── 11. Reset PostgreSQL sequences ────────────────────────────────────────
  const tables = ["Exam", "Class", "Batch", "Subject", "FeeCategory", "SmsTemplate", "SmsLog", "Mark", "Role", "Permission", "AuditLog"]
  for (const t of tables) {
    await prisma.$executeRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('"${t}"', 'id'), COALESCE((SELECT MAX(id) FROM "${t}"), 0) + 1, false)`
    )
  }
  console.log("✓ Sequences reset")

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Seeding complete!

  Default org slug: st-philipe

  Login credentials (all passwords: Admin@123)
  ─────────────────────────────────────────────
  SUPER_ADMIN  →  admin@stphilipe.com   (no org — manages orgs)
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
