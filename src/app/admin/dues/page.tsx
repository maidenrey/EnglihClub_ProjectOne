"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CalendarPlus, Search } from "lucide-react";
import { useAdminUser } from "@/components/layout/admin-context";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { PillButton } from "@/components/ui/pill-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";

interface DueRow {
  id: string;
  amountDue: string;
  paid: string;
  isExempt: boolean;
  status: "LUNAS" | "SEBAGIAN" | "BELUM_BAYAR" | "DIBEBASKAN";
  member: { id: string; idAnggota: string; name: string; batch: string };
}

interface DuesPeriod {
  id: string;
  name: string;
  month: string;
  amount: string;
  dueDate: string;
  dues: DueRow[];
}

export default function AdminDuesPage() {
  const user = useAdminUser();
  const isTreasurer = user.role === "TREASURER";

  const [periods, setPeriods] = useState<DuesPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [amount, setAmount] = useState("25000");
  const [dueDate, setDueDate] = useState(() =>
    new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10),
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadPeriods = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/periods?page=1&pageSize=50");
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Failed to load dues periods.");
        return;
      }
      const items: DuesPeriod[] = json.data?.items ?? [];
      setPeriods(items);
      if (items.length && !selectedPeriodId) {
        setSelectedPeriodId(items[0].id);
      }
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }, [selectedPeriodId]);

  useEffect(() => {
    loadPeriods();
  }, [loadPeriods]);

  async function handleCreatePeriod(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/periods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          month,
          amount,
          dueDate: new Date(`${dueDate}T23:59:59+07:00`).toISOString(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.error?.message ?? "Failed to create dues period.");
        return;
      }
      setModalOpen(false);
      setName("");
      await loadPeriods();
      if (json.data?.id) setSelectedPeriodId(json.data.id);
    } catch {
      setFormError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  const activePeriod = periods.find((p) => p.id === selectedPeriodId) ?? periods[0];
  const filteredDues = (activePeriod?.dues ?? []).filter((due) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      due.member.name.toLowerCase().includes(q) ||
      due.member.idAnggota.toLowerCase().includes(q) ||
      due.member.batch.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <PageHeader
        eyebrow="Dues Management"
        title="Dues Periods & Payment Matrix"
        description="Manage monthly billing periods and monitor each member's payment status."
        actions={
          isTreasurer ? (
            <PillButton onClick={() => setModalOpen(true)}>
              <CalendarPlus className="h-4 w-4" />
              New Dues Period
            </PillButton>
          ) : null
        }
      />

      {loading ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading dues periods...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-[#7F1D1D]">
          {error}
        </div>
      ) : periods.length === 0 ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          No dues periods yet.{" "}
          {isTreasurer ? 'Click "New Dues Period" to auto-generate member dues.' : ""}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Period Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {periods.map((period) => (
              <button
                key={period.id}
                type="button"
                onClick={() => setSelectedPeriodId(period.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activePeriod?.id === period.id
                    ? "bg-[#1E3A8A] text-white"
                    : "border border-slate-200 bg-white/85 backdrop-blur-md text-[#0F172A] hover:border-[#1E3A8A]/40"
                }`}
              >
                {period.name} ({period.month})
              </button>
            ))}
          </div>

          {activePeriod ? (
            <section className="ec-glass-card rounded-2xl p-6">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    {activePeriod.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Default amount: {formatCurrency(activePeriod.amount)} · Due
                    date: {formatDate(activePeriod.dueDate, false)}
                  </p>
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search member / ID..."
                    className="rounded-full border border-slate-200 bg-white/90 py-1.5 pl-8 pr-4 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pr-4">Member ID</th>
                      <th className="py-3 pr-4">Name</th>
                      <th className="py-3 pr-4">Batch</th>
                      <th className="py-3 pr-4 text-right">Amount Due</th>
                      <th className="py-3 pr-4 text-right">Paid</th>
                      <th className="py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDues.map((due) => (
                      <tr key={due.id} className="hover:bg-white/90">
                        <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                          {due.member.idAnggota}
                        </td>
                        <td className="py-3 pr-4 font-medium">{due.member.name}</td>
                        <td className="py-3 pr-4 text-slate-600">{due.member.batch}</td>
                        <td className="tabular-nums py-3 pr-4 text-right">
                          {formatCurrency(due.amountDue)}
                        </td>
                        <td className="tabular-nums py-3 pr-4 text-right">
                          {formatCurrency(due.paid)}
                        </td>
                        <td className="py-3 text-right">
                          <StatusBadge status={due.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Dues Period"
        subtitle="Dues rows will be automatically generated for all ACTIVE members."
      >
        <form onSubmit={handleCreatePeriod} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Period Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. December 2026 Dues"
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Month (YYYY-MM)
              </label>
              <input
                type="month"
                required
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Due Date
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Default Dues Amount
            </label>
            <CurrencyInput value={amount} onChange={setAmount} required />
          </div>
          {formError ? (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-[#7F1D1D]">
              {formError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2 pt-2">
            <PillButton
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </PillButton>
            <PillButton type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save Period"}
            </PillButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
