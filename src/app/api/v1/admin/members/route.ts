import type { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { listQuerySchema, memberCreateSchema, memberPatchSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const url = new URL(request.url);
    const query = listQuerySchema.safeParse({ page: url.searchParams.get("page"), pageSize: url.searchParams.get("pageSize") });
    if (!query.success) return failure("INVALID_QUERY", "Parameter halaman tidak valid.", 400);
    const where = url.searchParams.get("status") === "INACTIVE" ? { status: "INACTIVE" as const } : url.searchParams.get("status") === "ACTIVE" ? { status: "ACTIVE" as const } : {};
    const [items, total] = await Promise.all([
      prisma.member.findMany({ where, orderBy: [{ batch: "desc" }, { name: "asc" }], skip: (query.data.page - 1) * query.data.pageSize, take: query.data.pageSize }),
      prisma.member.count({ where }),
    ]);
    return success({ items, page: query.data.page, pageSize: query.data.pageSize, total });
  } catch (error) { return routeError(error); }
}

export async function POST(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const parsed = memberCreateSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Data anggota tidak valid.", 400);
    const data = parsed.data;
    const member = await prisma.$transaction(async (tx as Prisma.TransactionClient) => {
      const created = await tx.member.create({ data: { ...data, joinedAt: data.joinedAt ? new Date(data.joinedAt) : undefined } });
      await writeAudit(tx, { userId: session.sub, action: "CREATE", entity: "Member", entityId: created.id, after: created });
      return created;
    });
    return success(member, { status: 201 });
  } catch (error) { return routeError(error); }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const parsed = memberPatchSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Sertakan id anggota dan data yang valid.", 400);
    const { id, ...updates } = parsed.data;
    const result = await prisma.$transaction(async (tx as Prisma.TransactionClient) => {
      const before = await tx.member.findUnique({ where: { id } });
      if (!before) return null;
      const after = await tx.member.update({ where: { id }, data: { ...updates, joinedAt: updates.joinedAt ? new Date(updates.joinedAt) : undefined } });
      await writeAudit(tx, { userId: session.sub, action: "UPDATE", entity: "Member", entityId: id, before, after });
      return after;
    });
    return result ? success(result) : failure("NOT_FOUND", "Anggota tidak ditemukan.", 404);
  } catch (error) { return routeError(error); }
}
