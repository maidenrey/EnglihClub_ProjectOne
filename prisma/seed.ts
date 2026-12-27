import { PrismaClient, CategoryType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: "Saldo Awal", type: CategoryType.INCOME },
    { name: "Iuran Anggota", type: CategoryType.INCOME },
    { name: "Pemasukan Lainnya", type: CategoryType.INCOME },
    { name: "Operasional", type: CategoryType.EXPENSE },
    { name: "Kegiatan", type: CategoryType.EXPENSE },
    { name: "Pengeluaran Lainnya", type: CategoryType.EXPENSE },
  ];
  for (const category of categories) {
    const existing = await prisma.category.findFirst({
      where: { name: category.name, type: category.type },
    });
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

  console.log("Seed selesai: 6 kategori, 5 anggota contoh. Akun admin dibaca langsung dari .env.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
