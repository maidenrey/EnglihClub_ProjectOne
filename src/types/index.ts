export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: Date | string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  price: number;
  stock: number;
  isActive: boolean;
  categoryId: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  createdAt: Date | string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface TransactionItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  code: string;
  subtotal: number;
  discount: number;
  total: number;
  paid: number;
  change: number;
  paymentMethod: string;
  status: string;
  createdAt: Date | string;
  items: TransactionItem[];
}

export interface Stat {
  label: string;
  value: string;
  helper: string;
  icon: "wallet" | "box" | "users" | "receipt";
}
