"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Ban, Eye, FileText, Pencil, Plus, Upload } from "lucide-react";
import { useAdminUser } from "@/components/layout/admin-context";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { PillButton } from "@/components/ui/pill-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";

interface Category {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
  isActive: boolean;
}

interface ExpenseItem {
  id: string;
  trxDate: string;
  amount: string;
  description: string;
  evidenceUrl: string;
  evidenceMime: string;
  evidenceSize: number;
  voidedAt: string | null;
  voidReason: string | null;
  category: { id: string; name: string };
  creator: { id: string; name: string };
}

export default function AdminExpensesPage() {
  const user = useAdminUser();
  const isTreasurer = user.role === "TREASURER";

  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseItem | null>(null);
  const [trxDate, setTrxDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [previewItem, setPreviewItem] = useState<ExpenseItem | null>(null);
  const [voidTarget, setVoidTarget] = useState<ExpenseItem | null>(null);
  const [voidReason, setVoidReason] = useState("");
  const [voidError, setVoidError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [expRes, catRes] = await Promise.all([
        fetch("/api/v1/admin/expenses?page=1&pageSize=50"),
        fetch("/api/v1/admin/categories"),
      ]);
      const [expJson, catJson] = await Promise.all([expRes.json(), catRes.json()]);
      if (!expRes.ok || !expJson.success) {
        setError(expJson.error?.message ?? "Failed to load expenses.");
        return;
      }
      setExpenses(expJson.data?.items ?? []);
      const expCats: Category[] = (catJson.data ?? []).filter(
        (c: Category) => c.type === "EXPENSE" && c.isActive,
      );
      setCategories(expCats);
      if (expCats.length && !categoryId) setCategoryId(expCats[0].id);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openCreate() {
    setEditing(null);
    setTrxDate(new Date().toISOString().slice(0, 10));
    setAmount("");
    setDescription("");
    setEvidenceFile(null);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(item: ExpenseItem) {
    setEditing(item);
    setTrxDate(item.trxDate.slice(0, 10));
    setAmount(item.amount);
    setCategoryId(item.category.id);
    setDescription(item.description);
    setEvidenceFile(null);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!editing && !evidenceFile) {
      setFormError("Receipt/evidence file (JPG, PNG, or PDF, max 5MB) is required.");
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      if (editing) form.append("id", editing.id);
      form.append("trxDate", new Date(`${trxDate}T12:00:00+07:00`).toISOString());
      form.append("amount", amount);
      form.append("categoryId", categoryId);
      form.append("description", description.trim());
      if (evidenceFile) form.append("evidence", evidenceFile);

      const res = await fetch("/api/v1/admin/expenses", {
        method: editing ? "PATCH" : "POST",
        body: form,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.error?.message ?? "Failed to save expense.");
        return;
      }
      setModalOpen(false);
      await loadData();
    } catch {
      setFormError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVoid(e: FormEvent) {
    e.preventDefault();
    if (!voidTarget) return;
    setVoidError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/admin/transactions/expense/${voidTarget.id}/void`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: voidReason.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setVoidError(json.error?.message ?? "Failed to void expense.");
        return;
      }
      setVoidTarget(null);
      setVoidReason("");
      await loadData();
    } catch {
      setVoidError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Cash Outflows"
        title="Expenses & Receipt Evidence"
        description="Every expense requires an uploaded receipt or invoice (JPG, PNG, or PDF, max 5MB)."
        actions={
          isTreasurer ? (
            <PillButton onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Record Expense
            </PillButton>
          ) : null
        }
      />

      {loading ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading expense records...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-[#7F1D1D]">
          {error}
        </div>
      ) : (
        <section className="ec-glass-card rounded-2xl p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Description</th>
                  <th className="py-3 pr-4">Receipt</th>
                  <th className="py-3 pr-4 text-right">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  {isTreasurer ? <th className="py-3 text-right">Actions</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={isTreasurer ? 7 : 6} className="py-10 text-center text-xs text-slate-500">
                      No expense records yet.
                    </td>
                  </tr>
                ) : (
                  expenses.map((item) => (
                    <tr
                      key={item.id}
                      className={item.voidedAt ? "bg-red-50/50 opacity-70" : "hover:bg-white/90"}
                    >
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {formatDate(item.trxDate, false)}
                      </td>
                      <td className="py-3 pr-4 font-medium">{item.category.name}</td>
                      <td className="py-3 pr-4">
                        <p>{item.description}</p>
                        {item.voidReason ? (
                          <p className="mt-0.5 text-xs text-[#7F1D1D]">
                            Void reason: {item.voidReason}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-medium text-[#0F172A] hover:border-[#1E3A8A] hover:text-[#1E3A8A]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Receipt
                        </button>
                      </td>
                      <td className="tabular-nums py-3 pr-4 text-right font-semibold text-[#7F1D1D]">
                        {formatCurrency(item.amount)}
                      </td>
                      <td className="py-3 pr-4">
                        {item.voidedAt ? (
                          <StatusBadge status="VOIDED" />
                        ) : (
                          <StatusBadge status="EXPENSE" customLabel="Valid" />
                        )}
                      </td>
                      {isTreasurer ? (
                        <td className="py-3 text-right">
                          {!item.voidedAt ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEdit(item)}
                                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/60 hover:text-[#0F172A]"
                                title="Edit expense"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setVoidTarget(item);
                                  setVoidReason("");
                                  setVoidError(null);
                                }}
                                className="rounded-lg p-1.5 text-[#7F1D1D]/80 hover:bg-red-50 hover:text-[#7F1D1D]"
                                title="Void expense"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            </div>
                          ) : null}
                        </td>
                      ) : null}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Expense" : "Record New Expense"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Transaction Date
              </label>
              <input
                type="date"
                required
                value={trxDate}
                onChange={(e) => setTrxDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Category
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Amount
            </label>
            <CurrencyInput value={amount} onChange={setAmount} required />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Description
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Event banner printing & meeting refreshments"
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Receipt / Evidence {editing ? "(Optional when editing)" : "(Required)"}
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#1E3A8A]/40 bg-white/90 px-4 py-4 text-xs font-medium text-[#0F172A] hover:bg-white/85">
              <Upload className="h-4 w-4 text-[#1E3A8A]" />
              <span>
                {evidenceFile
                  ? `${evidenceFile.name} (${Math.round(evidenceFile.size / 1024)} KB)`
                  : "Choose JPG, PNG, or PDF file (max 5MB)"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                className="hidden"
                onChange={(e) => setEvidenceFile(e.target.files?.[0] ?? null)}
              />
            </label>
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
              {submitting ? "Uploading..." : "Save Expense"}
            </PillButton>
          </div>
        </form>
      </Modal>

      {/* Receipt Preview Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title="Receipt Evidence Preview"
        subtitle={previewItem ? `${previewItem.description} — ${formatCurrency(previewItem.amount)}` : undefined}
        maxWidthClass="max-w-2xl"
      >
        {previewItem ? (
          <div className="space-y-4">
            {previewItem.evidenceMime === "application/pdf" ? (
              <div className="space-y-3">
                <iframe
                  src={previewItem.evidenceUrl}
                  title="PDF Receipt Evidence"
                  className="h-[60vh] w-full rounded-xl border border-slate-200 bg-white"
                />
                <a
                  href={previewItem.evidenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] underline"
                >
                  <FileText className="h-4 w-4" />
                  Open PDF in new tab
                </a>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewItem.evidenceUrl}
                alt={previewItem.description}
                className="max-h-[65vh] w-full rounded-xl border border-slate-200 bg-white object-contain"
              />
            )}
          </div>
        ) : null}
      </Modal>

      {/* Void Modal */}
      <Modal
        open={Boolean(voidTarget)}
        onClose={() => setVoidTarget(null)}
        title="Void Expense Transaction"
        subtitle="Voided expenses are excluded from cash balance and any overlapping closed periods are marked Revised."
      >
        <form onSubmit={handleVoid} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Void Reason (Required)
            </label>
            <textarea
              required
              rows={3}
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
              placeholder="Explain why this expense is being voided..."
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
          {voidError ? (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-[#7F1D1D]">
              {voidError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <PillButton type="button" variant="outline" onClick={() => setVoidTarget(null)}>
              Cancel
            </PillButton>
            <PillButton type="submit" variant="danger" disabled={submitting}>
              {submitting ? "Processing..." : "Confirm Void"}
            </PillButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
