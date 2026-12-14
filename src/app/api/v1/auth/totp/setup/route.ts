import { decryptTotpSecret, encryptTotpSecret, getPreAuthUserId } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { newTotpSecret, totpQrDataUrl } from "@/lib/totp";

export const runtime = "nodejs";

export async function POST() {
  try {
    const userId = await getPreAuthUserId();
    if (!userId) return failure("UNAUTHORIZED", "Sesi verifikasi bendahara tidak ditemukan.", 401);
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, totpEnabled: true, totpSecret: true } });
    if (!user) return failure("UNAUTHORIZED", "Akun tidak ditemukan.", 401);
    if (user.totpEnabled) return failure("TOTP_ALREADY_ENABLED", "2FA sudah aktif. Verifikasi kode TOTP.", 409);

    const secret = user.totpSecret ? decryptTotpSecret(user.totpSecret) : newTotpSecret();
    if (!user.totpSecret) {
      await prisma.user.update({ where: { id: userId }, data: { totpSecret: encryptTotpSecret(secret) } });
    }
    const qrCodeDataUrl = await totpQrDataUrl(secret, user.email);
    return success({ qrCodeDataUrl, manualEntryKey: secret, issuer: "English Club Treasury" });
  } catch (error) {
    return routeError(error);
  }
}
