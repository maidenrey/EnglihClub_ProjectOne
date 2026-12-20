import type { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { markClosingsRevised } from "@/lib/closing-check";
import { prisma } from "@/lib/prisma";
import { voidSchema } from "@/lib/validation";

export const runtime = "nodejs";
type Context = { params: Promise<{ type: string; id: string }> };

export async function POST(request: Request, context: Context) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const { type, id } = await context.params;
    if (type !== "income" && type !== "expense") return failure("INVALID_TYPE", "Jenis transaksi tidak valid.", 400);
    const parsed = voidSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Alasan void wajib diisi.", 400);

    const result = await prisma.$transaction(async (tx as Prisma.TransactionClient) => {
      if (type === "income") {
        const before = await tx.income.findUnique({ where: { id }, include: { allocations: true } });
        if (!before) return { error: "NOT_FOUND" as const };
        if (before.voidedAt) return { error: "ALREADY_VOIDED" as const };
        const after = await tx.income.update({ where: { id }, data: { voidedAt: new Date(), voidedBy: session.sub, voidReason: parsed.data.reason } });
        await markClosingsRevised(tx, before.trxDate);
        await writeAudit(tx, { userId: session.sub, action: "VOID", entity: "Income", entityId: id, before, after });
        return { data: after };
      }
      const before = await tx.expense.findUnique({ where: { id } });
      if (!before) return { error: "NOT_FOUND" as const };
      if (before.voidedAt) return { error: "ALREADY_VOIDED" as const };
      const after = await tx.expense.update({ where: { id }, data: { voidedAt: new Date(), voidedBy: session.sub, voidReason: parsed.data.reason } });
      await markClosingsRevised(tx, before.trxDate);
      await writeAudit(tx, { userId: session.sub, action: "VOID", entity: "Expense", entityId: id, before, after });
      return { data: after };
    });
    if ("error" in result) return result.error === "NOT_FOUND" ? failure("NOT_FOUND", "Transaksi tidak ditemukan.", 404) : failure("ALREADY_VOIDED", "Transaksi sudah di-void.", 409);
    return success(result.data);
  } catch (error) { return routeError(error); }
}
