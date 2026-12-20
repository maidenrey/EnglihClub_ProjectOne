import type { Prisma } from "@prisma/client";
import { createAdminSession, createPreAuthSession, setCookie, verifyPassword } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, requestIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = checkRateLimit(`admin-login:${requestIp(request)}`, 6, 60_000);
  if (!limit.allowed) return Response.json({ success: false, error: { code: "RATE_LIMITED", message: "Terlalu banyak percobaan login." } }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });

  try {
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Email atau kata sandi tidak valid.", 400);

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    const valid = user?.isActive ? await verifyPassword(user.passwordHash, parsed.data.password) : false;
    if (!user || !valid) return failure("INVALID_CREDENTIALS", "Email atau kata sandi salah.", 401);

    await prisma.$transaction(async (tx as Prisma.TransactionClient) => {
      await tx.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
      await writeAudit(tx, { userId: user.id, action: "LOGIN", entity: "User", entityId: user.id });
    });

    if (user.role === "TREASURER") {
      const token = await createPreAuthSession(user.id);
      await setCookie("ec_pre_auth", token, 10 * 60);
      return success({ requiresTotp: true, setupRequired: !user.totpEnabled });
    }

    const token = await createAdminSession(user.id, user.role);
    await setCookie("ec_admin_session", token, 12 * 60 * 60);
    return success({ requiresTotp: false, redirectTo: "/admin" });
  } catch (error) {
    return routeError(error);
  }
}
