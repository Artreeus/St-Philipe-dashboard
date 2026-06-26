# St. Philipe Academic — Management System

A full-stack coaching centre management platform built for **St. Philipe Academic**, serving Class III–VIII students across Bangla Medium and English Medium curricula.

---

## Overview

St. Philipe Academic Management System is a web-based portal that handles the complete operational workflow of a coaching centre — from student enrollment and exam management to fee collection, SMS broadcasting, and expense tracking.

**Public site** (`/`) — marketing landing page with course info, results, and enrollment inquiry form.  
**Staff portal** (`/login`) — authenticated dashboard for admins, teachers, and accountants.

---

## Features

| Module | Description |
|---|---|
| **Student Registry** | Enroll and manage student profiles with class, batch, roll number, and guardian contact details |
| **Exams & Results** | Create exams, enter marks, auto-calculate grades and class ranks, publish results |
| **Smart Ledger & Fees** | Define fee categories, record payments, track dues, generate PDF receipts |
| **SMS Engine** | Broadcast SMS alerts to guardians via dynamic templates with variable injection |
| **Expenses** | Log and categorise centre expenditures (rent, salaries, utilities) with visual breakdowns |
| **Reports & Audits** | Export CSV reports for fees, SMS usage, and student data; view audit logs |
| **Role-Based Access** | Granular permissions per role — Admin, Teacher, Accountant, SMS Manager, and more |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion 12 |
| Database | PostgreSQL via Prisma ORM 6 |
| Auth | NextAuth v5 (credentials provider) |
| Image Storage | Cloudinary |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Icons | Lucide React |
| Package Manager | pnpm |

---

## Project Structure

```
app/
├── (auth)/login/          # Login page
├── (dashboard)/           # Protected staff portal (layout enforces auth)
│   └── dashboard/
│       ├── students/      # Student registry
│       ├── exams/         # Exam management
│       ├── result/        # Results list
│       ├── fees/          # Fee collection & ledger
│       ├── sms/           # SMS logs
│       ├── notices/       # Broadcast notices
│       ├── expenses/      # Expense tracking
│       └── reports/       # Reports & audits
├── features/              # Public features & guide page
├── api/                   # API routes (exams, students, fees, SMS, etc.)
├── not-found.tsx          # Branded 404 page
├── unauthorized/          # 403 access denied page
└── page.tsx               # Public landing page

components/
├── landing/               # Landing page components
├── ui/                    # Shared UI components (Badge, PageHeader, etc.)
└── dashboard/             # Dashboard-specific components

lib/
├── prisma.ts              # Prisma client singleton
├── org.ts                 # Organisation context helper
└── ...

prisma/
└── schema.prisma          # Database schema
```

---

## Roles & Permissions

| Role | Access |
|---|---|
| `SUPER_ADMIN` | Full access to all modules and settings |
| `ADMIN` | Full access except system configuration |
| `TEACHER` | Students, exams, results, read-only fees |
| `ACCOUNTANT` | Fees, expenses, reports |
| `SMS_MANAGER` | SMS templates, notices, SMS logs |
| `RECEPTIONIST` | Students, read-only access |
| `READ_ONLY` | View-only access across modules |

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
# Fill in DATABASE_URL, NEXTAUTH_SECRET, CLOUDINARY_* etc.

# Push schema to database
pnpm prisma db push

# Run database seed (if available)
pnpm prisma db seed

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

```env
DATABASE_URL=postgresql://...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret_here
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

---

## Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Production build
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm prisma studio  # Open Prisma Studio (DB GUI)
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

---

## Developer

Built by [Mahamudul Hasan](https://hasan0481.netlify.app/)

---

## License

Private — all rights reserved. © 2026 St. Philipe Academic.
