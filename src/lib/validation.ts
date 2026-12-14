import { z } from "zod";

const dateString = z.string().datetime({ offset: true });
const money = z.union([z.string().regex(/^\d{1,15}$/), z.number().int().nonnegative()]);
const signedMoney = z.union([z.string().regex(/^-?\d{1,15}$/), z.number().int()]);

export const memberAccessSchema = z.object({ id_anggota: z.string().trim().min(2).max(50) });
export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(128),
});
export const totpSchema = z.object({ token: z.string().trim().regex(/^\d{6}$/) });
export const memberCreateSchema = z.object({
  idAnggota: z.string().trim().min(2).max(50),
  name: z.string().trim().min(1).max(160),
  batch: z.string().trim().min(1).max(80),
  phone: z.string().trim().max(40).optional().nullable(),
  joinedAt: dateString.optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});
export const memberPatchSchema = z.object({
  id: z.string().min(1),
  idAnggota: z.string().trim().min(2).max(50).optional(),
  name: z.string().trim().min(1).max(160).optional(),
  batch: z.string().trim().min(1).max(80).optional(),
  phone: z.string().trim().max(40).optional().nullable(),
  joinedAt: dateString.optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
}).refine((value) => Object.keys(value).some((key) => key !== "id"), { message: "Setidaknya satu field harus diubah." });
export const periodCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  amount: money,
  dueDate: dateString,
});
export const incomeCreateSchema = z.object({
  type: z.enum(["OPENING", "INCOME"]).optional(),
  trxDate: dateString,
  amount: money,
  categoryId: z.string().min(1),
  method: z.enum(["CASH", "TRANSFER"]).optional(),
  description: z.string().trim().min(1).max(5000),
  allocations: z.array(z.object({ dueId: z.string().min(1), amount: money })).optional(),
});
export const incomePatchSchema = z.object({
  id: z.string().min(1),
  trxDate: dateString.optional(),
  amount: money.optional(),
  categoryId: z.string().min(1).optional(),
  method: z.enum(["CASH", "TRANSFER"]).optional(),
  description: z.string().trim().min(1).max(5000).optional(),
});
export const expensePatchSchema = z.object({
  id: z.string().min(1),
  trxDate: dateString.optional(),
  amount: money.optional(),
  categoryId: z.string().min(1).optional(),
  description: z.string().trim().min(1).max(5000).optional(),
});
export const proposalCreateSchema = z.object({
  type: z.enum(["EXPENSE", "CORRECTION"]),
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(1).max(5000),
  amount: money.optional().nullable(),
});
export const proposalReviewSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().trim().max(3000).optional().nullable(),
});
export const closingSchema = z.object({
  title: z.string().trim().min(2).max(180),
  periodStart: dateString,
  periodEnd: dateString,
  actualBalance: signedMoney,
}).refine((value) => new Date(value.periodEnd) >= new Date(value.periodStart), {
  message: "Tanggal akhir periode harus setelah tanggal mulai.",
  path: ["periodEnd"],
});
export const voidSchema = z.object({ reason: z.string().trim().min(3).max(1000) });
export const categorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.enum(["INCOME", "EXPENSE"]),
  isActive: z.boolean().optional(),
});
export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(254).transform((v) => v.toLowerCase()),
  password: z.string().min(12).max(128),
  role: z.enum(["TREASURER", "BPU"]),
});
export const userPatchSchema = z.object({ id: z.string().min(1), isActive: z.boolean() });
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});
