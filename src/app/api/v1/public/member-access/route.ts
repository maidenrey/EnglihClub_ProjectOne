import { createMemberSession, setCookie } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, requestIp } from "@/lib/rate-limit";
import { memberAccessSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = checkRateLimit(`member-access:${requestIp(request)}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponseRateLimited(limit.retryAfter);
  }
  try {
    const parsed = memberAccessSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "ID anggota tidak valid.", 400);
    const member = await prisma.member.findFirst({
      where: { idAnggota: parsed.data.id_anggota, status: "ACTIVE" },
      select: { id: true },
    });
    if (!member) return failure("INVALID_MEMBER", "ID anggota tidak ditemukan atau tidak aktif.", 401);
    const token = await createMemberSession(member.id);
    await setCookie("ec_member_session", token, 24 * 60 * 60);
    return success({ redirectTo: "/rekap" });
  } catch (error) {
    return routeError(error);
  }
}

function NextResponseRateLimited(retryAfter: number) {
  return Response.json(
    { success: false, error: { code: "RATE_LIMITED", message: "Terlalu banyak percobaan. Coba lagi sebentar." } },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}
