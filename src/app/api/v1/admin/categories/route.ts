import type { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    return success(await prisma.category.findMany({ orderBy: [{ type: "asc" }, { name: "asc" }] }));
  } catch (error) { return routeError(error); }
}

export async function POST(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const parsed = categorySchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Data kategori tidak valid.", 400);
    const created = await prisma.$transaction(async (tx as Prisma.TransactionClient) => {
      const category = await tx.category.create({ data: parsed.data });
      await writeAudit(tx, { userId: session.sub, action: "CREATE", entity: "Category", entityId: category.id, after: category });
      return category;
    });
    return success(created, { status: 201 });
  } catch (error) { return routeError(error); }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const body = await request.json();
    const parsed = categorySchema.partial().extend({ id: categorySchema.shape.name }).safeParse(body);
    if (!parsed.success) return failure("INVALID_INPUT", "Data perubahan kategori tidak valid.", 400);
    const { id, ...data } = parsed.data;
    const result = await prisma.$transaction(async (tx) => {
      const before = await tx.category.findUnique({ where: { id } });
      if (!before) return null;
      const after = await tx.category.update({ where: { id }, data });
      await writeAudit(tx, { userId: session.sub, action: "UPDATE", entity: "Category", entityId: id, before, after });
      return after;
    });
    return result ? success(result) : failure("NOT_FOUND", "Kategori tidak ditemukan.", 404);
  } catch (error) { return routeError(error); }
}
