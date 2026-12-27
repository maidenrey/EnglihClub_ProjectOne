import { getAdminSession, resolveOfficerInfo } from "@/lib/auth";
import { failure, routeError, success } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { listQuerySchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const url = new URL(request.url);
    const query = listQuerySchema.safeParse({ page: url.searchParams.get("page"), pageSize: url.searchParams.get("pageSize") });
    if (!query.success) return failure("INVALID_QUERY", "Parameter halaman tidak valid.", 400);
    const where = url.searchParams.has("entity") ? { entity: url.searchParams.get("entity")!.slice(0, 80) } : {};
    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (query.data.page - 1) * query.data.pageSize, take: query.data.pageSize }),
      prisma.auditLog.count({ where }),
    ]);
    return success({
      items: items.map((item) => ({
        ...item,
        user: resolveOfficerInfo(item.userId),
      })),
      page: query.data.page,
      pageSize: query.data.pageSize,
      total,
    });
  } catch (error) { return routeError(error); }
}
