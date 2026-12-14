"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency, formatMonthLabel } from "@/lib/format";

export interface MonthlyCashflowPoint {
  month: string;
  income: string | number;
  expense: string | number;
}

export function CashflowBarChart({ data }: { data: MonthlyCashflowPoint[] }) {
  const chartData = data.map((d) => ({
    month: formatMonthLabel(d.month),
    Income: Number(d.income || 0),
    Expense: Number(d.expense || 0),
  }));

  if (!chartData.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-500">
        No monthly cashflow data yet.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "#0F172A", fontSize: 12 }}
            axisLine={{ stroke: "#E2E8F0" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v: number) =>
              v >= 1_000_000
                ? `${(v / 1_000_000).toFixed(1)}M`
                : v >= 1_000
                  ? `${Math.round(v / 1_000)}k`
                  : String(v)
            }
            tick={{ fill: "#0F172A", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip
            formatter={(value) => formatCurrency(Number(value ?? 0))}
            contentStyle={{
              backgroundColor: "rgba(255, 255, 255, 0.94)",
              borderColor: "#E2E8F0",
              borderRadius: "12px",
              color: "#0F172A",
              fontSize: "12px",
              backdropFilter: "blur(12px)",
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", color: "#0F172A", paddingTop: "8px" }}
          />
          <Bar dataKey="Income" fill="#1E3A8A" radius={[6, 6, 0, 0]} maxBarSize={28} />
          <Bar dataKey="Expense" fill="#94A3B8" radius={[6, 6, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
