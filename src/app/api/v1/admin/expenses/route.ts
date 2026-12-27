import { getAdminSession, resolveOfficerInfo } from "@/lib/auth";
import { failure, parsePositiveBigInt, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { markClosingsRevised } from "@/lib/closing-check";
import { prisma } from "@/lib/prisma";
import { uploadEvidence, validateEvidence } from "@/lib/storage";
import { expensePatchSchema, listQuerySchema } from "@/lib/validation";
import { z } from "zod";

export const runtime = "nodejs";

const createSchema = z.object({
  trxDate: z.string().datetime({ offset: true }),
  amount: z.union([z.string().regex(/^\d{1,15}$/), z.number().int().nonnegative()]),
  categoryId: z.string().min(1),
  description: z.string().trim().min(1).max(5000),
});

async function formFields(request: Request) {
  const form = await request.formData();
  const fields: Record<string, FormDataEntryValue> = {};
  for (const [key, value] of form.entries()) if (typeof value === "string") fields[key] = value;
  const file = form.get("evidence");
  return { fields, file: file instanceof File && file.size > 0 ? file : null };
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const url = new URL(request.url);
    const query = listQuerySchema.safeParse({ page: url.searchParams.get("page"), pageSize: url.searchParams.get("pageSize") });
    if (!query.success) return failure("INVALID_QUERY", "Parameter halaman tidak valid.", 400);
    const [items, total] = await Promise.all([
      prisma.expense.findMany({ orderBy: { trxDate: "desc" }, skip: (query.data.page - 1) * query.data.pageSize, take: query.data.pageSize, include: { category: true } }),
      prisma.expense.count(),
    ]);
    return success({
      items: items.map((item) => ({
        ...item,
        evidenceUrl: `/api/v1/admin/expenses/${item.id}/evidence`,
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
  let evidence: Awaited<ReturnType<typeof uploadEvidence>>;
  try {
    const { fields, file } = await formFields(request);
    const parsed = createSchema.safeParse(fields);
    if (!parsed.success) return failure("INVALID_INPUT", "Data pengeluaran tidak valid.", 400);
    const validation = validateEvidence(file);
    if (!validation.ok) return failure("INVALID_EVIDENCE", validation.error, 400);
    const amount = parsePositiveBigInt(parsed.data.amount);
    if (amount === null || amount === 0n) return failure("INVALID_AMOUNT", "Nominal harus berupa Rupiah positif.", 400);
    evidence = await uploadEvidence(file!);
    const created = await prisma.$transaction(async (tx) => {
      const category = await tx.category.findUnique({ where: { id: parsed.data.categoryId } });
      if (!category || category.type !== "EXPENSE" || !category.isActive) throw new Error("INVALID_EXPENSE_CATEGORY");
      const trxDate = new Date(parsed.data.trxDate);
      const expense = await tx.expense.create({
        data: { trxDate, amount, categoryId: category.id, description: parsed.data.description, evidenceUrl: evidence.url, evidenceMime: evidence.mime, evidenceSize: evidence.size, createdBy: session.sub },
        include: { category: true },
      });
      await markClosingsRevised(tx, trxDate);
      await writeAudit(tx, { userId: session.sub, action: "CREATE", entity: "Expense", entityId: expense.id, after: expense });
      return expense;
    });
    return success({ ...created, evidenceUrl: `/api/v1/admin/expenses/${created.id}/evidence` }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_EXPENSE_CATEGORY") return failure("INVALID_CATEGORY", "Kategori pengeluaran tidak valid.", 400);
    if (error instanceof Error && error.message.startsWith("Tipe file tidak cocok")) return failure("INVALID_EVIDENCE", error.message, 400);
    if (error instanceof Error && error.message.includes("BLOB_READ_WRITE_TOKEN")) return failure("STORAGE_NOT_CONFIGURED", "Penyimpanan bukti belum dikonfigurasi.", 503);
    return routeError(error);
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const { fields, file } = await formFields(request);
    const parsed = expensePatchSchema.safeParse(fields);
    if (!parsed.success) return failure("INVALID_INPUT", "Data perubahan pengeluaran tidak valid.", 400);
    let evidence: Awaited<ReturnType<typeof uploadEvidence>> | undefined;
    if (file) {
      const validation = validateEvidence(file);
      if (!validation.ok) return failure("INVALID_EVIDENCE", validation.error, 400);
      evidence = await uploadEvidence(file);
    }
    const { id, ...input } = parsed.data;
    const updates: Record<string, unknown> = { ...input };
    if (input.amount !== undefined) {
      const amount = parsePositiveBigInt(input.amount);
      if (amount === null || amount === 0n) return failure("INVALID_AMOUNT", "Nominal harus positif.", 400);
      updates.amount = amount;
    }
    if (input.trxDate) updates.trxDate = new Date(input.trxDate);
    if (evidence) Object.assign(updates, { evidenceUrl: evidence.url, evidenceMime: evidence.mime, evidenceSize: evidence.size });

    const result = await prisma.$transaction(async (tx) => {
      const before = await tx.expense.findUnique({ where: { id } });
      if (!before) return null;
      if (before.voidedAt) throw new Error("ALREADY_VOIDED");
      if (input.categoryId) {
        const category = await tx.category.findUnique({ where: { id: input.categoryId } });
        if (!category || category.type !== "EXPENSE" || !category.isActive) throw new Error("INVALID_EXPENSE_CATEGORY");
      }
      const after = await tx.expense.update({ where: { id }, data: updates, include: { category: true } });
      await markClosingsRevised(tx, before.trxDate);
      await markClosingsRevised(tx, after.trxDate);
      await writeAudit(tx, { userId: session.sub, action: "UPDATE", entity: "Expense", entityId: id, before, after });
      return after;
    });
    if (!result) return failure("NOT_FOUND", "Pengeluaran tidak ditemukan.", 404);
    return success({ ...result, evidenceUrl: `/api/v1/admin/expenses/${result.id}/evidence` });
  } catch (error) {
    if (error instanceof Error && error.message === "ALREADY_VOIDED") return failure("ALREADY_VOIDED", "Transaksi yang sudah di-void tidak dapat diedit.", 409);
    if (error instanceof Error && error.message === "INVALID_EXPENSE_CATEGORY") return failure("INVALID_CATEGORY", "Kategori pengeluaran tidak valid.", 400);
    if (error instanceof Error && error.message.startsWith("Tipe file tidak cocok")) return failure("INVALID_EVIDENCE", error.message, 400);
    if (error instanceof Error && error.message.includes("BLOB_READ_WRITE_TOKEN")) return failure("STORAGE_NOT_CONFIGURED", "Penyimpanan bukti belum dikonfigurasi.", 503);
    return routeError(error);
  }
}
