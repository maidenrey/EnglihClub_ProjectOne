import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export async function markClosingsRevised(tx: Prisma.TransactionClient, trxDate: Date) {
  await (tx).periodClosing.updateMany({
    where: { periodStart: { lte: trxDate }, periodEnd: { gte: trxDate } },
    data: { isRevised: true, lastEditedAt: new Date() },
  });
}

export async function getCurrentBalance(tx: Prisma.TransactionClient, asOf?: Date) {
  const dateFilter = asOf ? { lte: asOf } : undefined;
  const [income, expense] = await Promise.all([
    (tx).income.aggregate({
      where: { voidedAt: null, ...(dateFilter ? { trxDate: dateFilter } : {} ) },
      _sum: { amount: true },
    }),
    (tx).expense.aggregate({
      where: { voidedAt: null, ...(dateFilter ? { trxDate: dateFilter } : {} ) },
      _sum: { amount: true },
    }),
  ]);
  return (income._sum.amount ?? BigInt(0)) - (expense._sum.amount ?? BigInt(0));
}
