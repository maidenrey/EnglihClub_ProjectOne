import { getAdminSession, resolveOfficerInfo } from "@/lib/auth";
import { failure, parsePositiveBigInt, routeError, success } from "@/lib/api";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { proposalCreateSchema, proposalReviewSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return failure("UNAUTHORIZED", "Login admin diperlukan.", 401);
  try {
    const items = await prisma.proposal.findMany({ orderBy: { createdAt: "desc" } });
    return success(
      items.map((item) => ({
        ...item,
        proposer: resolveOfficerInfo(item.proposedBy),
        reviewer: resolveOfficerInfo(item.reviewedBy),
      })),
    );
  } catch (error) { return routeError(error); }
}

export async function POST(request: Request) {
  const session = await getAdminSession("BPU");
  if (!session) return failure("FORBIDDEN", "Hanya BPU dapat mengajukan proposal.", 403);
  try {
    const parsed = proposalCreateSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Data proposal tidak valid.", 400);
    const amount = parsed.data.amount == null ? null : parsePositiveBigInt(parsed.data.amount);
    if (parsed.data.amount != null && amount === null) return failure("INVALID_AMOUNT", "Nominal proposal tidak valid.", 400);
    const created = await prisma.$transaction(async (tx) => {
      const proposal = await tx.proposal.create({ data: { ...parsed.data, amount, proposedBy: session.sub } });
      await writeAudit(tx, { userId: session.sub, action: "CREATE", entity: "Proposal", entityId: proposal.id, after: proposal });
      return proposal;
    });
    return success(created, { status: 201 });
  } catch (error) { return routeError(error); }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession("TREASURER");
  if (!session) return failure("FORBIDDEN", "Hanya bendahara dapat memeriksa proposal.", 403);
  try {
    const parsed = proposalReviewSchema.safeParse(await request.json());
    if (!parsed.success) return failure("INVALID_INPUT", "Status review proposal tidak valid.", 400);
    const result = await prisma.$transaction(async (tx) => {
      const before = await tx.proposal.findUnique({ where: { id: parsed.data.id } });
      if (!before) return null;
      if (before.status !== "PENDING") throw new Error("ALREADY_REVIEWED");
      const after = await tx.proposal.update({ where: { id: before.id }, data: { status: parsed.data.status, reviewNote: parsed.data.reviewNote ?? null, reviewedBy: session.sub } });
      await writeAudit(tx, { userId: session.sub, action: parsed.data.status === "APPROVED" ? "APPROVE_PROPOSAL" : "REJECT_PROPOSAL", entity: "Proposal", entityId: after.id, before, after });
      return after;
    });
    return result ? success(result) : failure("NOT_FOUND", "Proposal tidak ditemukan.", 404);
  } catch (error) {
    if (error instanceof Error && error.message === "ALREADY_REVIEWED") return failure("ALREADY_REVIEWED", "Proposal sudah pernah ditinjau.", 409);
    return routeError(error);
  }
}
