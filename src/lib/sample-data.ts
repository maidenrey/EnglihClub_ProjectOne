import type { Category, Customer, Product, Transaction } from "@/types";

const createdAt = new Date("2026-01-01T08:00:00.000Z");

export const sampleCategories: Category[] = [
  { id: "cat-minuman", name: "Minuman", slug: "minuman", createdAt },
  { id: "cat-makanan", name: "Makanan", slug: "makanan", createdAt },
];

export const sampleProducts: Product[] = [
  { id: "prd-1", name: "Kopi Hitam", sku: "MIN-001", barcode: null, price: 10000, stock: 50, isActive: true, categoryId: "cat-minuman", createdAt, updatedAt: createdAt },
  { id: "prd-2", name: "Teh Botol", sku: "MIN-002", barcode: null, price: 5000, stock: 80, isActive: true, categoryId: "cat-minuman", createdAt, updatedAt: createdAt },
  { id: "prd-3", name: "Air Mineral", sku: "MIN-003", barcode: null, price: 4000, stock: 100, isActive: true, categoryId: "cat-minuman", createdAt, updatedAt: createdAt },
  { id: "prd-4", name: "Nasi Goreng", sku: "MKN-001", barcode: null, price: 25000, stock: 20, isActive: true, categoryId: "cat-makanan", createdAt, updatedAt: createdAt },
  { id: "prd-5", name: "Mie Goreng", sku: "MKN-002", barcode: null, price: 22000, stock: 20, isActive: true, categoryId: "cat-makanan", createdAt, updatedAt: createdAt },
];

export const sampleCustomers: Customer[] = [
  { id: "cst-1", name: "Pelanggan Umum", phone: null, email: null, createdAt },
  { id: "cst-2", name: "Andi Saputra", phone: "081234567890", email: "andi@example.com", createdAt },
];

export const sampleTransactions: Transaction[] = [
  {
    id: "trx-1",
    code: "TRX-20260101-001",
    subtotal: 35000,
    discount: 0,
    total: 35000,
    paid: 40000,
    change: 5000,
    paymentMethod: "tunai",
    status: "selesai",
    createdAt,
    items: [
      { id: "item-1", name: "Kopi Hitam", quantity: 1, price: 10000, subtotal: 10000 },
      { id: "item-2", name: "Nasi Goreng", quantity: 1, price: 25000, subtotal: 25000 },
    ],
  },
  {
    id: "trx-2",
    code: "TRX-20260101-002",
    subtotal: 27000,
    discount: 2000,
    total: 25000,
    paid: 25000,
    change: 0,
    paymentMethod: "qris",
    status: "selesai",
    createdAt,
    items: [
      { id: "item-3", name: "Mie Goreng", quantity: 1, price: 22000, subtotal: 22000 },
      { id: "item-4", name: "Teh Botol", quantity: 1, price: 5000, subtotal: 5000 },
    ],
  },
];
