import { getAdminSession, getMemberSessionId } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const [memberId, admin] = await Promise.all([getMemberSessionId(), getAdminSession()]);
  if (!memberId && !admin) return failure("UNAUTHORIZED", "Sesi anggota atau admin diperlukan.", 401);
  try {
    const now = new Date();
    const rangeStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));
    const [incomeRows, expenseRows, dueRows, recentExpenses] = await Promise.all([
      prisma.income.findMany({ where: { voidedAt: null, trxDate: { gte: rangeStart, lte: now } }, select: { amount: true, trxDate: true } }),
      prisma.expense.findMany({ where: { voidedAt: null, trxDate: { gte: rangeStart, lte: now } }, select: { amount: true, trxDate: true } }),
      prisma.due.findMany({ where: { member: { status: "ACTIVE" } }, include: { member: { select: { id: true, name: true, batch: true } }, period: { select: { id: true, name: true, month: true, dueDate: true } }, payments: { include: { income: { select: { voidedAt: true } } } } }, orderBy: { period: { month: "desc" } } }),
      prisma.expense.findMany({ where: { voidedAt: null }, orderBy: { trxDate: "desc" }, take: 10, select: { trxDate: true, amount: true, description: true, category: { select: { name: true } } } }),
    ]);
    const [allIncome, allExpense, lastUpdateIncome, lastUpdateExpense] = await Promise.all([
      prisma.income.aggregate({ where: { voidedAt: null }, _sum: { amount: true } }),
      prisma.expense.aggregate({ where: { voidedAt: null }, _sum: { amount: true } }),
      prisma.income.findFirst({ where: { voidedAt: null }, orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
      prisma.expense.findFirst({ where: { voidedAt: null }, orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
    ]);
    const monthly = new Map<string, { income: bigint; expense: bigint }>();
    for (let i = 0; i < 12; i++) {
      const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1));
      monthly.set(date.toISOString().slice(0, 7), { income: 0n, expense: 0n });
    }
    for (const row of incomeRows) {
      const key = row.trxDate.toISOString().slice(0, 7);
      const current = monthly.get(key);
      if (current) current.income += row.amount;
    }
    for (const row of expenseRows) {
      const key = row.trxDate.toISOString().slice(0, 7);
      const current = monthly.get(key);
      if (current) current.expense += row.amount;
    }
    const dueStatus = dueRows.map((due) => {
      const paid = due.payments.reduce(
        (sum: bigint, payment: { income: { voidedAt: Date | null } }) => sum + (payment.income.voidedAt ? 0n : payment.amount),
        0n
      );
      const status = due.isExempt ? "DIBEBASKAN" : paid === 0n ? "BELUM_BAYAR" : paid < due.amountDue ? "SEBAGIAN" : "LUNAS";
      return { memberId: due.member.id, name: due.member.name, batch: due.member.batch, period: due.period, amountDue: due.amountDue, paid, status, isOverdue: status !== "LUNAS" && status !== "DIBEBASKAN" && due.period.dueDate < now };
    });
    return success({
      currentBalance: (allIncome._sum.amount ?? 0n) - (allExpense._sum.amount ?? 0n),
      totalIncome: allIncome._sum.amount ?? 0n,
      totalExpense: allExpense._sum.amount ?? 0n,
      lastUpdatedAt: [lastUpdateIncome?.updatedAt, lastUpdateExpense?.updatedAt].filter(Boolean).sort((a, b) => b!.getTime() - a!.getTime())[0] ?? null,
      monthlyCashflow: [...monthly.entries()].map(([month, values]) => ({ month, ...values })),
      membersStatus: dueStatus,
      recentExpenses,
    });
  } catch (error) { return routeError(error); }
}
