import type { Prisma, PrismaClient } from "@prisma/client";

type Tx = Prisma.TransactionClient;

export async function writeAudit(
  tx: Tx | PrismaClient,
  input: {
    userId: string;
    action: string;
    entity: string;
    entityId: string;
    before?: unknown;
    after?: unknown;
  },
) {
  return tx.auditLog.create({
    data: {
      userId: input.userId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      beforeJson:
        input.before === undefined
          ? undefined
          : (JSON.parse(JSON.stringify(input.before, bigintReplacer)) as Prisma.InputJsonValue),
      afterJson:
        input.after === undefined
          ? undefined
          : (JSON.parse(JSON.stringify(input.after, bigintReplacer)) as Prisma.InputJsonValue),
    },
  });
}

function bigintReplacer(_key: string, value: unknown) {
  return typeof value === "bigint" ? value.toString() : value;
}
