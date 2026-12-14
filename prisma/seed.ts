import { PrismaClient, CategoryType, Role } from "@prisma/client";
import { hash } from "@node-rs/argon2";

const prisma = new PrismaClient();

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Environment variable ${name} wajib diset sebelum seed.`);
  return value;
}

async function upsertAdmin(role: Role, nameKey: string, emailKey: string, passwordKey: string) {
  const name = required(nameKey);
  const email = required(emailKey).toLowerCase();
  const password = required(passwordKey);
  if (password.length < 12) throw new Error(`${passwordKey} harus minimal 12 karakter.`);
  const passwordHash = await hash(password, { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 });
  return prisma.user.upsert({
    where: { email },
    update: { name, role, isActive: true },
    create: { name, email, passwordHash, role },
  });
}

async function main() {
  const treasurerEmail = required("INITIAL_TREASURER_EMAIL").toLowerCase();
  const bpuEmail = required("INITIAL_BPU_EMAIL").toLowerCase();
  if (treasurerEmail === bpuEmail) throw new Error("INITIAL_TREASURER_EMAIL dan INITIAL_BPU_EMAIL harus berbeda.");
  await upsertAdmin("TREASURER", "INITIAL_TREASURER_NAME", "INITIAL_TREASURER_EMAIL", "INITIAL_TREASURER_PASSWORD");
  await upsertAdmin("BPU", "INITIAL_BPU_NAME", "INITIAL_BPU_EMAIL", "INITIAL_BPU_PASSWORD");

  const categories = [
    { name: "Saldo Awal", type: CategoryType.INCOME },
    { name: "Iuran Anggota", type: CategoryType.INCOME },
    { name: "Pemasukan Lainnya", type: CategoryType.INCOME },
    { name: "Operasional", type: CategoryType.EXPENSE },
    { name: "Kegiatan", type: CategoryType.EXPENSE },
    { name: "Pengeluaran Lainnya", type: CategoryType.EXPENSE },
  ];
  for (const category of categories) {
    const existing = await prisma.category.findFirst({ where: { name: category.name, type: category.type } });
    if (!existing) await prisma.category.create({ data: category });
  }

  const members = [
    { idAnggota: "EC-2026-001", name: "Anggota Contoh 1", batch: "2026" },
    { idAnggota: "EC-2026-002", name: "Anggota Contoh 2", batch: "2026" },
    { idAnggota: "EC-2026-003", name: "Anggota Contoh 3", batch: "2026" },
    { idAnggota: "EC-2026-004", name: "Anggota Contoh 4", batch: "2026" },
    { idAnggota: "EC-2026-005", name: "Anggota Contoh 5", batch: "2026" },
  ];
  for (const member of members) {
    await prisma.member.upsert({
      where: { idAnggota: member.idAnggota },
      update: {},
      create: member,
    });
  }

  console.log("Seed selesai: 2 akun admin, 6 kategori, 5 anggota contoh.");
  console.log("Ganti/hapus data anggota contoh sebelum produksi. Treasurer perlu menyelesaikan setup TOTP pada login pertama.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
