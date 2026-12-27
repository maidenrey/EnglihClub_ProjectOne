import { findEnvAdminById, getPreAuthUserId } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { totpQrDataUrl } from "@/lib/totp";

export const runtime = "nodejs";

export async function POST() {
  try {
    const userId = await getPreAuthUserId();
    if (!userId) return failure("UNAUTHORIZED", "Sesi verifikasi bendahara tidak ditemukan.", 401);
    const account = findEnvAdminById(userId);
    if (!account || !account.totpSecret) {
      return failure("TOTP_NOT_CONFIGURED", "TREASURER_TOTP_SECRET belum diatur di .env.", 409);
    }
    const qrCodeDataUrl = await totpQrDataUrl(account.totpSecret, account.email);
    return success({ qrCodeDataUrl, manualEntryKey: account.totpSecret, issuer: "English Club Treasury" });
  } catch (error) {
    return routeError(error);
  }
}
