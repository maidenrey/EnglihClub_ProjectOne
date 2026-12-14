# English Club Treasury

Backend untuk pencatatan kas English Club, anggota, iuran, pemasukan/pengeluaran, proposal BPU, tutup buku, dan audit log. Stack: Next.js App Router (Node.js), TypeScript, Prisma, MySQL 8.4+, Zod, JWT cookies, Argon2id, TOTP, dan private Vercel Blob.

## Status implementasi

Backend API utama sudah dibuat pada `/api/v1` dan schema Prisma sudah tervalidasi. Aplikasi belum terhubung ke database nyata: `.env` berisi placeholder. Endpoint database baru dapat dites setelah MySQL dan kredensial disiapkan.

Route UI member/admin sudah tersedia di workspace, tetapi integrasi penuh ke API dan pengujian end-to-end masih tahap berikutnya. Rate limit saat ini in-memory untuk development; sebelum production, ganti dengan shared Redis/Upstash.

## Yang perlu disiapkan untuk database

1. **MySQL 8.4+** lokal atau managed cloud. Siapkan host, port (umumnya `3306`), nama database, username khusus aplikasi, password kuat, dan konfigurasi SSL dari provider.
2. Buat database `english_club_treasury` dengan charset `utf8mb4`. Jangan gunakan akun `root` untuk aplikasi. Akun migrasi harus dapat membuat/mengubah tabel, index, dan foreign key.
3. Isi `DATABASE_URL` pada `.env`:

   ```env
   DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/english_club_treasury"
   ```

   Encode karakter khusus dalam username/password URL (misalnya `@` menjadi `%40`). Jangan pernah commit atau kirim `.env`.
4. Rahasia autentikasi:
   - `JWT_SECRET`: nilai acak minimal 32 karakter.
   - `TOTP_ENCRYPTION_KEY`: base64 dari tepat 32 byte acak.
   - Generate keduanya dengan Node:

     ```powershell
     node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
     node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
     ```

5. Siapkan email dan password awal TREASURER serta BPU melalui variabel `INITIAL_*` di `.env`. Password seed minimal 12 karakter dan sebaiknya unik. BPU dapat read-only; bendahara akan mengaktifkan TOTP pada login pertama.
6. Siapkan private Vercel Blob store dan `BLOB_READ_WRITE_TOKEN` untuk bukti pengeluaran. File bukti dibatasi ke JPG/PNG/PDF maksimal 5 MB.
7. Siapkan data anggota untuk impor: `id_anggota` unik, nama, angkatan/batch, nomor telepon (opsional), tanggal bergabung, dan status. Seed saat ini memasukkan 5 anggota contoh; ganti/hapus data contoh sebelum produksi.

## Menyiapkan database pertama kali

Setelah kredensial dan `.env` siap:

```powershell
npm.cmd install
npm.cmd run db:generate
npm.cmd run db:migrate -- --name init
npm.cmd run db:seed
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

Untuk database produksi yang sudah memiliki migration files:

```powershell
npm.cmd run db:migrate:deploy
```

Buat backup sebelum migrasi produksi, tentukan jadwal backup otomatis/retensi, dan uji proses restore. Jangan menggunakan `db:push` untuk database produksi; migration files harus disimpan di repository.

## Seed awal

Seed membuat dua admin (password hash Argon2id), enam kategori, dan lima anggota contoh. Semua password dibaca dari environment, tidak ada password default di kode. Seed bersifat upsert berdasarkan email admin dan ID anggota; ia tidak mengganti password akun yang sudah ada.

## API backend

- Publik: `POST /api/v1/public/member-access`, `GET /api/v1/public/recap`
- Auth: `POST /api/v1/auth/login`, `POST /api/v1/auth/totp/setup`, `POST /api/v1/auth/totp/verify`, `POST /api/v1/auth/logout`
- Admin: dashboard, members, periods/iuran, incomes, expenses + evidence, void transaksi, proposals, closings, categories, users, audit logs, PDF/XLSX.
- Format respons JSON API: `{ success, data? }` atau `{ success: false, error: { code, message } }`. Nilai `BigInt` dikirim sebagai string Rupiah agar aman di JSON.

## Script

| Perintah | Kegunaan |
| --- | --- |
| `npm.cmd run dev` | Development server |
| `npm.cmd run build` | Build produksi |
| `npm.cmd run lint` | ESLint |
| `npm.cmd run typecheck` | TypeScript check |
| `npm.cmd run db:generate` | Generate Prisma Client |
| `npm.cmd run db:migrate -- --name init` | Buat migration development |
| `npm.cmd run db:migrate:deploy` | Terapkan migrations di production |
| `npm.cmd run db:seed` | Seed akun admin, kategori, dan contoh anggota |

Di PowerShell gunakan `npm.cmd` jika `npm.ps1` diblokir execution policy. Struktur ada di [`Directory.md`](./Directory.md); keputusan dan aturan produk ada di [spesifikasi](./ai_ready_technical_specification_spec_md.md).
