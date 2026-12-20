import type { Prisma } from "@prisma/client";
import { clearCookie, createAdminSession, decryptTotpSecret, getPreAuthUserId, setCookie } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, requestIp } from "@/lib/rate-limit";
import { totpSchema } from "@/lib/validation";
import { verifyTotp } from "@/lib/totp";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await getPreAuthUserId();
    if (!userId) return failure("UNAUTHORIZED", "Sesi verifikasi bendahara tidak ditemukan.", 401);
    const limit = checkRateLimit(`totp:${userId}:${requestIp(request)}`, 6, 5 * 60_000);
    if (!limit.allowed) return Response.json({ success: false, error: { code: "RATE_LIMITED", message: "Terlalu banyak kode TOTP salah." } }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
    const parsed = totpSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_TOTP", "Masukkan kode 6 digit.", 400);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.totpSecret) return failure("TOTP_SETUP_REQUIRED", "Mulai setup 2FA terlebih dahulu.", 409);
    const secret = decryptTotpSecret(user.totpSecret);
    if (!(await verifyTotp(secret, parsed.data.token))) return failure("INVALID_TOTP", "Kode TOTP salah atau kedaluwarsa.", 401);

    await prisma.$transaction(async (tx as Prisma.TransactionClient) => {
      await tx.user.update({ where: { id: user.id }, data: { totpEnabled: true } });
      await writeAudit(tx, { userId: user.id, action: user.totpEnabled ? "LOGIN_TOTP" : "ENABLE_TOTP", entity: "User", entityId: user.id });
    });

    const token = await createAdminSession(user.id, user.role);
    await setCookie("ec_admin_session", token, 12 * 60 * 60);
    await clearCookie("ec_pre_auth");
    return success({ redirectTo: "/admin" });
  } catch (error) {
    return routeError(error);
  }
}
