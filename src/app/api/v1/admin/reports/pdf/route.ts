import { getAdminSession } from "@/lib/auth";
import { failure, routeError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from "@react-pdf/renderer";
import React from "react";

export const runtime = "nodejs";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 9, fontFamily: "Helvetica", color: "#14213D" },
  title: { fontSize: 18, marginBottom: 8, fontWeight: 700 },
  summary: { flexDirection: "row", gap: 16, marginBottom: 18 },
  section: { fontSize: 12, marginTop: 10, marginBottom: 6, fontWeight: 700 },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: "#E5DEC9", paddingVertical: 5 },
  cellDate: { width: "16%" },
  cellCategory: { width: "20%" },
  cellDescription: { width: "44%" },
  cellAmount: { width: "20%", textAlign: "right" },
  footer: { marginTop: 22, flexDirection: "row", justifyContent: "space-between" },
});

function money(value: bigint) { return new Intl.NumberFormat("id-ID").format(value); }

export async function GET() {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const [incomes, expenses, closing] = await Promise.all([
      prisma.income.findMany({ where: { voidedAt: null }, orderBy: { trxDate: "asc" }, include: { category: { select: { name: true } } } }),
      prisma.expense.findMany({ where: { voidedAt: null }, orderBy: { trxDate: "asc" }, include: { category: { select: { name: true } } } }),
      prisma.periodClosing.findFirst({ orderBy: { closedAt: "desc" } }),
    ]);
    const totalIncome = incomes.reduce((sum: bigint, item: { amount: bigint }) => sum + item.amount, 0n);
    const totalExpense = expenses.reduce((sum: bigint, item: { amount: bigint }) => sum + item.amount, 0n);
    const incomeRows = incomes.map((item) => React.createElement(View, { key: item.id, style: styles.row },
      React.createElement(Text, { style: styles.cellDate }, item.trxDate.toISOString().slice(0, 10)),
      React.createElement(Text, { style: styles.cellCategory }, item.category.name),
      React.createElement(Text, { style: styles.cellDescription }, item.description),
      React.createElement(Text, { style: styles.cellAmount }, money(item.amount)),
    ));
    const expenseRows = expenses.map((item) => React.createElement(View, { key: item.id, style: styles.row },
      React.createElement(Text, { style: styles.cellDate }, item.trxDate.toISOString().slice(0, 10)),
      React.createElement(Text, { style: styles.cellCategory }, item.category.name),
      React.createElement(Text, { style: styles.cellDescription }, item.description),
      React.createElement(Text, { style: styles.cellAmount }, money(item.amount)),
    ));
    const document = React.createElement(Document, null,
      React.createElement(Page, { size: "A4", style: styles.page },
        React.createElement(Text, { style: styles.title }, "English Club — Laporan Pertanggungjawaban Kas"),
        React.createElement(Text, null, `Dibuat: ${new Date().toLocaleString("id-ID")}${closing?.isRevised ? " • TUTUP BUKU DIREVISI" : ""}`),
        React.createElement(View, { style: styles.summary },
          React.createElement(Text, null, `Total pemasukan: Rp ${money(totalIncome)}`),
          React.createElement(Text, null, `Total pengeluaran: Rp ${money(totalExpense)}`),
          React.createElement(Text, null, `Saldo: Rp ${money(totalIncome - totalExpense)}`),
        ),
        React.createElement(Text, { style: styles.section }, "Pemasukan"),
        React.createElement(View, { style: styles.row }, React.createElement(Text, { style: styles.cellDate }, "Tanggal"), React.createElement(Text, { style: styles.cellCategory }, "Kategori"), React.createElement(Text, { style: styles.cellDescription }, "Deskripsi"), React.createElement(Text, { style: styles.cellAmount }, "IDR")),
        ...incomeRows,
        React.createElement(Text, { style: styles.section }, "Pengeluaran"),
        React.createElement(View, { style: styles.row }, React.createElement(Text, { style: styles.cellDate }, "Tanggal"), React.createElement(Text, { style: styles.cellCategory }, "Kategori"), React.createElement(Text, { style: styles.cellDescription }, "Deskripsi"), React.createElement(Text, { style: styles.cellAmount }, "IDR")),
        ...expenseRows,
        React.createElement(View, { style: styles.footer }, React.createElement(Text, null, "Bendahara: ____________________"), React.createElement(Text, null, "BPU: ____________________")),
      ),
    );
    const buffer = await renderToBuffer(document);
    return new Response(new Uint8Array(buffer), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="laporan-kas-${new Date().toISOString().slice(0, 10)}.pdf"`, "Cache-Control": "no-store" } });
  } catch (error) { return routeError(error); }
}
