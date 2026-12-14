import type { Prisma, PrismaClient } from "@prisma/client";

type Tx = Prisma.TransactionClient | PrismaClient;

export async function markClosingsRevised(tx: Tx, trxDate: Date) {
  await tx.periodClosing.updateMany({
    where: { periodStart: { lte: trxDate }, periodEnd: { gte: trxDate } },
    data: { isRevised: true, lastEditedAt: new Date() },
  });
}

export async function getCurrentBalance(tx: Tx, asOf?: Date) {
  const dateFilter = asOf ? { lte: asOf } : undefined;
  const [income, expense] = await Promise.all([
    tx.income.aggregate({ where: { voidedAt: null, ...(dateFilter ? { trxDate: dateFilter } : {}) }, _sum: { amount: true } }),
    tx.expense.aggregate({ where: { voidedAt: null, ...(dateFilter ? { trxDate: dateFilter } : {}) }, _sum: { amount: true } }),
  ]);
  return (income._sum.amount ?? BigInt(0)) - (expense._sum.amount ?? BigInt(0));
}
