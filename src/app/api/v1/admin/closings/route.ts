import type { Prisma } from "@prisma/client";
import { getAdminSession, resolveOfficerInfo } from "@/lib/auth";
import { failure, parseSignedBigInt, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { getCurrentBalance } from "@/lib/closing-check";
import { prisma } from "@/lib/prisma";
import { closingSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const closings = await prisma.periodClosing.findMany({ orderBy: { closedAt: "desc" } });
    return success(
      closings.map((closing) => ({
        ...closing,
        closer: resolveOfficerInfo(closing.closedBy),
      })),
    );
  } catch (error) { return routeError(error); }
}

export async function POST(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Aksi hanya tersedia untuk bendahara.", 403);
  try {
    const parsed = closingSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Data tutup buku tidak valid.", 400);
    const actualBalance = parseSignedBigInt(parsed.data.actualBalance);
    if (actualBalance === null) return failure("INVALID_AMOUNT", "Saldo aktual tidak valid.", 400);
    const start = new Date(parsed.data.periodStart);
    const end = new Date(parsed.data.periodEnd);
    const closing = await prisma.$transaction(async (tx) => {
      const systemBalance = await getCurrentBalance(tx, end);
      const created = await tx.periodClosing.create({
        data: { title: parsed.data.title, periodStart: start, periodEnd: end, systemBalance, actualBalance, difference: actualBalance - systemBalance, closedBy: session.sub },
      });
      await writeAudit(tx, { userId: session.sub, action: "CLOSE_BOOK", entity: "PeriodClosing", entityId: created.id, after: created });
      return created;
    });
    return success(closing, { status: 201 });
  } catch (error) { return routeError(error); }
}
