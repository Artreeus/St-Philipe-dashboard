# St. Philipe Academic — How to Use

Step-by-step guide for using every section of the system.

---

## Table of Contents

1. [Getting Started](#1-getting-started)
2. [Dashboard Overview](#2-dashboard-overview)
3. [Managing Classes & Batches](#3-managing-classes--batches)
4. [Adding Students](#4-adding-students)
5. [Managing Guardians](#5-managing-guardians)
6. [Running Exams](#6-running-exams)
7. [Fee Management](#7-fee-management)
8. [Recording Payments](#8-recording-payments)
9. [Tracking Dues](#9-tracking-dues)
10. [Sending SMS](#10-sending-sms)
11. [Managing Staff](#11-managing-staff)
12. [Viewing Reports](#12-viewing-reports)
13. [System Settings](#13-system-settings)
14. [User Roles Reference](#14-user-roles-reference)

---

## 1. Getting Started

### First-time setup

1. Make sure the database is running (PostgreSQL on port 5432).
2. Run `pnpm db:seed` to populate roles, users, classes, and sample data.
3. Start the dev server: `pnpm dev`.
4. Open [http://localhost:3000](http://localhost:3000).

### Logging in

- Go to the landing page and click **Login to Dashboard**.
- Use any of the seeded credentials — all passwords are `Admin@123`:

| Role | Email |
|------|-------|
| Super Admin | admin@stphilipe.com |
| Admin | manager@stphilipe.com |
| Teacher | teacher@stphilipe.com |
| Accountant | accounts@stphilipe.com |
| Receptionist | front@stphilipe.com |
| SMS Manager | sms@stphilipe.com |
| Read Only | viewer@stphilipe.com |

- After login you land on `/dashboard`.
- The sidebar only shows pages your role can access.

---

## 2. Dashboard Overview

The dashboard home (`/dashboard`) shows:

- **4 stat cards** — Total Students, Active Students, This Month's Collection, Total Dues.
- **3 charts** (SUPER_ADMIN and ADMIN only):
  - Monthly admissions bar chart (last 6 months).
  - Fee collection pie chart (collected vs. outstanding this month).
  - Students by class bar chart.

No action is required here — it refreshes automatically on page load.

---

## 3. Managing Classes & Batches

> Accessible to: SUPER_ADMIN, ADMIN, TEACHER, READ_ONLY

### View classes

Go to **Classes** in the sidebar. Each class card shows its batches (time, room, teacher) and subjects.

### Add a class

1. Click **New Class**.
2. Enter the class name and display order (used for sorting, e.g. 1 = Class 8, 5 = HSC 2nd Year).
3. Save.

### Add a batch to a class

1. Open any class card.
2. Click **Add Batch**.
3. Fill in: batch name, teaching days, start/end time, room, capacity, and assign a teacher.
4. Save.

### Add subjects

1. Go to **Subjects** in the sidebar.
2. Select a class from the dropdown.
3. Click **Add Subject**, enter the name, save.

---

## 4. Adding Students

> Accessible to: SUPER_ADMIN, ADMIN, RECEPTIONIST

### Add a new student

1. Go to **Students** → click **New Student**.
2. Fill in:
   - **Name** (required)
   - **Phone** (optional — student's own phone)
   - **Class** (required) — batch list loads after selecting a class
   - **Batch** (optional)
   - **Roll number** (optional)
   - **Admission date** (defaults to today)
   - **Notes** (optional)
3. **Guardian section** — fill in guardian name, phone, relation (Father/Mother/etc.), address.
4. **Photo** — click the upload area to pick a photo from your device. It uploads to Cloudinary automatically.
5. Click **Save Student**.

The student ID is auto-generated in the format `SP-YYYY-NNNN`.

### Search & filter students

- Use the search box (name, student ID, or phone).
- Use the **Class** and **Batch** dropdowns to narrow down.
- Use the **Status** filter to see only Active or Inactive students.

### Edit a student

Open any student row → click the pencil icon → make changes → Save.

### Deactivate a student

On the student detail page, click **Deactivate**. The student's records are kept but they won't appear in active lists.

---

## 5. Managing Guardians

> Accessible to: SUPER_ADMIN, ADMIN, RECEPTIONIST

Guardians are **created automatically** when you add a student.

### View all guardians

Go to **Guardians** in the sidebar. You can search by name or phone number.

### View a guardian's students

Each row in the guardian list shows all linked students as clickable chips. Click any student name to go to their profile.

---

## 6. Running Exams

> Create/publish: SUPER_ADMIN, ADMIN, TEACHER — View: + READ_ONLY

### Exam lifecycle: DRAFT → PUBLISHED → ARCHIVED

```
Create (DRAFT)
    ↓  enter marks, edit details
Publish (PUBLISHED)  ← grades & ranks calculated, locked
    ↓  send result SMS, view results
Archive (ARCHIVED)   ← permanent read-only
```

### Create an exam

1. Go to **Exams** → **New Exam**.
2. Fill in: title, type (Weekly/Monthly/Model Test/Subject Test/Final), class, batch (optional), date, total marks, pass marks.
3. Save — exam is created as **DRAFT**.

### Enter marks

1. Open a DRAFT exam → click the exam title or eye icon.
2. A table shows all students in that class/batch.
3. For each student, enter the marks obtained.
4. Tick **Absent** if the student was not present (marks field disabled).
5. Tick **Retake** if applicable.
6. Click **Save Marks** (saves all rows at once).

### Publish an exam

1. From the exam list or detail page, click the **Publish** button (green checkmark).
2. Confirm the dialog.
3. Grades (A+/A/A−/B/C/D/F) and ranks are automatically calculated.
4. The exam is now locked — no further edits to marks or exam details.

### View results

- Open a PUBLISHED or ARCHIVED exam → click **Results** (clipboard icon).
- Shows a ranked table with marks, grade, and pass/fail.

### Send result SMS

- From the result page, click **Send Result SMS**.
- SMS is dispatched to all guardians of students in that exam.

### Archive an exam

Click the archive icon on a PUBLISHED exam to move it to permanent read-only status.

---

## 7. Fee Management

> Accessible to: SUPER_ADMIN, ACCOUNTANT

### Create fee categories

1. Go to **Fees** in the sidebar.
2. Click **New Category**.
3. Enter: name, amount (BDT), recurring (monthly) or one-time, description.
4. Save.

### Assign fees to a student

1. Go to **Fees** → search and open a student's ledger (or navigate from the student's profile).
2. Click **Assign Fee**.
3. Select the fee category, month (for recurring), year, due date, and optional discount.
4. Save.

### Bulk assign fees

1. On the Fees list page, click **Bulk Assign**.
2. Select fee category, class, batch (optional), month range (e.g. Jan–Jun 2026).
3. The system creates one `StudentFee` record per student per month.

### Waive a fee

On the student ledger, find the fee row → click **Waive** → enter a reason → confirm.

---

## 8. Recording Payments

> Accessible to: SUPER_ADMIN, ACCOUNTANT

### Record a payment

**Method 1 — from the student ledger:**
1. Go to **Fees** → open a student.
2. Find an unpaid fee → click **Record Payment**.
3. Enter: amount, payment method, date.
4. Save — a receipt number is auto-generated (`SP-YYYYMM-NNNN`).

**Method 2 — from the Payments page:**
1. Go to **Payments** → **New Payment**.
2. Search for the student, select the fee, fill in the details.
3. Save.

### View payment history

Go to **Payments** in the sidebar to see all collected payments with receipt numbers, methods, and collectors.

### Print a receipt

1. Click any payment row to open its detail page.
2. Click **Print Receipt** — opens the browser print dialog with a clean receipt layout.

---

## 9. Tracking Dues

> Accessible to: SUPER_ADMIN, ADMIN, ACCOUNTANT

### View outstanding fees

Go to **Dues** in the sidebar. The list shows every student with at least one PENDING or OVERDUE fee.

### Filters

Use the dropdowns at the top to narrow by:
- **Class** and **Batch**
- **Month** (e.g. show only May 2026 dues)
- **Year**

### Send due reminder SMS

**Single student:**
Click the send icon (paper plane) on any row. SMS is sent to the student's guardian.

**Bulk:**
1. Tick the checkboxes next to multiple students (or tick the header checkbox to select all).
2. Click **Send Due SMS** in the bulk action bar.
3. SMS is dispatched to all selected guardians in one request.

A "✓ Sent" indicator appears on rows after SMS is sent in the current session.

---

## 10. Sending SMS

> SMS logs: SUPER_ADMIN, ADMIN, SMS_MANAGER — Broadcast: + Notices page

### View SMS logs

Go to **SMS** in the sidebar. Shows all sent messages with status.

- **DELIVERED** — confirmed received by carrier.
- **SENT** — dispatched but delivery not yet confirmed.
- **QUEUED** — pending dispatch (MiMSMS not configured or delayed).
- **FAILED** — delivery failed.

Filter by status using the dropdown. Click the resend icon on any FAILED or QUEUED message to retry.

### Manage SMS templates

Go to **SMS → Templates**.

- View all templates with their `{variable}` placeholders.
- Click **New Template** to create a custom template.
- Built-in templates: `exam_result`, `due_reminder`, `admission_confirm`, `exam_reminder`.

### Broadcast a notice

1. Go to **Notices** in the sidebar.
2. Type your custom message in the text area.
3. Select **Target**:
   - All students
   - A specific class
   - A specific batch within a class
4. The **Recipient count** updates as you change filters.
5. Click **Send** → confirm → SMS dispatched to all matched guardians.

---

## 11. Managing Staff

> Accessible to: SUPER_ADMIN only

### View staff

Go to **Staff** in the sidebar. Lists all users with their role and active status.

### Add a staff member

1. Click **New Staff**.
2. Enter: full name, email address, role, temporary password.
3. Save. The user can log in immediately with those credentials.

### Edit a staff member

Click the pencil icon → update name, email, or role → Save.

### Deactivate a staff member

Click the toggle on any user row. They can no longer log in but their audit history is preserved.

### Reset a password

Click the key icon next to any user → enter a new password → Save. Inform the user of their new password out-of-band.

---

## 12. Viewing Reports

> Accessible to: SUPER_ADMIN, ADMIN, ACCOUNTANT, READ_ONLY

Go to **Reports** in the sidebar. The page has four sections:

| Section | What it shows |
|---------|---------------|
| **Students** | Total enrolled, active count, breakdown by class |
| **Fees** | Total assigned fees, total collected this month/year, outstanding amount |
| **Exams** | Exams by status, average pass rate, number of students examined |
| **SMS** | Total messages sent, delivery rate, failure count |

All numbers are live — refreshed on each page load.

---

## 13. System Settings

> Accessible to: SUPER_ADMIN only

Go to **Settings** in the sidebar.

Edit any of the following fields and click **Save Settings**:

| Setting | Purpose |
|---------|---------|
| Institute Name | Appears on receipts and SMS footer |
| Address | Shown on printed receipts |
| Phone & Email | Contact info in the system |
| Academic Year | Default year for fee and exam dropdowns |
| Receipt Prefix | Prefix in `SP-YYYYMM-NNNN` (e.g. change "SP" to "SPA") |
| SMS Sender ID | Alphanumeric name shown as the SMS sender |
| Late Fee Per Day | BDT penalty per day past the due date |
| Max Discount % | Maximum discount an accountant can apply to a fee |
| Working Days | Comma-separated days shown in batch schedules |

---

## 14. User Roles Reference

| Role | What they can do |
|------|-----------------|
| **SUPER_ADMIN** | Everything — all pages, staff management, settings, audit logs |
| **ADMIN** | Students, guardians, classes, exams, marks, SMS, reports (no fees/payments/staff/settings) |
| **TEACHER** | View students & classes; create/edit exams and enter marks |
| **ACCOUNTANT** | View students; manage fees, payments, dues; send due SMS; view reports |
| **RECEPTIONIST** | Add and edit students and guardians; view classes |
| **SMS_MANAGER** | View students; view and send SMS; broadcast notices |
| **READ_ONLY** | View-only access to students, classes, exams, and reports |

---

## Quick Reference: Common Tasks

| Task | Path | Minimum role |
|------|------|-------------|
| Add a student | `/dashboard/students/new` | RECEPTIONIST |
| Enter exam marks | `/dashboard/exams/[id]` | TEACHER |
| Record a payment | `/dashboard/payments/new` | ACCOUNTANT |
| Send due reminders | `/dashboard/dues` | ACCOUNTANT |
| View results | `/dashboard/exams/[id]/result` | READ_ONLY |
| Broadcast notice | `/dashboard/notices` | SMS_MANAGER |
| Add staff | `/dashboard/staff` | SUPER_ADMIN |
| Change settings | `/dashboard/settings` | SUPER_ADMIN |
