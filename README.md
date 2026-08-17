ewq# St. Philipe Academic — Management System

A full-stack, multi-tenant coaching centre management platform built for **St. Philipe Academic**, serving Class III–VIII students across Bangla Medium and English Medium curricula.

---

## Overview

St. Philipe Academic Management System is a web-based portal that handles the complete operational workflow of a coaching centre — from student enrollment and exam management to fee collection, SMS broadcasting, expense tracking, and audit logging.

**Public site** (`/`) — marketing landing page with course info, results, enrollment inquiry form, and grade calculator.  
**Staff portal** (`/login`) — role-gated dashboard for admins, teachers, accountants, and other staff.

---

## Features

| Module | Description |
|---|---|
| **Student Registry** | Enroll students with photo, roll number, class/batch, and auto-generated student ID (SP-YEAR-###). Link guardians with mobile numbers for SMS. |
| **Exams & Results** | Create exams (Weekly, Monthly, Model Test, Final), enter marks, auto-calculate grades and class ranks, publish results |
| **Smart Ledger & Fees** | Define recurring or one-time fee categories, record cash/mobile banking payments, track dues, generate PDF receipts with auto receipt numbers (SP-YYYYMM-####) |
| **SMS Engine** | Broadcast SMS alerts to guardians via MiMSMS API using dynamic templates with `{variable}` injection. Logs every message with delivery status. |
| **Expenses** | Log and categorise centre expenditures (rent, salaries, utilities) with monthly breakdown charts |
| **Reports & Audits** | Export CSV reports for fees, SMS usage, student data, and exam analytics. View full audit log of all user actions. |
| **Role-Based Access** | 7 granular roles — each with module-level permission control |
| **Multi-Org Support** | SUPER_ADMIN can manage multiple organisations. Staff can be assigned to multiple orgs and switch context via cookie. |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion 12 |
| Database | PostgreSQL via Prisma ORM 6 |
| Auth | NextAuth v5 — Credentials provider, JWT strategy |
| SMS | MiMSMS API (custom integration) |
| Image Storage | Cloudinary + next-cloudinary |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Icons | Lucide React |
| Analytics | Vercel Analytics |
| Package Manager | pnpm |

---

## Project Structure

```
app/
├── page.tsx                       # Public landing page
├── not-found.tsx                  # Branded 404 page
├── features/page.tsx              # Public features & guide page
├── unauthorized/page.tsx          # 403 access denied page
│
├── (auth)/
│   └── login/page.tsx             # Login page
│
├── (dashboard)/                   # Protected — auth enforced at layout
│   └── dashboard/
│       ├── page.tsx               # Dashboard home (stats + charts)
│       ├── students/              # Student registry (list, new, [id], [id]/edit)
│       ├── classes/               # Classes & batches management
│       ├── guardians/             # Guardian profiles
│       ├── exams/                 # Exam list, new, [id], [id]/edit, [id]/result
│       ├── result/                # Results centre, [id], [id]/marks
│       ├── fees/                  # Fee management, [studentId]
│       ├── payments/              # Payment records, new, [id]
│       ├── fee-status/            # Fee status overview
│       ├── dues/                  # Overdue fee report + SMS
│       ├── expenses/              # Expense tracking
│       ├── sms/                   # SMS logs + templates
│       ├── notices/               # Broadcast SMS to classes/batches
│       ├── reports/               # Analytics & CSV exports
│       ├── staff/                 # User management (SUPER_ADMIN)
│       ├── organizations/         # Org management (SUPER_ADMIN)
│       ├── select-org/            # Org switcher for multi-org staff
│       └── settings/              # System settings (SUPER_ADMIN)
│
└── api/
    ├── auth/[...nextauth]/        # NextAuth handler
    ├── students/                  # CRUD + toggle, enroll SMS, fees
    ├── classes/                   # CRUD + nested batches
    ├── batches/[id]/              # Batch CRUD
    ├── subjects/                  # Subject CRUD
    ├── guardians/                 # Guardian CRUD
    ├── exams/                     # CRUD + marks, publish, archive, SMS, remind
    ├── fee-categories/            # Fee category CRUD
    ├── student-fees/              # Student fee records + bulk assign
    ├── payments/                  # Payment recording
    ├── sms/templates/             # SMS template CRUD
    ├── sms/logs/                  # SMS log list
    ├── sms/resend/[logId]/        # Retry failed SMS
    ├── broadcast-sms/             # Bulk SMS with template substitution
    ├── due-sms/                   # Send SMS for overdue fees
    ├── due-report/                # Overdue fee report
    ├── expenses/                  # Expense CRUD
    ├── reports/exams|fees|sms|students/  # Analytics endpoints
    ├── users/                     # User CRUD + org assignment + password reset
    ├── organizations/             # Org CRUD + enter/exit context
    ├── me/organizations/          # Current user's orgs
    ├── settings/                  # System settings get/put
    ├── audit-logs/                # Audit log viewer
    ├── cloudinary/sign/           # Cloudinary upload signature
    └── cron/exam-reminders/       # Daily cron: send exam reminder SMS

components/
├── landing/LandingClient.tsx      # Public landing page component
├── dashboard/
│   ├── DashboardChrome.tsx        # Layout wrapper (sidebar + topbar)
│   ├── Sidebar.tsx                # Role-gated nav, dark navy theme
│   ├── Topbar.tsx                 # Header with user info
│   ├── OrgContextBanner.tsx       # Active org display + exit (multi-org)
│   └── DashboardCharts.tsx        # Recharts visualisations
└── ui/
    ├── Badge, Button, Input       # Core design system
    ├── EmptyState, PageHeader     # Layout helpers
    ├── Modal, Loader              # Overlays
    └── MonthYearPicker            # Fee period selector

lib/
├── prisma.ts          # Prisma singleton client
├── org.ts             # Active org ID resolver (session + cookie)
├── audit.ts           # Audit log writer
├── grading.ts         # Rank computation + percentage helper
├── mimsms.ts          # MiMSMS API integration + template renderer
├── examReminder.ts    # Exam reminder SMS sender
├── receipt.ts         # Receipt number generator + fee status calculator
├── studentId.ts       # Auto student ID generator (SP-YEAR-###)
└── utils.ts           # cn() Tailwind class merger
```

---

## Database Schema

### Enums

| Enum | Values |
|---|---|
| `RoleName` | SUPER_ADMIN, ADMIN, TEACHER, ACCOUNTANT, RECEPTIONIST, SMS_MANAGER, READ_ONLY |
| `ExamType` | WEEKLY, MONTHLY, MODEL_TEST, SUBJECT_TEST, FINAL |
| `ExamStatus` | DRAFT, PUBLISHED, ARCHIVED |
| `FeeStatus` | PENDING, PARTIAL, PAID, WAIVED, OVERDUE |
| `PaymentMethod` | CASH, BANK_TRANSFER, MOBILE_BANKING, CHEQUE |
| `SmsStatus` | QUEUED, SENT, DELIVERED, FAILED |

### Models

| Model | Key Fields |
|---|---|
| `Organization` | id, name, slug (unique), isActive |
| `Role` | id, name (unique RoleName), permissions[] |
| `Permission` | module, action, roleId — unique(module, action, roleId) |
| `User` | id, name, email (unique), password (bcrypt), roleId, orgId, isActive, lastLoginAt |
| `UserOrganization` | userId + orgId (composite PK) — multi-org membership |
| `Class` | id, name, order, orgId — unique(name, orgId) |
| `Batch` | id, name, classId, orgId, teacherId, days[], timeStart, timeEnd, capacity, isActive |
| `Subject` | id, name, classId, orgId — unique(name, classId) |
| `Guardian` | id, name, phone, relation, altPhone, address, orgId — unique(phone, orgId) |
| `Student` | id, studentId (SP-YEAR-###), name, phone, photoUrl, classId, batchId, guardianId, roll, admissionDate, isActive |
| `Exam` | id, title, type, classId, batchId, examDate, totalMarks, status, createdById |
| `Mark` | examId + studentId (unique), obtainedMarks, isAbsent, rank, remarks |
| `FeeCategory` | id, name, amount, isRecurring, isActive, orgId — unique(name, orgId) |
| `StudentFee` | studentId + categoryId + month + year (unique), amount, dueDate, status, discount |
| `Payment` | id, studentFeeId, amount, method, receiptNumber (unique: SP-YYYYMM-####), paidAt, collectedById |
| `SmsTemplate` | id, name, body, variables[], isActive, orgId — unique(name, orgId) |
| `SmsLog` | id, recipient, message, studentId, examId, status, sentAt, deliveredAt, failureReason |
| `Expense` | id, title, amount, category, month, year, date, orgId, createdById |
| `AuditLog` | id, userId, orgId, action, entityType, entityId, detail, ip |
| `SystemSetting` | orgId + key (composite PK), value |

---

## Roles & Permissions

| Role | Access |
|---|---|
| `SUPER_ADMIN` | Full access across all organisations and settings |
| `ADMIN` | Full access to all modules within their organisation |
| `TEACHER` | Students, exams, results — read-only fees |
| `ACCOUNTANT` | Fees, payments, expenses, reports |
| `SMS_MANAGER` | SMS templates, broadcast notices, SMS logs |
| `RECEPTIONIST` | Student registry — read-only access |
| `READ_ONLY` | View-only access across all modules |

---

## Authentication

- **Provider**: NextAuth v5 with Credentials provider
- **Strategy**: JWT (stateless sessions)
- **Password**: bcryptjs hashing
- **Login flow**: Validate → Query user → Compare password → Update `lastLoginAt` → Issue JWT
- **JWT claims**: `id`, `name`, `email`, `role`, `orgId`, `isMultiOrg`
- **Active user gate**: Only `isActive = true` users can sign in
- **Multi-org**: SUPER_ADMIN and multi-org staff switch context via `active-org-id` cookie

---

## SMS Integration

SMS is delivered via **MiMSMS API**. Templates support `{variable}` placeholders:

```
Dear Guardian, {student_name} scored {obtained_marks}/{total_marks} 
in {exam_title} ({exam_type}). Grade: {grade}. — St. Philipe Academic
```

Available variables vary by template type (exam result, due reminder, enrollment, exam reminder).  
Every dispatched SMS is recorded in `SmsLog` with delivery status tracking.

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- PostgreSQL database

### Installation

```bash
# Clone the repository
git clone https://github.com/Artreeus/St-Philipe-dashboard.git
cd St-Philipe-dashboard

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env
# Edit .env with your values (see below)

# Push schema to database
pnpm db:push

# Seed initial data
pnpm db:seed

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_random_secret_here

# Cloudinary (student photo uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name

# MiMSMS (SMS gateway)
MIMSMS_API_KEY=your_mimsms_api_key
MIMSMS_SENDER_ID=your_sender_id

# Cron secret (for /api/cron/exam-reminders)
CRON_SECRET=your_cron_secret
```

---

## Scripts

```bash
pnpm dev           # Start development server (next dev)
pnpm build         # prisma generate + next build
pnpm start         # Start production server
pnpm lint          # Run ESLint
pnpm db:push       # Push Prisma schema to database
pnpm db:seed       # Seed initial data
pnpm db:studio     # Open Prisma Studio (DB GUI)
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
