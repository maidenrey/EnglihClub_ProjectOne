"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";

export function CartPanel() {
  const { items, increment, removeItem, updateQuantity, clear, subtotal } = useCart();

  return (
    <Card className="lg:sticky lg:top-6">
      <CardHeader className="flex items-center justify-between">
        <span>Keranjang</span>
        <button
          type="button"
          onClick={clear}
          className="text-xs font-normal text-slate-400 hover:text-red-600"
        >
          Kosongkan
        </button>
      </CardHeader>
      <CardBody className="space-y-4">
        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">Keranjang masih kosong.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.productId} className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-slate-400">{formatCurrency(item.price)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="rounded border border-slate-200 p-1 hover:bg-slate-50"
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-sm">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => increment(item.productId)}
                      className="rounded border border-slate-200 p-1 hover:bg-slate-50"
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="mt-2 text-slate-400 hover:text-red-600"
                    aria-label="Hapus item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Subtotal</span>
            <strong className="text-lg">{formatCurrency(subtotal)}</strong>
          </div>
          <Button className="mt-4 w-full" disabled={items.length === 0}>
            Bayar
          </Button>
          <p className="mt-2 text-center text-xs text-slate-400">
            Checkout akan dihubungkan ke API transaksi.
          </p>
        </div>
      </CardBody>
    </Card>
  );
}
