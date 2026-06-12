# St. Philipe Academic — Feature List

Complete list of features built into the coaching centre management system.

---

## 1. Authentication & Access Control

| Feature | Detail |
|---------|--------|
| Credential-based login | Email + password via NextAuth v5 |
| JWT sessions | Stateless sessions, no DB round-trip per request |
| 7 user roles | SUPER_ADMIN, ADMIN, TEACHER, ACCOUNTANT, RECEPTIONIST, SMS_MANAGER, READ_ONLY |
| Route-level RBAC | `proxy.ts` blocks routes per role before the page loads |
| Per-role sidebar | Navigation items shown/hidden based on logged-in role |
| Session-aware landing page | Authenticated users are redirected to `/dashboard` automatically |

---

## 2. Dashboard & Analytics

| Feature | Detail |
|---------|--------|
| Summary stat cards | Total students, active students, this-month collections, pending dues |
| Monthly admissions bar chart | Last 6 months of new admissions (recharts) |
| Fee collection pie chart | Collected vs. outstanding this month |
| Students by class bar chart | Headcount per class |
| Role-gated charts | Charts visible to SUPER_ADMIN and ADMIN only |

---

## 3. Student Management

| Feature | Detail |
|---------|--------|
| Student list | Paginated table (25/page) with search by name/ID/phone |
| Filter by class & batch | Dropdown filters update URL params, no full reload |
| Filter by status | Active / Inactive toggle |
| Add student | Form with name, phone, class, batch, roll, guardian, admission date, notes |
| Student ID auto-generation | Format `SP-YYYY-NNNN` based on year + sequence |
| Photo upload | Cloudinary signed upload via `CldUploadWidget` |
| Edit student | Update all fields except student ID |
| Toggle active/inactive | Soft-deactivate without deleting records |
| Student detail page | Full profile: guardian info, fee summary, exam history |

---

## 4. Guardian Management

| Feature | Detail |
|---------|--------|
| Guardian list | Paginated with search by name or phone |
| Auto-created with students | Guardian record created inline when adding a student |
| Student link-outs | Each guardian card lists all linked students with class |
| Guardian detail | Name, phone, alternate phone, relation, address |

---

## 5. Class & Academic Structure

| Feature | Detail |
|---------|--------|
| Class management | Create classes with display order |
| Batch management | Multiple batches per class (Morning/Evening), days, time, room, capacity |
| Teacher assignment | Assign a teacher user to each batch |
| Subject management | Add subjects per class; displayed on class detail page |
| Classes list page | Shows all batches and subjects per class in expandable cards |

---

## 6. Examination System

| Feature | Detail |
|---------|--------|
| Create exam | Title, type, class, batch (optional), date, total marks, pass marks |
| 5 exam types | WEEKLY, MONTHLY, MODEL_TEST, SUBJECT_TEST, FINAL |
| 3 exam statuses | DRAFT → PUBLISHED → ARCHIVED (one-way transitions) |
| Edit exam | Allowed only while DRAFT |
| Delete exam | Allowed only while DRAFT |
| Publish exam | Calculates grades and ranks; locks editing |
| Archive exam | Marks exam as read-only historical record |
| Exam filters | Filter by class, batch, type, and status |
| Mark entry | Table-based mark entry per student with absent/retake toggles |
| Grade calculation | Auto-assigned: A+ (≥80%), A (≥70%), A− (≥60%), B (≥50%), C (≥40%), D (≥33%), F (<33%) |
| Rank calculation | Sorted by marks on publish, assigned 1-N |
| Result sheet | Formatted result view with grade, rank, pass/fail per student |

---

## 7. Fee Management

| Feature | Detail |
|---------|--------|
| Fee categories | Create categories: name, amount, recurring/one-time, description |
| Assign fees to student | Assign monthly recurring or one-time fees per student |
| Bulk fee assignment | Assign a fee month-range to an entire class or batch |
| Fee statuses | PENDING, PARTIAL, PAID, OVERDUE, WAIVED |
| Student fee ledger | Per-student view of all fees across months with status |
| Discount support | Apply % or fixed discount to individual fee records |
| Waiver with reason | Mark a fee as waived with a reason note |

---

## 8. Payment Collection

| Feature | Detail |
|---------|--------|
| Record payment | Amount, method, collected-by, date |
| 4 payment methods | CASH, BANK_TRANSFER, MOBILE_BANKING, CHEQUE |
| Receipt number | Auto-generated format `SP-YYYYMM-NNNN` |
| Payment history | Full log with receipt number, method, collector, date |
| Receipt detail page | Printable single-payment receipt view |
| Print receipt | Browser print button on receipt detail page |

---

## 9. Dues & Overdue Tracking

| Feature | Detail |
|---------|--------|
| Dues list | All students with PENDING or OVERDUE fees |
| Filter by class, batch, month, year | Narrow down who owes what |
| Total due per student | Sum of all unpaid fees shown in one column |
| Select & bulk SMS | Checkbox-select multiple students, send due-reminder SMS in one click |
| Individual SMS | Send reminder to a single student's guardian |
| Sent indicator | Row shows "✓ Sent" after SMS dispatched in this session |

---

## 10. SMS System

| Feature | Detail |
|---------|--------|
| SMS provider | MiMSMS integration (API key + secret via env vars) |
| SMS log viewer | Full history: recipient, message, status, date, linked student/exam |
| Status types | QUEUED, SENT, DELIVERED, FAILED |
| Filter by status | Dropdown filter on log page |
| Resend | One-click resend for FAILED or QUEUED messages |
| SMS templates | Create/edit named templates with `{variable}` placeholders |
| 4 built-in templates | exam_result, due_reminder, admission_confirm, exam_reminder |
| Exam result SMS | Send result SMS to all guardians from exam result page |
| Due reminder SMS | Triggered from Dues page individually or in bulk |
| Broadcast SMS | Send a custom message to a class, batch, or all students (Notices page) |

---

## 11. Staff Management *(SUPER_ADMIN only)*

| Feature | Detail |
|---------|--------|
| Staff list | All users with role, status, last login |
| Create staff | Name, email, password, role assignment |
| Edit staff | Update name, email, role |
| Toggle active | Deactivate a user without deleting |
| Reset password | Admin can set a new password for any user |

---

## 12. Reports

| Feature | Detail |
|---------|--------|
| Student report | Counts by class, active vs. inactive breakdown |
| Fee report | Total assigned, total collected, total outstanding this month/year |
| Exam report | Exams by status, average pass rate, top/bottom performers |
| SMS report | Sent count, delivery rate, failure count |
| Export-ready layout | Clean tabular format suitable for screenshot/print |

---

## 13. Settings *(SUPER_ADMIN only)*

| Feature | Detail |
|---------|--------|
| Institute name & address | Shown on receipts and SMS footer |
| Institute phone & email | Contact info stored in system |
| Academic year | Used as default for fee and exam filtering |
| Receipt prefix | Prefix in receipt number (default: `SP`) |
| SMS sender ID | Alphanumeric sender ID for outgoing SMS |
| Late fee per day | BDT amount added per overdue day |
| Max discount % | Cap on discount that can be applied to a fee |
| Working days | Comma-separated list for calendar display |

---

## 14. Notices (Broadcast SMS)

| Feature | Detail |
|---------|--------|
| Custom message | Free-text compose box |
| Target audience | All students, or filter by class + batch |
| Preview recipient count | Shows how many guardians will receive before sending |
| Send confirmation | Requires explicit confirm before dispatch |

---

## 15. Audit & Security

| Feature | Detail |
|---------|--------|
| Audit log | Every write action recorded: user, action, entity, timestamp, IP |
| Audit log viewer | Paginated log accessible to SUPER_ADMIN |
| Server-side Cloudinary signing | `CLOUDINARY_API_SECRET` never exposed to client |
| Password hashing | bcryptjs with 12 salt rounds |
| Env-var secrets | All credentials in `.env.local`, excluded from git |

---

## Summary Count

| Category | Feature Count |
|----------|--------------|
| Auth & Access | 6 |
| Dashboard | 5 |
| Students | 9 |
| Guardians | 4 |
| Classes & Structure | 5 |
| Examinations | 12 |
| Fees | 7 |
| Payments | 6 |
| Dues & Overdue | 6 |
| SMS System | 11 |
| Staff Management | 5 |
| Reports | 4 |
| Settings | 8 |
| Notices | 4 |
| Audit & Security | 5 |
| **Total** | **97** |
