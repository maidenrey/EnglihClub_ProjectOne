"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  MessageSquarePlus,
  Users,
  Wallet,
} from "lucide-react";
import {
  CashflowBarChart,
  type MonthlyCashflowPoint,
} from "@/components/charts/cashflow-bar-chart";
import { useAdminUser } from "@/components/layout/admin-context";
import { PageHeader } from "@/components/ui/page-header";
import { PillButton } from "@/components/ui/pill-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";

interface DashboardData {
  currentBalance: string;
  todayIncome: string;
  todayExpense: string;
  todayTransactionCount: number;
  activeMembers: number;
  pendingProposals: number;
  overdueMembers: {
    member: { name: string; batch: string; idAnggota: string };
    period: { name: string; month: string; dueDate: string };
    amountDue: string;
    paid: string;
    remaining: string;
  }[];
  recentTransactions: {
    id: string;
    kind: "INCOME" | "EXPENSE";
    trxDate: string;
    amount: string;
    description: string;
    category: { name: string };
  }[];
}

export default function AdminDashboardPage() {
  const user = useAdminUser();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [cashflow, setCashflow] = useState<MonthlyCashflowPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [dashRes, recapRes] = await Promise.all([
          fetch("/api/v1/admin/dashboard"),
          fetch("/api/v1/public/recap"),
        ]);
        const dashJson = await dashRes.json();
        const recapJson = await recapRes.json();
        if (!dashRes.ok || !dashJson.success) {
          if (active) setError(dashJson.error?.message ?? "Failed to load dashboard.");
          return;
        }
        if (active) {
          setDashboard(dashJson.data);
          if (recapRes.ok && recapJson.success) {
            setCashflow(recapJson.data.monthlyCashflow ?? []);
          }
        }
      } catch {
        if (active) setError("Unable to reach the server.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow={user.role === "TREASURER" ? "Treasurer Panel" : "BPU Oversight Panel"}
        title="Financial Overview"
        description="Monitor real-time cash balance, transaction activity, overdue dues, and BPU proposals."
        actions={
          user.role === "TREASURER" ? (
            <>
              <Link href="/admin/income">
                <PillButton size="sm" variant="outline">
                  + Record Income
                </PillButton>
              </Link>
              <Link href="/admin/expenses">
                <PillButton size="sm">+ Record Expense</PillButton>
              </Link>
            </>
          ) : (
            <Link href="/admin/proposals">
              <PillButton size="sm">+ Submit BPU Proposal</PillButton>
            </Link>
          )
        }
      />

      {loading ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading treasury overview...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-[#7F1D1D]">
          {error}
        </div>
      ) : dashboard ? (
        <div className="space-y-6">
          {/* KPI Grid */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="ec-glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Current Balance</span>
                <Wallet className="h-4 w-4 text-[#0F172A]" />
              </div>
              <p className="tabular-nums mt-3 text-2xl font-bold text-[#0F172A]">
                {formatCurrency(dashboard.currentBalance)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {dashboard.todayTransactionCount} transactions today
              </p>
            </div>

            <div className="ec-glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Today&apos;s Income</span>
                <ArrowUpRight className="h-4 w-4 text-[#14532D]" />
              </div>
              <p className="tabular-nums mt-3 text-2xl font-bold text-[#14532D]">
                {formatCurrency(dashboard.todayIncome)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Today&apos;s expenses: {formatCurrency(dashboard.todayExpense)}
              </p>
            </div>

            <div className="ec-glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Active Members</span>
                <Users className="h-4 w-4 text-[#1E3A8A]" />
              </div>
              <p className="tabular-nums mt-3 text-2xl font-bold text-[#0F172A]">
                {dashboard.activeMembers}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Registered in member directory
              </p>
            </div>

            <Link
              href="/admin/proposals"
              className="ec-glass-card block rounded-2xl p-5 transition hover:border-[#1E3A8A]/40 hover:bg-white/90"
            >
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Pending Proposals</span>
                <MessageSquarePlus className="h-4 w-4 text-[#78350F]" />
              </div>
              <p className="tabular-nums mt-3 text-2xl font-bold text-[#78350F]">
                {dashboard.pendingProposals}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Awaiting Treasurer review
              </p>
            </Link>
          </section>

          {/* Chart */}
          <section className="ec-glass-card rounded-2xl p-6">
            <h2 className="mb-1 font-display text-lg font-semibold text-[#0F172A]">
              12-Month Cashflow
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Monthly income and expense chart (excluding voided transactions).
            </p>
            <CashflowBarChart data={cashflow} />
          </section>

          {/* Two columns: Overdue & Recent Transactions */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Overdue Members */}
            <div className="ec-glass-card rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    Top Overdue Dues
                  </h2>
                  <p className="text-xs text-slate-500">
                    Unpaid or partial dues past their due date.
                  </p>
                </div>
                <AlertCircle className="h-5 w-5 text-[#7F1D1D]" />
              </div>

              {dashboard.overdueMembers.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  No overdue dues found.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {dashboard.overdueMembers.map((item, idx) => (
                    <div
                      key={`${item.member.idAnggota}-${item.period.month}-${idx}`}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#0F172A]">
                          {item.member.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.member.idAnggota} · {item.period.name}
                        </p>
                      </div>
                      <span className="tabular-nums font-semibold text-[#7F1D1D]">
                        {formatCurrency(item.remaining)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Transactions */}
            <div className="ec-glass-card rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    Recent Transactions
                  </h2>
                  <p className="text-xs text-slate-500">
                    Latest 10 income and expense entries.
                  </p>
                </div>
                <ArrowDownRight className="h-5 w-5 text-[#1E3A8A]" />
              </div>

              {dashboard.recentTransactions.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  No transactions recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {dashboard.recentTransactions.map((trx) => (
                    <div
                      key={`${trx.kind}-${trx.id}`}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={trx.kind} />
                          <span className="truncate font-medium text-[#0F172A]">
                            {trx.category.name}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {trx.description} · {formatDate(trx.trxDate, false)}
                        </p>
                      </div>
                      <span
                        className={`tabular-nums shrink-0 font-semibold ${
                          trx.kind === "INCOME" ? "text-[#14532D]" : "text-[#7F1D1D]"
                        }`}
                      >
                        {trx.kind === "INCOME" ? "+" : "-"}
                        {formatCurrency(trx.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
