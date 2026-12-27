import { getAdminSession, getEnvAdminAccounts } from "@/lib/auth";
import { failure, success } from "@/lib/api";

export const runtime = "nodejs";

export async function GET() {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Hanya bendahara dapat melihat konfigurasi akun admin.", 403);
  const accounts = getEnvAdminAccounts().map((acc) => ({
    id: acc.id,
    name: acc.name,
    email: acc.email,
    role: acc.role,
    totpEnabled: Boolean(acc.totpSecret),
    isActive: Boolean(acc.password),
    lastLoginAt: null,
  }));
  return success(accounts);
}

export async function POST() {
  return failure("ENV_MANAGED", "Akun BPU dan Bendahara dikelola langsung melalui file .env.", 405);
}

export async function PATCH() {
  return failure("ENV_MANAGED", "Akun BPU dan Bendahara dikelola langsung melalui file .env.", 405);
}
