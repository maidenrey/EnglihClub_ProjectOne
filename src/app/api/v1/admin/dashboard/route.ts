import type { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const [incomeTotal, expenseTotal, todayIncome, todayExpense, activeMembers, pendingProposals, recentIncomes, recentExpenses, dueRows] = await Promise.all([
      prisma.income.aggregate({ where: { voidedAt: null }, _sum: { amount: true } }),
      prisma.expense.aggregate({ where: { voidedAt: null }, _sum: { amount: true } }),
      prisma.income.aggregate({ where: { voidedAt: null, trxDate: { gte: today, lte: now } }, _sum: { amount: true }, _count: true }),
      prisma.expense.aggregate({ where: { voidedAt: null, trxDate: { gte: today, lte: now } }, _sum: { amount: true }, _count: true }),
      prisma.member.count({ where: { status: "ACTIVE" } }),
      prisma.proposal.count({ where: { status: "PENDING" } }),
      prisma.income.findMany({ where: { voidedAt: null }, orderBy: { trxDate: "desc" }, take: 5, select: { id: true, trxDate: true, amount: true, description: true, category: { select: { name: true } } } }),
      prisma.expense.findMany({ where: { voidedAt: null }, orderBy: { trxDate: "desc" }, take: 5, select: { id: true, trxDate: true, amount: true, description: true, category: { select: { name: true } } } }),
      prisma.due.findMany({ where: { isExempt: false, period: { dueDate: { lt: now } } }, include: { member: { select: { name: true, batch: true, idAnggota: true } }, period: { select: { name: true, month: true, dueDate: true } }, payments: { include: { income: { select: { voidedAt: true } } } } } }),
    ]);
    const overdueMembers = dueRows.map((due: Prisma.DuesGetPayload<{
      payments: {
        include: {
          income: {
            select: { voidedAt: true };
          };
        };
      };
    }>) => {
      const paid = due.payments.reduce(
        (sum: bigint, payment: { income: { voidedAt: Date | null } }) =>
          sum + (payment.income.voidedAt ? 0n : payment.amount),
        0n
      );
      return { member: due.member, period: due.period, amountDue: due.amountDue, paid, remaining: due.amountDue > paid ? due.amountDue - paid : 0n };
    }).filter((due) => due.remaining > 0n).sort((a: { remaining: bigint }, b: { remaining: bigint }) => Number(b.remaining - a.remaining)).slice(0, 10);
    const recentTransactions = [
      ...recentIncomes.map((item) => ({ ...item, kind: "INCOME" as const })),
      ...recentExpenses.map((item) => ({ ...item, kind: "EXPENSE" as const })),
    ].sort((a, b) => b.trxDate.getTime() - a.trxDate.getTime()).slice(0, 10);
    return success({
      currentBalance: (incomeTotal._sum.amount ?? 0n) - (expenseTotal._sum.amount ?? 0n),
      todayIncome: todayIncome._sum.amount ?? 0n,
      todayExpense: todayExpense._sum.amount ?? 0n,
      todayTransactionCount: todayIncome._count + todayExpense._count,
      activeMembers,
      pendingProposals,
      overdueMembers,
      recentTransactions,
    });
  } catch (error) { return routeError(error); }
}
