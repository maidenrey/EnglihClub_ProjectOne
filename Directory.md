# Struktur Direktori — English Club Treasury

Stack berdasarkan `ai_ready_technical_specification_spec_md.md`: Next.js App Router + TypeScript strict, Prisma + MySQL 8.4+, Zod, JWT HttpOnly cookies, Argon2id, TOTP, Vercel Blob, PDF/XLSX.

```text
System_kas/
├── .env.example
├── .gitignore
├── README.md
├── Directory.md
├── Design.md
├── ai_ready_technical_specification_spec_md.md
├── package.json
├── package-lock.json
├── prisma.config.ts
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
└── src/
    ├── app/
    │   ├── api/v1/
    │   │   ├── public/
    │   │   │   ├── member-access/route.ts
    │   │   │   └── recap/route.ts
    │   │   ├── auth/
    │   │   │   ├── login/route.ts
    │   │   │   ├── logout/route.ts
    │   │   │   └── totp/{setup,verify}/route.ts
    │   │   └── admin/
    │   │       ├── dashboard/route.ts
    │   │       ├── members/route.ts
    │   │       ├── periods/route.ts
    │   │       ├── incomes/route.ts
    │   │       ├── expenses/route.ts
    │   │       ├── expenses/[id]/evidence/route.ts
    │   │       ├── transactions/[type]/[id]/void/route.ts
    │   │       ├── proposals/route.ts
    │   │       ├── closings/route.ts
    │   │       ├── categories/route.ts
    │   │       ├── users/route.ts
    │   │       ├── audit-logs/route.ts
    │   │       └── reports/{pdf,xlsx}/route.ts
    │   ├── (frontend pages currently being replaced)
    │   └── layout.tsx
    ├── components/             # UI shared; frontend phase berikutnya
    ├── hooks/
    ├── lib/
    │   ├── api.ts              # JSON envelope + BigInt serializer
    │   ├── audit.ts            # immutable audit writer
    │   ├── auth.ts             # Argon2id, JWT cookies, RBAC, TOTP encryption
    │   ├── closing-check.ts    # saldo kas dan flag revisi tutup buku
    │   ├── prisma.ts           # singleton PrismaClient
    │   ├── rate-limit.ts       # development fallback (ganti Redis di production)
    │   ├── storage.ts          # bukti private + validasi file
    │   ├── totp.ts
    │   └── validation.ts       # Zod schemas
    ├── stores/                 # store UI
    └── types/
```

## Aturan backend

- Seluruh nominal keuangan di MySQL menggunakan `BigInt`; API serialisasi menjadi string.
- Mutasi finansial, audit log, dan penandaan periode revisi berada dalam transaksi Prisma.
- Pemasukan/pengeluaran tidak dihapus; pembatalan memakai void dengan alasan wajib.
- `audit_logs` hanya dibaca; tidak ada API edit/delete.
- Bukti pengeluaran disimpan sebagai private Blob, dan di-stream lewat endpoint admin terautentikasi.
- Data untuk recap publik tidak mencakup nomor telepon, email, URL bukti, atau audit log.
- Database dan external services belum terhubung sampai pemilik mengisi rahasia pada `.env`.
