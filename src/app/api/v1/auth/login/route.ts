import { createAdminSession, createPreAuthSession, findEnvAdminByEmail, setCookie, verifyPassword } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, requestIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = checkRateLimit(`admin-login:${requestIp(request)}`, 6, 60_000);
  if (!limit.allowed) {
    return Response.json(
      { success: false, error: { code: "RATE_LIMITED", message: "Terlalu banyak percobaan login." } },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  try {
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Email atau kata sandi tidak valid.", 400);

    const account = findEnvAdminByEmail(parsed.data.email);
    if (!account) {
      return failure("INVALID_CREDENTIALS", "Email tidak terdaftar di .env.", 401);
    }
    if (!account.password) {
      return failure("PASSWORD_NOT_CONFIGURED", "Kata sandi untuk akun ini belum diatur di .env.", 401);
    }
    const valid = await verifyPassword(account.password, parsed.data.password);
    if (!valid) {
      return failure("INVALID_CREDENTIALS", "Email atau kata sandi salah.", 401);
    }

    await writeAudit(prisma, {
      userId: account.id,
      action: "LOGIN",
      entity: "Officer",
      entityId: account.id,
    });

    if (account.role === "TREASURER" && account.totpSecret) {
      const token = await createPreAuthSession(account.id);
      await setCookie("ec_pre_auth", token, 10 * 60);
      return success({ requiresTotp: true, setupRequired: false });
    }

    const token = await createAdminSession(account.id, account.role);
    await setCookie("ec_admin_session", token, 12 * 60 * 60);
    return success({ requiresTotp: false, redirectTo: "/admin" });
  } catch (error) {
    return routeError(error);
  }
}
