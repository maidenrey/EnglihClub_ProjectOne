import type { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { listQuerySchema, periodCreateSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const url = new URL(request.url);
    const query = listQuerySchema.safeParse({ page: url.searchParams.get("page"), pageSize: url.searchParams.get("pageSize") });
    if (!query.success) return failure("INVALID_QUERY", "Parameter halaman tidak valid.", 400);
    const [periods, total] = await Promise.all([
      prisma.duesPeriod.findMany({ orderBy: { month: "desc" }, skip: (query.data.page - 1) * query.data.pageSize, take: query.data.pageSize, include: { dues: { include: { member: { select: { id: true, idAnggota: true, name: true, batch: true } }, payments: { include: { income: { select: { amount: true, voidedAt: true } } } } } } } }),
      prisma.duesPeriod.count(),
    ]);
    const items = periods.map((period) => ({
      ...period,
      dues: period.dues.map((due) => {
        const paid = due.payments.reduce(
          (sum: bigint, payment: { income: { voidedAt: Date | null } }) => sum + (payment.income.voidedAt ? 0n : payment.amount),
          0n
        );
        const status = due.isExempt ? "DIBEBASKAN" : paid === 0n ? "BELUM_BAYAR" : paid < due.amountDue ? "SEBAGIAN" : "LUNAS";
        return { ...due, paid, status, payments: undefined };
      }),
    }));
    return success({ items, page: query.data.page, pageSize: query.data.pageSize, total });
  } catch (error) { return routeError(error); }
}

export async function POST(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const parsed = periodCreateSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Data periode iuran tidak valid.", 400);
    const amount = BigInt(parsed.data.amount);
    const result = await prisma.$transaction(async (tx as Prisma.TransactionClient) => {
      const period = await tx.duesPeriod.create({ data: { ...parsed.data, amount, dueDate: new Date(parsed.data.dueDate) } });
      const members = await tx.member.findMany({ where: { status: "ACTIVE" }, select: { id: true } });
      if (members.length) {
        await tx.due.createMany({ data: members.map((member) => ({ memberId: member.id, periodId: period.id, amountDue: amount })) });
      }
      await writeAudit(tx, { userId: session.sub, action: "CREATE", entity: "DuesPeriod", entityId: period.id, after: { ...period, generatedDueRows: members.length } });
      return { ...period, generatedDueRows: members.length };
    });
    return success(result, { status: 201 });
  } catch (error) { return routeError(error); }
}
