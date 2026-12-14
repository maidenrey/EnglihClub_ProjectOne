import { getAdminSession } from "@/lib/auth";
import { failure, routeError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import * as XLSX from "xlsx";

export const runtime = "nodejs";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const [incomes, expenses] = await Promise.all([
      prisma.income.findMany({ where: { voidedAt: null }, orderBy: { trxDate: "asc" }, include: { category: { select: { name: true } } } }),
      prisma.expense.findMany({ where: { voidedAt: null }, orderBy: { trxDate: "asc" }, include: { category: { select: { name: true } } } }),
    ]);
    const incomeRows = incomes.map((item) => ({ Tanggal: item.trxDate.toISOString().slice(0, 10), Kategori: item.category.name, Deskripsi: item.description, Metode: item.method, Nominal_IDR: item.amount.toString() }));
    const expenseRows = expenses.map((item) => ({ Tanggal: item.trxDate.toISOString().slice(0, 10), Kategori: item.category.name, Deskripsi: item.description, Nominal_IDR: item.amount.toString() }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(incomeRows), "Pemasukan");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(expenseRows), "Pengeluaran");
    const bytes = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
    return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="laporan-keuangan-${new Date().toISOString().slice(0, 10)}.xlsx"`, "Cache-Control": "no-store" } });
  } catch (error) { return routeError(error); }
}
