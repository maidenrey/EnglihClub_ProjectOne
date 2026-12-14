import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug hanya huruf kecil, angka, dan tanda hubung"),
});

export const productSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  sku: z.string().min(3, "SKU minimal 3 karakter"),
  barcode: z.string().optional(),
  price: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative(),
  categoryId: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const customerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  phone: z.string().optional(),
  email: z.string().email().optional(),
});

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  price: z.number().int().nonnegative(),
});

export const transactionSchema = z.object({
  customerId: z.string().optional(),
  items: z.array(cartItemSchema).min(1, "Keranjang masih kosong"),
  discount: z.number().int().nonnegative().default(0),
  paid: z.number().int().nonnegative(),
  paymentMethod: z.string().default("tunai"),
});

export type CategoryInput = z.infer<typeof categorySchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type TransactionInput = z.infer<typeof transactionSchema>;
