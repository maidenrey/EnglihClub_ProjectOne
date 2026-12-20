import type { Prisma } from "@prisma/client";
import { getAdminSession, hashPassword } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { userCreateSchema, userPatchSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Hanya bendahara dapat mengelola akun admin.", 403);
  try {
    const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, role: true, totpEnabled: true, isActive: true, lastLoginAt: true, createdAt: true } });
    return success(users);
  } catch (error) { return routeError(error); }
}

export async function POST(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Hanya bendahara dapat mengelola akun admin.", 403);
  try {
    const parsed = userCreateSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Data akun admin tidak valid.", 400);
    const { password, ...userData } = parsed.data;
    const passwordHash = await hashPassword(password);
    const created = await prisma.$transaction(async (tx as Prisma.TransactionClient) => {
      const user = await tx.user.create({
        data: { ...userData, passwordHash },
        select: { id: true, name: true, email: true, role: true, totpEnabled: true, isActive: true, lastLoginAt: true, createdAt: true },
      });
      await writeAudit(tx, { userId: session.sub, action: "CREATE", entity: "User", entityId: user.id, after: user });
      return user;
    });
    return success(created, { status: 201 });
  } catch (error) { return routeError(error); }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Hanya bendahara dapat mengelola akun admin.", 403);
  try {
    const parsed = userPatchSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Data status akun tidak valid.", 400);
    if (parsed.data.id === session.sub && !parsed.data.isActive) return failure("CANNOT_DISABLE_SELF", "Tidak dapat menonaktifkan akun sendiri.", 409);
    const result = await prisma.$transaction(async (tx as Prisma.TransactionClient) => {
      const before = await tx.user.findUnique({ where: { id: parsed.data.id }, select: { id: true, name: true, email: true, role: true, isActive: true } });
      if (!before) return null;
      const after = await tx.user.update({ where: { id: parsed.data.id }, data: { isActive: parsed.data.isActive }, select: { id: true, name: true, email: true, role: true, isActive: true } });
      await writeAudit(tx, { userId: session.sub, action: "UPDATE", entity: "User", entityId: after.id, before, after });
      return after;
    });
    return result ? success(result) : failure("NOT_FOUND", "Akun admin tidak ditemukan.", 404);
  } catch (error) { return routeError(error); }
}
