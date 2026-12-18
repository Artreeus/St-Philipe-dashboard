# St. Philipe Academic — Feature List

Current features implemented in the coaching centre management system.

---

## 1. Authentication, Multi-Org & Access Control

| Feature | Detail |
|---|---|
| Credential-based login | Email + password via NextAuth v5 (beta) |
| JWT sessions | Stateless JWT carrying `id`, `role`, `orgId`, and `isMultiOrg` |
| 7 user roles | `SUPER_ADMIN`, `ADMIN`, `TEACHER`, `ACCOUNTANT`, `RECEPTIONIST`, `SMS_MANAGER`, `READ_ONLY` |
| Route-level RBAC | `proxy.ts` gates dashboard routes and write subroutes per role |
| API-level RBAC | `lib/authz.ts` enforces role + verified org context on API route handlers |
| Per-role sidebar | Navigation items shown/hidden based on logged-in role |
| Multi-org switching | `SUPER_ADMIN` and multi-org staff (`UserOrganization`) enter/exit orgs via verified `httpOnly` `active-org-id` cookie |
| Session-aware landing page | Authenticated users are redirected from `/` to `/dashboard` |

---

## 2. Dashboard & Analytics

| Feature | Detail |
|---|---|
| Role-specific stat cards | `SUPER_ADMIN`/`ADMIN`: active/total students, SMS sent this month, expenses, salary expenses, exam sheets, total earning; tailored subsets for `TEACHER`, `ACCOUNTANT`, and `RECEPTIONIST` |
| Monthly admissions chart | Last 6 months of new admissions (Recharts) |
| Students by class & batch | Breakdown of enrolled students by class and batch |
| Role-gated charts | Charts visible to `SUPER_ADMIN` and `ADMIN` only |

---

## 3. Student Management

| Feature | Detail |
|---|---|
| Student list | Paginated table (20/page) with search by name, ID, or phone |
| Filter by class, batch & status | URL-synced filters including active/archived student tabs |
| Add & edit student | Name, phone, photo, religion, class, batch, roll, admission date, notes, and Father/Mother guardian records |
| Student ID auto-generation | Format `SP-YYYY-NNN` allocated from max existing sequence per org/year (with conflict retry) |
| Photo upload | Cloudinary signed upload via `CldUploadWidget` |
| Archive / restore | Soft-toggle `isActive` via `PATCH /api/students/[id]/toggle` |
| Permanent delete | Deletes student and nulls `SmsLog.studentId` references (`SUPER_ADMIN`/`ADMIN` only) |
| Student detail page | Full profile with guardian links |

---

## 4. Guardian Management

| Feature | Detail |
|---|---|
| Guardian directory | Searchable list linked to students via `StudentGuardian` (`FATHER`, `MOTHER`, `OTHER`) |
| Auto-upserted with students | Upserted by `(phone, orgId)` when creating or editing a student |
| Guardian details | Name, phone, WhatsApp, email, relation, profession, alternate phone, address |

---

## 5. Class & Academic Structure

| Feature | Detail |
|---|---|
| Class management | Create, edit, and delete empty classes with display order |
| Batch management | Multiple batches per class (room, days, start/end time, capacity, active status) |
| Teacher assignment | Assign a teacher user to each batch |
| Subject management | Create and delete subjects per class (`/dashboard/subjects`, linked from Settings) |

---

## 6. Examinations & Results

| Feature | Detail |
|---|---|
| Create exam | Title, type, class, optional batch, exam date, total marks; auto-creates blank mark rows for active students |
| 5 exam types | `WEEKLY`, `MONTHLY`, `MODEL_TEST`, `SUBJECT_TEST`, `FINAL` |
| 3 exam statuses | `DRAFT`, `PUBLISHED`, `ARCHIVED` |
| Edit & delete exam | Edit metadata while `DRAFT`; delete supported via API |
| Mark entry | Table-based entry per student with absent, retake, and remarks fields (also editable while `PUBLISHED` at `/dashboard/result/[id]/marks`) |
| Publish & rank | Computes standard competition ranks (`1, 1, 3, ...`) for scored students and sets status to `PUBLISHED`; re-ranks when published marks are updated |
| Archive exam | Marks a `PUBLISHED` exam read-only (`SUPER_ADMIN`/`ADMIN` only) |
| Result sheet & export | Formatted view with CSV and PDF export (including exam type and date header) |
| Exam reminder SMS | Daily cron (`/api/cron/exam-reminders`) and manual trigger (`/api/exams/[id]/remind`) notify org admins, unscoped `SUPER_ADMIN`s, and the batch teacher |

---

## 7. Fees & Payments

| Feature | Detail |
|---|---|
| Monthly payment matrix | Per-student 12-month status grid (`paid` / `due` / `upcoming`) filterable by class, batch, and year |
| Record payment | Ad-hoc `FeePayment` entry with student search, date, billing year, amount, selected months, and method (`CASH`, `BKASH`, `NAGAD`, `BANK_TRANSFER`) |
| Receipt numbering | Auto-generated `SP-YYYYMM-NNNN` across `Payment` and `FeePayment` (with conflict retry) |
| Invoice & text receipt | Copyable summary text and downloadable landscape A5 PDF invoice |
| Legacy data retention | Historical `FeeCategory`, `StudentFee`, and `Payment` rows remain read-only and are included in monthly earnings totals |

---

## 8. Expenses

| Feature | Detail |
|---|---|
| Expense tracking | Create, edit, and delete expenses with title, amount, category, month, year, date, and notes |
| Filtering & dashboard tie-in | Filter by month/year; categories containing "Salary" feed the dashboard Salary Statement card |

---

## 9. SMS & Notices

| Feature | Detail |
|---|---|
| SMS provider | MiMSMS integration (`MIMSMS_API_KEY` + `MIMSMS_API_SECRET`) |
| SMS log viewer | Paginated history filterable by status and exam, with one-click resend |
| SMS templates | Create, edit, and delete templates with `{variable}` placeholders (seeded defaults: `exam_result`, `due_reminder`, `admission_confirm`, `exam_reminder`, `exam_teacher_reminder`) |
| Exam result SMS | Send result SMS to guardians of a `PUBLISHED` exam |
| Enrollment SMS | API endpoint (`POST /api/students/[id]/enroll-sms`) for admission confirmation |
| Broadcast notices | Send custom messages to all active students, a class, or a batch (`/dashboard/notices`) |

---

## 10. Reports

| Feature | Detail |
|---|---|
| Student report | Filter by class, batch, status, and admission date range |
| Exam report | Published/archived exam stats: pass rate (≥33%), average marks, and letter-grade distribution (`A+`–`F`) |
| SMS report | Status counts (`QUEUED`, `SENT`, `DELIVERED`, `FAILED`) over a date range |

---

## 11. Staff, Organizations & Settings *(SUPER_ADMIN)*

| Feature | Detail |
|---|---|
| Staff management | Create, edit, activate/deactivate, reset password, and assign/remove existing users across orgs |
| Organizations | Create, edit, delete (when empty), and enter/exit organisations |
| System settings | Configure `institute_name`, `institute_address`, `institute_phone`, `institute_email`, `sms_sender_name`, and `receipt_footer` |

---

## 12. Audit & Security

| Feature | Detail |
|---|---|
| Audit log | Write API endpoints record user, org, action, entity, detail, and client IP via `lib/audit.ts` (queried at `GET /api/audit-logs`, `SUPER_ADMIN` only) |
| Server-side Cloudinary signing | `CLOUDINARY_API_SECRET` stays on the server; signing restricted to `SUPER_ADMIN`, `ADMIN`, and `RECEPTIONIST` |
| Password hashing | `bcryptjs` with 12 salt rounds |
