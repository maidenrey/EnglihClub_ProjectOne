"use client";

import { Plus } from "lucide-react";
import type { Product } from "@/types";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ProductGridProps {
  products: Product[];
  onAdd: (product: Product) => void;
}

export function ProductGrid({ products, onAdd }: ProductGridProps) {
  if (products.length === 0) {
    return <p className="text-sm text-slate-500">Belum ada produk. Jalankan `npm run db:seed`.</p>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <Card key={product.id} className="flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="truncate font-medium">{product.name}</p>
            <p className="text-xs text-slate-400">{product.sku}</p>
            <p className="mt-2 font-semibold text-slate-900">{formatCurrency(product.price)}</p>
            <p className="text-xs text-slate-400">Stok: {product.stock}</p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onAdd(product)}
            disabled={product.stock <= 0 || !product.isActive}
            aria-label={`Tambah ${product.name}`}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </Card>
      ))}
    </div>
  );
}
