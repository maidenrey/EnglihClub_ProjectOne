"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  LogOut,
  Search,
  Wallet,
} from "lucide-react";
import {
  CashflowBarChart,
  type MonthlyCashflowPoint,
} from "@/components/charts/cashflow-bar-chart";
import { FlutedGlassPanel } from "@/components/ui/fluted-glass-panel";
import { PillButton } from "@/components/ui/pill-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";

interface MemberDueRow {
  memberId: string;
  name: string;
  batch: string;
  period: { id: string; name: string; month: string; dueDate: string };
  amountDue: string;
  paid: string;
  status: "LUNAS" | "SEBAGIAN" | "BELUM_BAYAR" | "DIBEBASKAN";
  isOverdue: boolean;
}

interface RecentExpense {
  trxDate: string;
  amount: string;
  description: string;
  category: { name: string };
}

interface RecapData {
  currentBalance: string;
  totalIncome: string;
  totalExpense: string;
  lastUpdatedAt: string | null;
  monthlyCashflow: MonthlyCashflowPoint[];
  membersStatus: MemberDueRow[];
  recentExpenses: RecentExpense[];
}

export default function MemberRecapPage() {
  const router = useRouter();
  const [data, setData] = useState<RecapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "PAID" | "UNPAID">("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/v1/public/recap");
        if (res.status === 401) {
          router.replace("/");
          return;
        }
        const json = await res.json();
        if (!res.ok || !json.success) {
          if (active) setError(json.error?.message ?? "Failed to load treasury recap.");
          return;
        }
        if (active) setData(json.data);
      } catch {
        if (active) setError("Unable to connect to the server.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const filteredMembers = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.membersStatus.filter((row) => {
      if (filter === "PAID" && row.status !== "LUNAS" && row.status !== "DIBEBASKAN") {
        return false;
      }
      if (filter === "UNPAID" && row.status !== "BELUM_BAYAR" && row.status !== "SEBAGIAN") {
        return false;
      }
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.batch.toLowerCase().includes(q) ||
        row.period.name.toLowerCase().includes(q)
      );
    });
  }, [data, filter, search]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-white text-[#0F172A]">
      {/* Ambient Abstract Deep Navy Orbs */}
      <div
        className="pointer-events-none fixed -left-32 top-1/3 h-96 w-96 rounded-full opacity-10 blur-3xl"
        style={{
          background: "radial-gradient(circle, #1E3A8A 0%, rgba(30,58,138,0) 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -right-32 bottom-10 h-96 w-96 rounded-full opacity-10 blur-3xl"
        style={{
          background: "radial-gradient(circle, #2563EB 0%, rgba(37,99,235,0) 70%)",
        }}
        aria-hidden="true"
      />

      {/* Header Banner with Modern Abstract Blur Glass */}
      <header className="relative overflow-hidden border-b border-slate-200/80">
        <div className="absolute inset-0 opacity-75">
          <FlutedGlassPanel className="h-full w-full" orbPosition="top-right" />
        </div>
        <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
              English Club Treasury
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Treasury & Member Dues Recap
            </h1>
            {data?.lastUpdatedAt ? (
              <p className="mt-1 text-xs text-slate-600">
                Last updated: {formatDate(data.lastUpdatedAt)}
              </p>
            ) : null}
          </div>
          <PillButton variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </PillButton>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-8 px-6 py-8">
        {loading ? (
          <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
            Loading treasury transparency data...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
            {error}
          </div>
        ) : data ? (
          <>
            {/* KPI Cards */}
            <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="ec-glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Current Cash Balance
                  </span>
                  <span className="rounded-full bg-[#1E3A8A] p-2 text-white">
                    <Wallet className="h-4 w-4" />
                  </span>
                </div>
                <p className="tabular-nums mt-3 text-3xl font-bold tracking-tight text-[#0F172A]">
                  {formatCurrency(data.currentBalance)}
                </p>
              </div>

              <div className="ec-glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Income
                  </span>
                  <span className="rounded-full bg-[#DCFCE7] p-2 text-[#14532D]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <p className="tabular-nums mt-3 text-2xl font-bold tracking-tight text-[#14532D]">
                  {formatCurrency(data.totalIncome)}
                </p>
              </div>

              <div className="ec-glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Expenses
                  </span>
                  <span className="rounded-full bg-[#FEE2E2] p-2 text-[#7F1D1D]">
                    <ArrowDownRight className="h-4 w-4" />
                  </span>
                </div>
                <p className="tabular-nums mt-3 text-2xl font-bold tracking-tight text-[#7F1D1D]">
                  {formatCurrency(data.totalExpense)}
                </p>
              </div>
            </section>

            {/* Cashflow Chart */}
            <section className="ec-glass-card rounded-2xl p-6">
              <div className="mb-4">
                <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                  12-Month Cashflow
                </h2>
                <p className="text-xs text-slate-500">
                  Monthly comparison of total organizational inflows and outflows.
                </p>
              </div>
              <CashflowBarChart data={data.monthlyCashflow} />
            </section>

            {/* Member Dues Status Table */}
            <section className="ec-glass-card rounded-2xl p-6">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    Member Dues Status
                  </h2>
                  <p className="text-xs text-slate-500">
                    Payment status per billing period.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      ["ALL", "All"],
                      ["PAID", "Paid"],
                      ["UNPAID", "Unpaid"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilter(key)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                        filter === key
                          ? "bg-[#1E3A8A] text-white"
                          : "border border-slate-200 bg-white/80 text-[#0F172A] hover:border-[#1E3A8A]/40"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search name / batch..."
                      className="rounded-full border border-slate-200 bg-white/90 py-1.5 pl-8 pr-3.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pr-4">Member</th>
                      <th className="py-3 pr-4">Batch</th>
                      <th className="py-3 pr-4">Period</th>
                      <th className="py-3 pr-4 text-right">Amount Due</th>
                      <th className="py-3 pr-4 text-right">Paid</th>
                      <th className="py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredMembers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                          No matching dues records found.
                        </td>
                      </tr>
                    ) : (
                      filteredMembers.map((row) => (
                        <tr key={`${row.memberId}-${row.period.id}`} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 font-medium text-[#0F172A]">
                            {row.name}
                          </td>
                          <td className="py-3 pr-4 text-slate-600">{row.batch}</td>
                          <td className="py-3 pr-4 text-slate-700">{row.period.name}</td>
                          <td className="tabular-nums py-3 pr-4 text-right">
                            {formatCurrency(row.amountDue)}
                          </td>
                          <td className="tabular-nums py-3 pr-4 text-right">
                            {formatCurrency(row.paid)}
                          </td>
                          <td className="py-3 text-right">
                            <StatusBadge status={row.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent Sanitized Expenses */}
            <section className="ec-glass-card rounded-2xl p-6">
              <div className="mb-4">
                <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                  Recent Expenses Summary
                </h2>
                <p className="text-xs text-slate-500">
                  Latest 10 expenses (sensitive details are hidden from public view).
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pr-4">Date</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 pr-4">Description</th>
                      <th className="py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentExpenses.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-xs text-slate-500">
                          No expenses recorded yet.
                        </td>
                      </tr>
                    ) : (
                      data.recentExpenses.map((exp, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 text-xs text-slate-500">
                            {formatDate(exp.trxDate, false)}
                          </td>
                          <td className="py-3 pr-4 font-medium">{exp.category.name}</td>
                          <td className="py-3 pr-4 text-slate-700">{exp.description}</td>
                          <td className="tabular-nums py-3 text-right font-semibold text-[#7F1D1D]">
                            {formatCurrency(exp.amount)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
