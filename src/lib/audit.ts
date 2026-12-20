import { prisma } from "./prisma";

type Input = {
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
};

export async function writeAudit(input: Input) {
  await prisma.auditLog.create({
    data: {
      userId: input.userId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      beforeJson: input.before === undefined ? undefined : JSON.stringify(input.before, (key, value) =>
        typeof value === "bigint" ? value.toString() : value
      ) as Prisma.InputJsonValue,
      afterJson: input.after === undefined ? undefined : JSON.stringify(input.after, (key, value) =>
        typeof value === "bigint" ? value.toString() : value
      ) as Prisma.InputJsonValue,
    },
  });
}
