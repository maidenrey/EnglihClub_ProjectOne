import { get } from "@vercel/blob";
import { getAdminSession } from "@/lib/auth";
import { failure, routeError } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const { id } = await context.params;
    const expense = await prisma.expense.findUnique({ where: { id }, select: { evidenceUrl: true, evidenceMime: true, evidenceSize: true } });
    if (!expense) return failure("NOT_FOUND", "Bukti pengeluaran tidak ditemukan.", 404);
    if (!process.env.BLOB_READ_WRITE_TOKEN) return failure("STORAGE_NOT_CONFIGURED", "Penyimpanan bukti belum dikonfigurasi.", 503);
    const blob = await get(expense.evidenceUrl, { access: "private" });
    if (!blob || blob.statusCode !== 200) return failure("EVIDENCE_NOT_FOUND", "File bukti tidak tersedia.", 404);
    return new Response(blob.stream, {
      headers: {
        "Content-Type": expense.evidenceMime,
        "Content-Length": String(expense.evidenceSize),
        "Content-Disposition": "inline; filename=expense-evidence",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) { return routeError(error); }
}
