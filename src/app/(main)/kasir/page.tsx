"use client";

import { CartPanel } from "@/components/kasir/cart-panel";
import { ProductGrid } from "@/components/kasir/product-grid";
import { useCart } from "@/hooks/use-cart";
import { sampleProducts } from "@/lib/sample-data";

export default function KasirPage() {
  const { addItem, totalItems } = useCart();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Kasir</h2>
        <p className="text-sm text-slate-500">
          Pilih produk lalu checkout. Item di keranjang: {totalItems}.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <ProductGrid products={sampleProducts} onAdd={addItem} />
        <CartPanel />
      </div>
    </div>
  );
}
