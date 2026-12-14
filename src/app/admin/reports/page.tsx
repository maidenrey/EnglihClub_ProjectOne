"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BookLock, Download, FileSpreadsheet } from "lucide-react";
import { useAdminUser } from "@/components/layout/admin-context";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { PillButton } from "@/components/ui/pill-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";

interface ClosingItem {
  id: string;
  title: string;
  periodStart: string;
  periodEnd: string;
  systemBalance: string;
  actualBalance: string;
  difference: string;
  isRevised: boolean;
  lastEditedAt: string | null;
  closedAt: string;
  closer: { id: string; name: string };
}

export default function AdminReportsPage() {
  const user = useAdminUser();
  const isTreasurer = user.role === "TREASURER";

  const [closings, setClosings] = useState<ClosingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [periodStart, setPeriodStart] = useState(() =>
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .slice(0, 10),
  );
  const [periodEnd, setPeriodEnd] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [actualBalance, setActualBalance] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadClosings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/closings");
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Failed to load book closing history.");
        return;
      }
      setClosings(json.data ?? []);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClosings();
  }, [loadClosings]);

  async function handleCloseBook(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/closings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          periodStart: new Date(`${periodStart}T00:00:00+07:00`).toISOString(),
          periodEnd: new Date(`${periodEnd}T23:59:59+07:00`).toISOString(),
          actualBalance,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.error?.message ?? "Failed to execute book closing.");
        return;
      }
      setModalOpen(false);
      setTitle("");
      setActualBalance("");
      await loadClosings();
    } catch {
      setFormError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Accountability"
        title="Reports & Book Closing"
        description="Export PDF/Excel accountability reports and manage manual book closings. Any post-closing edit automatically flags the period as Revised."
        actions={
          <>
            <a
              href="/api/v1/admin/reports/xlsx"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/85 backdrop-blur-md px-4 py-2 text-xs font-medium text-[#0F172A] hover:border-[#1E3A8A]/40"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Download XLSX
            </a>
            <a
              href="/api/v1/admin/reports/pdf"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/85 backdrop-blur-md px-4 py-2 text-xs font-medium text-[#0F172A] hover:border-[#1E3A8A]/40"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </a>
            {isTreasurer ? (
              <PillButton
                onClick={() => {
                  setFormError(null);
                  setModalOpen(true);
                }}
              >
                <BookLock className="h-4 w-4" />
                Close Book Now
              </PillButton>
            ) : null}
          </>
        }
      />

      {loading ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading book closing history...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-[#7F1D1D]">
          {error}
        </div>
      ) : (
        <section className="ec-glass-card rounded-2xl p-6">
          <h2 className="mb-4 font-display text-lg font-semibold text-[#0F172A]">
            Book Closing History
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Title & Period</th>
                  <th className="py-3 pr-4 text-right">System Balance</th>
                  <th className="py-3 pr-4 text-right">Actual Balance</th>
                  <th className="py-3 pr-4 text-right">Difference</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Closed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {closings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-slate-500">
                      No book closings recorded yet.
                    </td>
                  </tr>
                ) : (
                  closings.map((c) => (
                    <tr key={c.id} className="hover:bg-white/90">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#0F172A]">{c.title}</p>
                        <p className="text-xs text-slate-500">
                          {formatDate(c.periodStart, false)} –{" "}
                          {formatDate(c.periodEnd, false)}
                        </p>
                      </td>
                      <td className="tabular-nums py-3 pr-4 text-right">
                        {formatCurrency(c.systemBalance)}
                      </td>
                      <td className="tabular-nums py-3 pr-4 text-right">
                        {formatCurrency(c.actualBalance)}
                      </td>
                      <td
                        className={`tabular-nums py-3 pr-4 text-right font-semibold ${
                          Number(c.difference) === 0
                            ? "text-[#14532D]"
                            : "text-[#78350F]"
                        }`}
                      >
                        {formatCurrency(c.difference)}
                      </td>
                      <td className="py-3 pr-4">
                        {c.isRevised ? (
                          <div>
                            <StatusBadge status="REVISED" />
                            {c.lastEditedAt ? (
                              <p className="mt-0.5 text-[10px] text-[#78350F]">
                                Edited: {formatDate(c.lastEditedAt)}
                              </p>
                            ) : null}
                          </div>
                        ) : (
                          <StatusBadge status="CLOSED" />
                        )}
                      </td>
                      <td className="py-3 text-xs text-slate-600">
                        <p className="font-medium text-[#0F172A]">{c.closer.name}</p>
                        <p>{formatDate(c.closedAt)}</p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Manual Book Closing"
        subtitle="The system records the current system balance and compares it against the actual physical/bank balance."
      >
        <form onSubmit={handleCloseBook} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Closing Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q4 2026 Book Closing"
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Period Start
              </label>
              <input
                type="date"
                required
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Period End
              </label>
              <input
                type="date"
                required
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Actual Balance (Cash + Bank)
            </label>
            <CurrencyInput value={actualBalance} onChange={setActualBalance} required />
          </div>
          {formError ? (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-[#7F1D1D]">
              {formError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2 pt-2">
            <PillButton type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </PillButton>
            <PillButton type="submit" disabled={submitting}>
              {submitting ? "Processing..." : "Execute Closing"}
            </PillButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
