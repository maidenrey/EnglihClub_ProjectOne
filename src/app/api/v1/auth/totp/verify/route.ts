import { clearCookie, createAdminSession, findEnvAdminById, getPreAuthUserId, setCookie } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { totpSchema } from "@/lib/validation";
import { verifyTotp } from "@/lib/totp";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await getPreAuthUserId();
    if (!userId) return failure("UNAUTHORIZED", "Sesi verifikasi bendahara tidak ditemukan.", 401);
    const parsed = totpSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_TOTP", "Masukkan kode 6 digit.", 400);

    const account = findEnvAdminById(userId);
    if (!account?.totpSecret) {
      return failure("TOTP_NOT_CONFIGURED", "TREASURER_TOTP_SECRET belum diatur di .env.", 409);
    }
    if (!(await verifyTotp(account.totpSecret, parsed.data.token))) {
      return failure("INVALID_TOTP", "Kode TOTP salah atau kedaluwarsa.", 401);
    }

    await writeAudit(prisma, {
      userId: account.id,
      action: "LOGIN_TOTP",
      entity: "Officer",
      entityId: account.id,
    });

    const token = await createAdminSession(account.id, account.role);
    await setCookie("ec_admin_session", token, 12 * 60 * 60);
    await clearCookie("ec_pre_auth");
    return success({ redirectTo: "/admin" });
  } catch (error) {
    return routeError(error);
  }
}
