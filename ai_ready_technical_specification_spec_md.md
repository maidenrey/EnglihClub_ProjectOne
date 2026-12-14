# PROJECT SPECIFICATION: ENGLISH CLUB TREASURY & EXPENSE TRACKER

> **SYSTEM PROMPT / DIRECTIVE FOR LLM CLI:**
> You are building a production-ready, single-repo Full-Stack **Next.js (App Router + Node.js Runtime)** web application for managing cash inflows, member dues, and expenses for the **English Club** organization.
> Strictly adhere to all schemas, security rules, business logic, and UI tokens defined below. Do NOT separate frontend and backend into different repositories. Optimize for **Vercel** deployment.

---

## 1. TECH STACK & ARCHITECTURE CONSTRAINTS

- **Framework:** Next.js 15+ (App Router, TypeScript strict mode, Node.js Runtime for API Route Handlers)
- **Styling & UI:** Tailwind CSS, Lucide Icons, Recharts (Cashflow charts), Plus Jakarta Sans & Inter fonts. Follow `DESIGN.md` tokens (`#F6F0E1` base cream, `#14213D` deep navy primary, fluted glass aesthetic on auth/gate pages).
- **Database & ORM:** MySQL 8.4+ (or PostgreSQL if configured via `DATABASE_URL`) using **Prisma ORM** (`prisma/schema.prisma`).
- **Validation:** **Zod** for all API payloads, query params, and form inputs.
- **Authentication & Security:**
  - Password Hashing: `@node-rs/argon2` (Argon2id).
  - Session Management: Stateless/Stateful JWT signed via `jose` stored in `HttpOnly`, `Secure`, `SameSite=Lax` cookies. Never use `localStorage` for auth tokens.
  - 2FA (Mandatory for Treasurer): `otplib` (RFC 6238 TOTP) + `qrcode`.
  - Anti-SQL Injection: 100% parameterized queries via Prisma ORM + strict Zod input sanitization.
- **File Storage (Expense Evidence):** `@vercel/blob` (or S3-compatible storage). Never write uploaded files to local disk (`public/uploads`).
- **Reporting / Export:** `@react-pdf/renderer` (Server-side or client-side PDF generation without heavy headless Chromium) + `xlsx` for Excel/CSV exports.

---

## 2. USER ROLES & ACCESS CONTROL MATRIX (RBAC)

There are **3 access levels** in the system:

1. **PUBLIC / MEMBER (`MEMBER_SESSION` cookie via `id_anggota`):**
   - Enters via `/` ("Enter your Member ID" gate).
   - Validated against `members.id_anggota` (no password/OTP required).
   - Can access `/rekap` (Landing page: current cash balance, cashflow chart, list of paid members, list of unpaid/overdue members, summary of expenses without sensitive personal data).
2. **BPU (`role: "BPU"` - Badan Pengurus Umum / Oversight Admin):**
   - Logs in via `/login` (Email + Password).
   - **Read-Only** access to `/admin` dashboard, members, incomes, expenses (including viewing uploaded `evidence`), and audit logs.
   - **Write** access ONLY to `/admin/proposals` (can submit expense proposals or data correction proposals to the Treasurer).
   - Can generate and download **PDF / XLSX / CSV** reports.
3. **TREASURER / BENDAHARA (`role: "TREASURER"` - Full Super Admin):**
   - Logs in via `/login` (Email + Password -> Mandatory **TOTP 6-digit verification**).
   - **Full CRUD** on Members, Dues Periods, Incomes, Expenses (+ mandatory `evidence` upload), Categories, and Admin Users (can create/deactivate other `TREASURER` or `BPU` accounts).
   - **No Monthly Lockout:** Can edit or void transactions from any date/period at any time.
   - **Manual Book Closing:** Triggers book closing via a manual button ("Tutup Buku Sekarang"). If any transaction within a closed period is subsequently edited/voided, the system automatically flags that closing record as `is_revised = true` and updates `last_edited_at`.
   - **Immutable Audit Logs:** No role (not even `TREASURER`) can edit or delete records in `audit_logs`.

---

## 3. DATABASE SCHEMA (`prisma/schema.prisma`)

Implement this exact Prisma schema. All monetary values MUST be stored as `BigInt` (in whole Indonesian Rupiah, no decimals).

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql" // Switchable to "postgresql" if using Neon/Supabase
  url      = env("DATABASE_URL")
}

enum Role {
  TREASURER
  BPU
}

enum MemberStatus {
  ACTIVE
  INACTIVE
}

enum CategoryType {
  INCOME
  EXPENSE
}

enum IncomeType {
  OPENING
  INCOME
}

enum PaymentMethod {
  CASH
  TRANSFER
}

enum ProposalType {
  EXPENSE
  CORRECTION
}

enum ProposalStatus {
  PENDING
  APPROVED
  REJECTED
}

model User {
  id            String    @id @default(cuid())
  name          String
  email         String    @unique
  passwordHash  String    @map("password_hash")
  role          Role
  totpSecret    String?   @map("totp_secret")
  totpEnabled   Boolean   @default(false) @map("totp_enabled")
  isActive      Boolean   @default(true) @map("is_active")
  lastLoginAt   DateTime? @map("last_login_at")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  incomesCreated   Income[]        @relation("IncomeCreator")
  incomesVoided    Income[]        @relation("IncomeVoider")
  expensesCreated  Expense[]       @relation("ExpenseCreator")
  expensesVoided   Expense[]       @relation("ExpenseVoider")
  proposalsCreated Proposal[]      @relation("ProposalCreator")
  proposalsReviewed Proposal[]     @relation("ProposalReviewer")
  closings         PeriodClosing[]
  auditLogs        AuditLog[]

  @@map("users")
}

model Member {
  id         String       @id @default(cuid())
  idAnggota  String       @unique @map("id_anggota") // Gate entry code, e.g., "EC-2026-001"
  name       String
  batch      String       // Angkatan
  phone      String?      // Never exposed to public API
  joinedAt   DateTime     @default(now()) @map("joined_at")
  status     MemberStatus @default(ACTIVE)
  createdAt  DateTime     @default(now()) @map("created_at")
  updatedAt  DateTime     @updatedAt @map("updated_at")

  dues       Due[]

  @@map("members")
}

model DuesPeriod {
  id        String   @id @default(cuid())
  name      String   // e.g., "Iuran Desember 2026"
  month     String   @unique // Format: "YYYY-MM"
  amount    BigInt   // Default dues amount in IDR
  dueDate   DateTime @map("due_date")
  createdAt DateTime @default(now()) @map("created_at")

  dues      Due[]

  @@map("dues_periods")
}

model Due {
  id           String        @id @default(cuid())
  memberId     String        @map("member_id")
  periodId     String        @map("period_id")
  amountDue    BigInt        @map("amount_due")
  isExempt     Boolean       @default(false) @map("is_exempt")
  exemptReason String?       @map("exempt_reason")
  createdAt    DateTime      @default(now()) @map("created_at")
  updatedAt    DateTime      @updatedAt @map("updated_at")

  member       Member        @relation(fields: [memberId], references: [id])
  period       DuesPeriod    @relation(fields: [periodId], references: [id])
  payments     DuesPayment[]

  @@unique([memberId, periodId])
  @@index([periodId])
  @@map("dues")
}

model Category {
  id        String       @id @default(cuid())
  name      String
  type      CategoryType
  isActive  Boolean      @default(true) @map("is_active")

  incomes   Income[]
  expenses  Expense[]

  @@map("categories")
}

model Income {
  id          String        @id @default(cuid())
  type        IncomeType    @default(INCOME)
  trxDate     DateTime      @map("trx_date")
  amount      BigInt
  categoryId  String        @map("category_id")
  method      PaymentMethod @default(CASH)
  description String        @db.Text
  createdBy   String        @map("created_by")
  voidedAt    DateTime?     @map("voided_at")
  voidedBy    String?       @map("voided_by")
  voidReason  String?       @map("void_reason")
  createdAt   DateTime      @default(now()) @map("created_at")
  updatedAt   DateTime      @updatedAt @map("updated_at")

  category    Category      @relation(fields: [categoryId], references: [id])
  creator     User          @relation("IncomeCreator", fields: [createdBy], references: [id])
  voider      User?         @relation("IncomeVoider", fields: [voidedBy], references: [id])
  allocations DuesPayment[]

  @@index([trxDate])
  @@map("incomes")
}

model Expense {
  id           String    @id @default(cuid())
  trxDate      DateTime  @map("trx_date")
  amount       BigInt
  categoryId   String    @map("category_id")
  description  String    @db.Text
  evidenceUrl  String    @map("evidence_url")  // Mandatory receipt/nota URL
  evidenceMime String    @map("evidence_mime")
  evidenceSize Int       @map("evidence_size")
  createdBy    String    @map("created_by")
  voidedAt     DateTime? @map("voided_at")
  voidedBy     String?   @map("voided_by")
  voidReason   String?   @map("void_reason")
  createdAt    DateTime  @default(now()) @map("created_at")
  updatedAt    DateTime  @updatedAt @map("updated_at")

  category     Category  @relation(fields: [categoryId], references: [id])
  creator      User      @relation("ExpenseCreator", fields: [createdBy], references: [id])
  voider       User?     @relation("ExpenseVoider", fields: [voidedBy], references: [id])

  @@index([trxDate])
  @@map("expenses")
}

model DuesPayment {
  id        String @id @default(cuid())
  dueId     String @map("due_id")
  incomeId  String @map("income_id")
  amount    BigInt

  due       Due    @relation(fields: [dueId], references: [id])
  income    Income @relation(fields: [incomeId], references: [id])

  @@map("dues_payments")
}

model Proposal {
  id          String         @id @default(cuid())
  proposedBy  String         @map("proposed_by")
  type        ProposalType
  title       String
  description String         @db.Text
  amount      BigInt?
  status      ProposalStatus @default(PENDING)
  reviewedBy  String?        @map("reviewed_by")
  reviewNote  String?        @map("review_note")
  createdAt   DateTime       @default(now()) @map("created_at")
  updatedAt   DateTime       @updatedAt @map("updated_at")

  proposer    User           @relation("ProposalCreator", fields: [proposedBy], references: [id])
  reviewer    User?          @relation("ProposalReviewer", fields: [reviewedBy], references: [id])

  @@map("proposals")
}

model PeriodClosing {
  id            String    @id @default(cuid())
  title         String    // e.g., "Tutup Buku Q4 2026"
  periodStart   DateTime  @map("period_start")
  periodEnd     DateTime  @map("period_end")
  systemBalance BigInt    @map("system_balance")
  actualBalance BigInt    @map("actual_balance")
  difference    BigInt
  isRevised     Boolean   @default(false) @map("is_revised")
  lastEditedAt  DateTime? @map("last_edited_at")
  closedBy      String    @map("closed_by")
  closedAt      DateTime  @default(now()) @map("closed_at")

  closer        User      @relation(fields: [closedBy], references: [id])

  @@map("period_closings")
}

model AuditLog {
  id         String   @id @default(cuid())
  userId     String   @map("user_id")
  action     String   // CREATE, UPDATE, VOID, CLOSE_BOOK, APPROVE_PROPOSAL
  entity     String   // Income, Expense, Member, Due, PeriodClosing
  entityId   String   @map("entity_id")
  beforeJson Json?    @map("before_json")
  afterJson  Json?    @map("after_json")
  createdAt  DateTime @default(now()) @map("created_at")

  user       User     @relation(fields: [userId], references: [id])

  @@index([entity, entityId])
  @@map("audit_logs")
}
```

---

## 4. CORE BUSINESS RULES (MUST BE ENFORCED IN SERVER LOGIC)

1. **Real-Time Cash Balance Formula (`BR-01`):**
   $$\text{Current Balance} = \sum(\text{Incomes where } \text{voidedAt} = \text{null}) - \sum(\text{Expenses where } \text{voidedAt} = \text{null})$$
   - Every creation, update, or void of an `Income` or `Expense` immediately reflects in the current cash balance.
2. **Mandatory Expense Evidence (`BR-02`):**
   - `POST /api/v1/admin/expenses` MUST reject requests that do not include a valid uploaded `evidence` file (JPG, PNG, or PDF, max 5MB).
   - File upload occurs via Vercel Blob / S3 presigned or server upload, storing `evidenceUrl`, `evidenceMime`, and `evidenceSize` in the `expenses` table.
3. **Dues Status Calculation (`BR-03`):**
   - Never store dues status as a mutable string. Compute dynamically per `Due`:
     - If `isExempt === true` $\rightarrow$ `DIBEBASKAN`
     - Let `paid = sum(DuesPayment.amount where income.voidedAt === null)`
     - If `paid === 0` $\rightarrow$ `BELUM_BAYAR`
     - If `paid < amountDue` $\rightarrow$ `SEBAGIAN`
     - If `paid >= amountDue` $\rightarrow$ `LUNAS`
4. **No Period Lockout + Auto-Revision Flagging (`BR-04`):**
   - `TREASURER` can edit or void any `Income` or `Expense` regardless of `trxDate`.
   - Whenever an `Income` or `Expense` is created, edited, or voided, run a check within the same `prisma.$transaction`:
     - Find all `PeriodClosing` records where `trxDate >= periodStart` AND `trxDate <= periodEnd`.
     - If found, update those `PeriodClosing` records: set `isRevised = true` and `lastEditedAt = new Date()`.
5. **Soft-Delete via Void (`BR-05`):**
   - Financial records (`Income`, `Expense`) are NEVER hard-deleted (`DELETE`). Voiding requires a non-empty `voidReason` and sets `voidedAt` and `voidedBy`.
6. **Atomic Audit Logging (`BR-06`):**
   - Every state-mutating operation in `/api/v1/admin/*` MUST write a record to `audit_logs` inside the same `prisma.$transaction`, capturing `beforeJson` and `afterJson` (converting `BigInt` to `String` before JSON serialization).
7. **Public Data Sanitization (`BR-07`):**
   - `/api/v1/public/recap` MUST NEVER return `members.phone`, `users.email`, `expenses.evidenceUrl`, or `auditLogs`. Only expose `name`, `batch`, dues payment status, overdue periods, aggregate cash balances, and sanitized expense summaries (`trxDate`, `category.name`, `description`, `amount`).

---

## 5. API CONTRACT (`/api/v1/*`)

All responses use standard JSON format: `{ success: boolean, data?: T, error?: { code: string, message: string } }`.

### Public & Auth Endpoints
- `POST /api/v1/public/member-access`
  - **Body:** `{ id_anggota: string }` (Validated with Zod `.trim().min(2).max(50)`).
  - **Logic:** Parameterized `prisma.member.findUnique({ where: { idAnggota, status: 'ACTIVE' } })`. Apply IP-based rate limiting. If valid, set `ec_member_session` HttpOnly cookie (24h expiry) and return `{ success: true }`.
- `GET /api/v1/public/recap`
  - **Guard:** Requires valid `ec_member_session` OR active admin session.
  - **Returns:** `{ currentBalance, totalIncome, totalExpense, lastUpdatedAt, monthlyCashflow[], membersStatus[], recentExpenses[] }`.
- `POST /api/v1/auth/login`
  - **Body:** `{ email: string, password: string }`.
  - **Logic:** Verify Argon2id hash. If `user.role === 'TREASURER'`, issue temporary `ec_pre_auth` cookie and return `{ requiresTotp: true, setupRequired: !user.totpEnabled }`. If `user.role === 'BPU'`, issue full `ec_admin_session` cookie.
- `POST /api/v1/auth/totp/setup` & `POST /api/v1/auth/totp/verify`
  - **Logic:** Generates QR code URI on first setup; verifies 6-digit TOTP code via `otplib` and upgrades `ec_pre_auth` to full `ec_admin_session` cookie (30m idle / 12h max).
- `POST /api/v1/auth/logout` — Clears session cookies.

### Protected Admin Endpoints (Require `ec_admin_session`)
- `GET /api/v1/admin/dashboard` — KPIs, cashflow chart data, top overdue members, recent transactions, pending BPU proposals count.
- `GET | POST | PATCH /api/v1/admin/members` — Manage members (`POST`/`PATCH` restricted to `TREASURER`).
- `GET | POST /api/v1/admin/periods` — Manage monthly dues periods & auto-generate `Due` rows for all `ACTIVE` members (`POST` restricted to `TREASURER`).
- `GET | POST | PATCH /api/v1/admin/incomes` — Record cash inflows & allocate to `DuesPayment` (`POST`/`PATCH` restricted to `TREASURER`, triggers `PeriodClosing` revision check).
- `GET | POST | PATCH /api/v1/admin/expenses` — Record/edit expenses with multipart/form-data `evidence` upload (`POST`/`PATCH` restricted to `TREASURER`, triggers `PeriodClosing` revision check).
- `POST /api/v1/admin/transactions/[type]/[id]/void` — Void an `income` or `expense` with `{ reason: string }` (`TREASURER` only).
- `GET | POST | PATCH /api/v1/admin/proposals` — `BPU` can `POST` proposals; `TREASURER` can `PATCH` status (`APPROVED`/`REJECTED` + `reviewNote`).
- `GET | POST /api/v1/admin/closings` — `POST` executes manual book closing (`{ title, periodStart, periodEnd, actualBalance }`) by `TREASURER`.
- `GET /api/v1/admin/reports/pdf` — Generates downloadable PDF financial accountability report (includes summary, income/expense tables, `Revised` badge if applicable, and signature blocks for Bendahara & BPU).
- `GET /api/v1/admin/audit-logs` — Paginated audit log viewer (`TREASURER` & `BPU`).
- `GET | POST | PATCH /api/v1/admin/users` — Manage `TREASURER` & `BPU` accounts (`TREASURER` only).

---

## 6. DIRECTORY STRUCTURE & FRONTEND ROUTES

```text
src/
├── app/
│   ├── page.tsx                  # Public Gate: "Enter your Member ID" (Split layout + fluted glass)
│   ├── rekap/page.tsx            # Member Landing Page: Cash summary, charts, paid/unpaid lists
│   ├── login/page.tsx            # Admin Login + TOTP 2FA verification screen
│   ├── admin/
│   │   ├── layout.tsx            # Deep Navy (#14213D) sidebar + Cream (#F6F0E1) workspace
│   │   ├── page.tsx              # Admin Overview Dashboard
│   │   ├── dues/page.tsx         # Dues Periods & Member Payment Matrix
│   │   ├── income/page.tsx       # Cash Inflows & Dues Allocation Form
│   │   ├── expenses/page.tsx     # Expenses CRUD + Evidence Upload & Receipt Preview Modal
│   │   ├── proposals/page.tsx    # BPU Proposals Submission & Treasurer Review Queue
│   │   ├── members/page.tsx      # Member Directory & CSV Import
│   │   ├── reports/page.tsx      # Manual "Tutup Buku" Trigger, Revised History, PDF/XLSX Export
│   │   ├── audit/page.tsx        # Immutable Audit Log Table
│   │   └── settings/page.tsx     # Admin Users, TOTP Reset, Categories (Treasurer only)
│   └── api/v1/...                # Route Handlers matching Section 5
├── components/
│   ├── ui/                       # FlutedGlassPanel, PillButton, StatusBadge, CurrencyInput
│   ├── charts/                   # Recharts CashflowBarChart & ExpensePieChart
│   └── pdf/                      # @react-pdf/renderer FinancialReportDocument.tsx
├── lib/
│   ├── prisma.ts                 # Singleton PrismaClient + BigInt JSON serializer helper
│   ├── auth.ts                   # JWT sign/verify, Argon2id helpers, RBAC route guards
│   ├── totp.ts                   # otplib wrapper
│   ├── storage.ts                # @vercel/blob upload & MIME/size validator
│   └── closing-check.ts          # Helper to mark PeriodClosing as isRevised=true on edit
└── middleware.ts                 # Protects /rekap (ec_member_session) & /admin (ec_admin_session)
```

---

## 7. LLM CLI EXECUTION PLAN (STEP-BY-STEP BUILD ORDER)

Execute the implementation in the following sequential phases. Verify `npm run build` and TypeScript compilation (`npx tsc --noEmit`) at the end of each phase:

1. **Phase 1: Project Scaffolding & Database Setup**
   - Initialize Next.js App Router with TypeScript & Tailwind CSS.
   - Install dependencies (`@prisma/client`, `prisma`, `zod`, `@node-rs/argon2`, `jose`, `otplib`, `qrcode`, `@vercel/blob`, `@react-pdf/renderer`, `xlsx`, `recharts`, `lucide-react`, `date-fns`).
   - Write `prisma/schema.prisma`, generate client, and create `prisma/seed.ts` (seed 1 default `TREASURER`, 1 `BPU`, default categories, and 5 sample `Member` records with `id_anggota`).
2. **Phase 2: Security, Auth & Middleware**
   - Build `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/lib/totp.ts`, and `src/middleware.ts`.
   - Implement `/api/v1/public/member-access`, `/api/v1/auth/login`, `/api/v1/auth/totp/*`, and `/api/v1/auth/logout`.
3. **Phase 3: Core Financial APIs & Business Logic**
   - Implement `src/lib/storage.ts` and `src/lib/closing-check.ts`.
   - Build `/api/v1/admin/members`, `/api/v1/admin/periods`, `/api/v1/admin/incomes`, `/api/v1/admin/expenses`, `/api/v1/admin/transactions/[type]/[id]/void`, `/api/v1/admin/proposals`, `/api/v1/admin/closings`, and `/api/v1/public/recap`.
4. **Phase 4: Frontend UI (`DESIGN.md` Implementation)**
   - Configure Tailwind theme colors (`#F6F0E1`, `#FCF9F0`, `#14213D`, `#1E3A8A`, `#B9A56F`) and Google Fonts (`Plus Jakarta Sans` & `Inter`).
   - Build `/` (Member ID Gate with Fluted Glass), `/rekap` (Member Landing Page), `/login` (with TOTP step), and all `/admin/*` views with role-based UI controls (hiding write actions from `BPU`).
5. **Phase 5: PDF Report Generator & Verification**
   - Build `src/components/pdf/FinancialReportDocument.tsx` and `/api/v1/admin/reports/pdf` + XLSX export.
   - Run end-to-end verification against all acceptance criteria (SQLi payload test on Member ID gate, TOTP enforcement on Treasurer, expense upload reducing cash balance, manual book closing + `Revised` flag trigger on post-closing edit).