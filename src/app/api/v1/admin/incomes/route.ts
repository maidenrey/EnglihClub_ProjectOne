import type { Prisma } from "@prisma/client";
import { getAdminSession, resolveOfficerInfo } from "@/lib/auth";
import { failure, parsePositiveBigInt, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { markClosingsRevised } from "@/lib/closing-check";
import { prisma } from "@/lib/prisma";
import { incomeCreateSchema, incomePatchSchema, listQuerySchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const url = new URL(request.url);
    const query = listQuerySchema.safeParse({ page: url.searchParams.get("page"), pageSize: url.searchParams.get("pageSize") });
    if (!query.success) return failure("INVALID_QUERY", "Parameter halaman tidak valid.", 400);
    const [items, total] = await Promise.all([
      prisma.income.findMany({ orderBy: { trxDate: "desc" }, skip: (query.data.page - 1) * query.data.pageSize, take: query.data.pageSize, include: { category: true, allocations: { include: { due: { include: { member: { select: { idAnggota: true, name: true } }, period: { select: { month: true, name: true } } } } } } } }),
      prisma.income.count(),
    ]);
    return success({
      items: items.map((item) => ({
        ...item,
        creator: resolveOfficerInfo(item.createdBy),
        voider: resolveOfficerInfo(item.voidedBy),
      })),
      page: query.data.page,
      pageSize: query.data.pageSize,
      total,
    });
  } catch (error) { return routeError(error); }
}

export async function POST(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const parsed = incomeCreateSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Data pemasukan tidak valid.", 400);
    const amount = parsePositiveBigInt(parsed.data.amount);
    if (amount === null || amount === 0n) return failure("INVALID_AMOUNT", "Nominal harus berupa Rupiah positif.", 400);
    const allocations = parsed.data.allocations ?? [];
    const allocationTotal = allocations.reduce((sum, item) => sum + (parsePositiveBigInt(item.amount) ?? -1n), 0n);
    if (allocationTotal < 0n || allocationTotal > amount) return failure("INVALID_ALLOCATION", "Total alokasi tidak boleh melebihi pemasukan.", 400);
    const trxDate = new Date(parsed.data.trxDate);

    const result = await prisma.$transaction(async (tx) => {
      const category = await tx.category.findUnique({ where: { id: parsed.data.categoryId } });
      if (!category || category.type !== "INCOME" || !category.isActive) throw new Error("INVALID_INCOME_CATEGORY");
      const dueIds = [...new Set(allocations.map((item) => item.dueId))];
      const dues = dueIds.length ? await tx.due.findMany({ where: { id: { in: dueIds } }, include: { payments: { include: { income: { select: { voidedAt: true } } } } } }) : [];
      if (dues.length !== dueIds.length) throw new Error("INVALID_DUE");
      const dueMap = new Map(dues.map((due) => [due.id, due]));
      for (const allocation of allocations) {
        const value = parsePositiveBigInt(allocation.amount);
        const due = dueMap.get(allocation.dueId);
        if (!value || value === 0n || !due || due.isExempt) throw new Error("INVALID_ALLOCATION");
        const alreadyPaid = due.payments.reduce((sum, payment) => sum + (payment.income.voidedAt ? 0n : payment.amount), 0n);
        const currentAllocation = allocations.filter((x) => x.dueId === due.id).reduce((sum, x) => sum + (parsePositiveBigInt(x.amount) ?? 0n), 0n);
        if (alreadyPaid + currentAllocation > due.amountDue) throw new Error("OVERPAID_DUE");
      }
      const created = await tx.income.create({
        data: {
          type: parsed.data.type,
          trxDate,
          amount,
          categoryId: parsed.data.categoryId,
          method: parsed.data.method,
          description: parsed.data.description,
          createdBy: session.sub,
          allocations: { create: allocations.map((item) => ({ dueId: item.dueId, amount: BigInt(item.amount) })) },
        },
        include: { category: true, allocations: true },
      });
      await markClosingsRevised(tx, trxDate);
      await writeAudit(tx, { userId: session.sub, action: "CREATE", entity: "Income", entityId: created.id, after: created });
      return created;
    });
    return success(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_INCOME_CATEGORY") return failure("INVALID_CATEGORY", "Kategori pemasukan tidak aktif/tidak sesuai.", 400);
    if (error instanceof Error && error.message === "INVALID_DUE") return failure("INVALID_DUE", "Ada periode iuran yang tidak ditemukan.", 400);
    if (error instanceof Error && error.message === "INVALID_ALLOCATION") return failure("INVALID_ALLOCATION", "Rincian alokasi tidak valid.", 400);
    if (error instanceof Error && error.message === "OVERPAID_DUE") return failure("OVERPAID_DUE", "Alokasi melebihi sisa iuran anggota.", 400);
    return routeError(error);
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const parsed = incomePatchSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Data perubahan pemasukan tidak valid.", 400);
    const { id, ...input } = parsed.data;
    const updates: Record<string, unknown> = { ...input };
    if (input.amount !== undefined) {
      const amount = parsePositiveBigInt(input.amount);
      if (amount === null || amount === 0n) return failure("INVALID_AMOUNT", "Nominal harus positif.", 400);
      updates.amount = amount;
    }
    if (input.trxDate) updates.trxDate = new Date(input.trxDate);
    const updated = await prisma.$transaction(async (tx) => {
      const before = await tx.income.findUnique({ where: { id }, include: { allocations: true } });
      if (!before) return null;
      if (before.voidedAt) throw new Error("ALREADY_VOIDED");
      if (input.categoryId) {
        const category = await tx.category.findUnique({ where: { id: input.categoryId } });
        if (!category || category.type !== "INCOME" || !category.isActive) throw new Error("INVALID_INCOME_CATEGORY");
      }
      const allocationTotal = before.allocations.reduce((sum, allocation) => sum + allocation.amount, 0n);
      if (typeof updates.amount === "bigint" && allocationTotal > updates.amount) throw new Error("ALLOCATION_EXCEEDS_AMOUNT");
      const after = await tx.income.update({ where: { id }, data: updates, include: { category: true, allocations: true } });
      await markClosingsRevised(tx, after.trxDate);
      await markClosingsRevised(tx, before.trxDate);
      await writeAudit(tx, { userId: session.sub, action: "UPDATE", entity: "Income", entityId: id, before, after });
      return after;
    });
    return updated ? success(updated) : failure("NOT_FOUND", "Pemasukan tidak ditemukan.", 404);
  } catch (error) {
    if (error instanceof Error && error.message === "ALREADY_VOIDED") return failure("ALREADY_VOIDED", "Transaksi yang sudah di-void tidak dapat diedit.", 409);
    if (error instanceof Error && error.message === "INVALID_INCOME_CATEGORY") return failure("INVALID_CATEGORY", "Kategori pemasukan tidak valid.", 400);
    if (error instanceof Error && error.message === "ALLOCATION_EXCEEDS_AMOUNT") return failure("INVALID_ALLOCATION", "Nominal baru lebih kecil dari alokasi iuran.", 400);
    return routeError(error);
  }
}
