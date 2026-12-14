import { BarChart3, Box, ReceiptText, Wallet } from "lucide-react";
import type { Stat } from "@/types";
import { Card } from "@/components/ui/card";

const icons = {
  wallet: Wallet,
  box: Box,
  users: BarChart3,
  receipt: ReceiptText,
};

export function StatCard({ label, value, helper, icon }: Stat) {
  const Icon = icons[icon];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-slate-400">{helper}</p>
        </div>
        <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </Card>
  );
}
