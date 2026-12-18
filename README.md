# St. Philipe Academic — Management System

A full-stack, multi-tenant coaching centre management platform built for **St. Philipe Academic** (sidebar brand: *John sir's insights*), serving Class III–VIII students across Bangla Version and English Version batches.

---

## Overview

St. Philipe Academic Management System is a web-based portal handling student enrollment, academic structure, exams and results, monthly fee payment recording, SMS broadcasting, expense tracking, reports, and audit logging.

**Public site** (`/`) — marketing landing page (authenticated users are redirected to `/dashboard`) and `/features` overview.
**Staff portal** (`/login`) — role-gated dashboard for admins, teachers, accountants, and other staff.

---

## Features

| Module | Description |
|---|---|
| **Student Registry** | Enroll students with photo (Cloudinary), roll number, class/batch, and auto-generated student ID (`SP-YYYY-NNN`). Link Father/Mother guardians via `StudentGuardian`. Archive/restore or permanently delete students. |
| **Exams & Results** | Create exams (Weekly, Monthly, Model Test, Subject Test, Final), enter marks, compute competition ranks (`1, 1, 3, ...`) on publish/edit, export CSV/PDF result sheets, and send result SMS. |
| **Fees & Payments** | Simplified per-student monthly payment grid backed by `FeePayment` (`CASH`, `BKASH`, `NAGAD`, `BANK_TRANSFER`), billing-year selection, auto receipt numbers (`SP-YYYYMM-NNNN`), and downloadable A5 PDF invoices. |
| **SMS Engine** | Broadcast SMS alerts and exam reminders via MiMSMS using dynamic templates with `{variable}` substitution. Logs every message in `SmsLog` with resend support. |
| **Expenses** | Log and categorise centre expenditures with monthly filtering. |
| **Reports & Audits** | Filterable reports for students, exams (including letter-grade distribution `A+`–`F`), and SMS usage. Write API actions are logged to `AuditLog` (`GET /api/audit-logs`, `SUPER_ADMIN`). |
| **Role-Based Access** | 7 roles enforced in both `proxy.ts` (dashboard routes) and `lib/authz.ts` (API routes). |
| **Multi-Org Support** | `SUPER_ADMIN` can manage multiple organisations. Staff assigned via `UserOrganization` pick/switch their active org via the `active-org-id` cookie. |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion 12 |
| Database | PostgreSQL (Neon) via Prisma ORM 6 |
| Auth | NextAuth v5 (beta) — Credentials provider, JWT strategy |
| SMS | MiMSMS API (`https://mimsms.com/api/send`) |
| Image Storage | Cloudinary + `next-cloudinary` |
| PDF Generation | jsPDF + `jspdf-autotable` |
| Forms & Validation | React Hook Form + Zod |
| Charts | Recharts |
| Icons | Lucide React |
| Analytics & Cron | Vercel Analytics, Vercel Cron |
| Package Manager | pnpm |

---

## Project Structure

```
proxy.ts                           # Auth, multi-org, and role-based route gate (Next.js 16)
auth.ts                            # NextAuth v5 Credentials + JWT config
vercel.json                        # Daily cron (03:00 UTC) -> /api/cron/exam-reminders

app/
├── page.tsx                       # Public landing page (redirects signed-in users)
├── features/page.tsx              # Public features & guide page
├── unauthorized/page.tsx          # 403 access denied page
├── not-found.tsx                  # Branded 404 page
│
├── (auth)/
│   └── login/page.tsx             # Login page
│
├── (dashboard)/                   # Protected — session enforced at layout + proxy
│   └── dashboard/
│       ├── page.tsx               # Dashboard home (role-specific stats + charts)
│       ├── students/              # Student registry (list, new, [id], [id]/edit)
│       ├── classes/               # Classes & batches management
│       ├── subjects/              # Subjects per class (linked from Settings)
│       ├── guardians/             # Guardian directory
│       ├── exams/                 # Exam list, new, [id]/edit ([id] redirects to result/[id])
│       ├── result/                # Results list, [id] (marks/results), [id]/marks (edit published)
│       ├── fees/                  # Monthly payment grid + PDF invoice modal
│       ├── expenses/              # Expense tracking
│       ├── sms/                   # SMS logs + templates
│       ├── notices/               # Broadcast SMS to classes/batches
│       ├── reports/               # Student, exam, and SMS reports
│       ├── staff/                 # User management (SUPER_ADMIN)
│       ├── organizations/         # Org management (SUPER_ADMIN)
│       ├── select-org/            # Org switcher for multi-org staff
│       └── settings/              # System settings (SUPER_ADMIN)
│
└── api/
    ├── auth/[...nextauth]/        # NextAuth handler
    ├── students/                  # CRUD + [id]/toggle, [id]/enroll-sms
    ├── classes/                   # CRUD + [id]/batches
    ├── batches/[id]/              # Batch update/delete
    ├── subjects/                  # Subject list/create/delete
    ├── guardians/                 # Guardian list/create/get/update
    ├── exams/                     # CRUD + marks, publish, archive, sms, remind
    ├── fee-payments/              # Record simplified monthly payment
    ├── expenses/                  # Expense CRUD
    ├── sms/templates/             # SMS template CRUD
    ├── sms/logs/                  # SMS log list
    ├── sms/resend/[logId]/        # Retry SMS
    ├── broadcast-sms/             # Bulk SMS with template substitution
    ├── reports/exams|sms|students/# Report endpoints
    ├── users/                     # User CRUD + assign-to-org + reset-password
    ├── organizations/             # Org CRUD + [id]/enter + exit
    ├── me/organizations/          # Current user's accessible orgs
    ├── settings/                  # System settings get/put
    ├── audit-logs/                # Audit log viewer (SUPER_ADMIN)
    ├── cloudinary/sign/           # Cloudinary upload signature
    └── cron/exam-reminders/       # Daily cron: exam-tomorrow reminder SMS

components/
├── landing/LandingClient.tsx      # Public landing page component
├── layout/                        # DashboardChrome, Sidebar, Topbar, OrgContextBanner
├── dashboard/                     # DashboardCharts, StatCard
├── exams/                         # MarksEntry, ResultClient
├── students/                      # PhotoUpload, StudentForm
├── providers/                     # SessionProvider
└── ui/                            # Badge, Button, EmptyState, Input, Loader, Modal, MonthYearPicker, PageHeader

lib/
├── prisma.ts                      # Prisma singleton with Neon transient-error retry
├── org.ts                         # Active org resolver & membership verification
├── authz.ts                       # Shared API role & org guard + client IP helper
├── audit.ts                       # Audit log writer
├── grading.ts                     # Competition rank computation + percentage helper
├── mimsms.ts                      # MiMSMS API integration + template renderer
├── examReminder.ts                # Exam reminder SMS sender (admins + batch teacher)
├── receipt.ts                     # Receipt number generator (SP-YYYYMM-NNNN)
├── studentId.ts                   # Auto student ID generator (SP-YYYY-NNN)
├── months.ts                      # Month label constants
├── pdf.ts                         # Client image-to-data-URL helper for jsPDF
└── utils.ts                       # cn() Tailwind class merger
```

---

## Database Schema

### Enums

| Enum | Values |
|---|---|
| `RoleName` | `SUPER_ADMIN`, `ADMIN`, `TEACHER`, `ACCOUNTANT`, `RECEPTIONIST`, `SMS_MANAGER`, `READ_ONLY` |
| `GuardianRole` | `FATHER`, `MOTHER`, `OTHER` |
| `ExamType` | `WEEKLY`, `MONTHLY`, `MODEL_TEST`, `SUBJECT_TEST`, `FINAL` |
| `ExamStatus` | `DRAFT`, `PUBLISHED`, `ARCHIVED` |
| `FeeStatus` | `PENDING`, `PARTIAL`, `PAID`, `WAIVED`, `OVERDUE` *(legacy)* |
| `PaymentMethod` | `CASH`, `BKASH`, `NAGAD`, `BANK_TRANSFER`, `MOBILE_BANKING`, `CHEQUE` |
| `SmsStatus` | `QUEUED`, `SENT`, `DELIVERED`, `FAILED` |

### Models

| Model | Key Fields |
|---|---|
| `Organization` | `id`, `name`, `slug` (unique), `isActive` |
| `Role` | `id`, `name` (unique `RoleName`), `permissions[]` |
| `Permission` | `module`, `action`, `roleId` — unique(`module`, `action`, `roleId`) *(seeded; runtime guards use `RoleName[]` in `lib/authz.ts`)* |
| `User` | `id`, `name`, `email` (unique), `password` (bcrypt), `phone`, `roleId`, `orgId`, `isActive`, `lastLoginAt` |
| `UserOrganization` | `userId` + `orgId` (composite PK) — multi-org membership |
| `Class` | `id`, `name`, `order`, `orgId` — unique(`name`, `orgId`) |
| `Batch` | `id`, `name`, `classId`, `orgId`, `teacherId`, `room`, `days[]`, `timeStart`, `timeEnd`, `capacity`, `isActive` |
| `Subject` | `id`, `name`, `classId`, `orgId` — unique(`name`, `classId`) |
| `Guardian` | `id`, `name`, `phone`, `whatsapp`, `email`, `relation`, `profession`, `altPhone`, `address`, `orgId` — unique(`phone`, `orgId`) |
| `StudentGuardian` | `id`, `studentId`, `guardianId`, `role` — unique(`studentId`, `role`) |
| `Student` | `id`, `studentId` (`SP-YYYY-NNN`), `name`, `phone`, `photoUrl`, `religion`, `classId`, `batchId`, `roll`, `admissionDate`, `isActive`, `notes`, `enrollmentSmsAt` |
| `Exam` | `id`, `title`, `type`, `classId`, `batchId`, `examDate`, `totalMarks`, `status`, `reminderSmsAt`, `createdById` |
| `Mark` | `examId` + `studentId` (unique), `obtainedMarks`, `isAbsent`, `isRetake`, `rank`, `remarks` |
| `FeePayment` | `id`, `studentId`, `orgId`, `amount`, `method`, `months[]`, `year`, `paidAt`, `receiptNumber` (unique `SP-YYYYMM-NNNN`), `collectedById` |
| `FeeCategory`, `StudentFee`, `Payment` | Legacy fee models kept read-only for historical earnings and receipt numbering; no longer written to. |
| `SmsTemplate` | `id`, `name`, `body`, `variables[]`, `isActive`, `orgId` — unique(`name`, `orgId`) |
| `SmsLog` | `id`, `recipient`, `message`, `studentId`, `examId`, `status`, `mimsmsMessageId`, `sentAt`, `deliveredAt`, `failureReason` |
| `Expense` | `id`, `title`, `amount`, `category`, `month`, `year`, `date`, `notes`, `orgId`, `createdById` |
| `AuditLog` | `id`, `userId`, `orgId`, `action`, `entityType`, `entityId`, `detail`, `ip` |
| `SystemSetting` | `orgId` + `key` (composite PK), `value` |

---

## Roles & Permissions

Enforced on dashboard routes in `proxy.ts` and on API routes in `lib/authz.ts`.

| Role | Access |
|---|---|
| `SUPER_ADMIN` | Full access across all organisations, staff, settings, and audit logs |
| `ADMIN` | All operational modules within their org (students, guardians, classes/subjects, exams/results, fees, expenses, SMS, notices, reports); excludes staff, settings, and organizations |
| `TEACHER` | View classes/batches/subjects; view/create/edit/delete/publish exams and enter marks (cannot send SMS or archive exams) |
| `ACCOUNTANT` | Fees & payments, expenses, reports (plus read-only student/class lookup) |
| `RECEPTIONIST` | Students (read/create/edit/archive-restore, no permanent delete), guardians, and student photo uploads |
| `SMS_MANAGER` | SMS logs/resend, SMS templates, broadcast notices, and SMS trigger endpoints |
| `READ_ONLY` | View-only access to students, classes, exams, results, and reports |

---

## Authentication

- **Provider:** NextAuth v5 with Credentials provider
- **Strategy:** JWT (stateless sessions)
- **Password:** `bcryptjs` hashing (12 rounds)
- **JWT claims:** `id`, `name`, `email`, `role`, `orgId`, `isMultiOrg`
- **Active user gate:** Only `isActive = true` users can sign in
- **Multi-org:** `SUPER_ADMIN` and multi-org staff (`UserOrganization`) switch context via an `httpOnly` `active-org-id` cookie (`secure` in production), verified on enter and in `getOrgId()`

---

## SMS Integration

SMS is delivered via the **MiMSMS API** (`https://mimsms.com/api/send`). Templates support `{variable}` placeholders, for example:

```
Dear {guardian_name}, {student_name} scored {obtained}/{total} ({percentage}%) in {exam_title}. - St. Philipe Academic
```

Available variables depend on the template (`exam_result`, `admission_confirm`, `exam_teacher_reminder`, or broadcast notices). Every dispatched SMS is recorded in `SmsLog`.

---

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm
- PostgreSQL database

### Installation

```bash
git clone https://github.com/Artreeus/St-Philipe-dashboard.git
cd St-Philipe-dashboard
pnpm install
# Configure .env / .env.local (see below)
pnpm db:push
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# NextAuth
AUTH_SECRET=your_random_secret_here
NEXTAUTH_URL=http://localhost:3000

# Cloudinary (student photo uploads)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# MiMSMS (SMS gateway)
MIMSMS_API_KEY=your_mimsms_api_key
MIMSMS_API_SECRET=your_mimsms_api_secret

# Cron secret (Bearer token for /api/cron/exam-reminders)
CRON_SECRET=your_cron_secret
```

---

## Scripts

```bash
pnpm dev           # Start development server (next dev)
pnpm build         # prisma generate && next build
pnpm start         # Start production server
pnpm lint          # Run ESLint
pnpm db:push       # Push Prisma schema to database
pnpm db:seed       # Seed initial data
pnpm db:studio     # Open Prisma Studio
pnpm db:generate   # Regenerate Prisma client
```

---

## Brand

| Token | Value |
|---|---|
| Navy | `#1A2E6B` |
| Gold | `#C8922A` |
| Cyan | `#3DB8E8` |
| Background | `#EEF2FA` |
| Border | `#E2EAF4` |
| Card | `#F7F9FD` |

---

## Developer

Built by [Mahamudul Hasan](https://hasan0481.netlify.app/)

---

## License

Private — all rights reserved. © 2026 St. Philipe Academic.
