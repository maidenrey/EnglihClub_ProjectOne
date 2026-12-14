"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Ban, Pencil, Plus } from "lucide-react";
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

interface UnpaidDueOption {
  dueId: string;
  label: string;
  remaining: number;
}

interface IncomeItem {
  id: string;
  type: "OPENING" | "INCOME";
  trxDate: string;
  amount: string;
  method: "CASH" | "TRANSFER";
  description: string;
  voidedAt: string | null;
  voidReason: string | null;
  category: { id: string; name: string };
  creator: { id: string; name: string };
  allocations: {
    id: string;
    amount: string;
    due: {
      member: { idAnggota: string; name: string };
      period: { month: string; name: string };
    };
  }[];
}

export default function AdminIncomePage() {
  const user = useAdminUser();
  const isTreasurer = user.role === "TREASURER";

  const [incomes, setIncomes] = useState<IncomeItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dueOptions, setDueOptions] = useState<UnpaidDueOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<IncomeItem | null>(null);
  const [type, setType] = useState<"INCOME" | "OPENING">("INCOME");
  const [trxDate, setTrxDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [method, setMethod] = useState<"CASH" | "TRANSFER">("CASH");
  const [description, setDescription] = useState("");
  const [selectedDueId, setSelectedDueId] = useState("");
  const [allocAmount, setAllocAmount] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [voidTarget, setVoidTarget] = useState<IncomeItem | null>(null);
  const [voidReason, setVoidReason] = useState("");
  const [voidError, setVoidError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [incRes, catRes, perRes] = await Promise.all([
        fetch("/api/v1/admin/incomes?page=1&pageSize=50"),
        fetch("/api/v1/admin/categories"),
        fetch("/api/v1/admin/periods?page=1&pageSize=20"),
      ]);
      const [incJson, catJson, perJson] = await Promise.all([
        incRes.json(),
        catRes.json(),
        perRes.json(),
      ]);
      if (!incRes.ok || !incJson.success) {
        setError(incJson.error?.message ?? "Failed to load income records.");
        return;
      }
      setIncomes(incJson.data?.items ?? []);
      const incomeCats: Category[] = (catJson.data ?? []).filter(
        (c: Category) => c.type === "INCOME" && c.isActive,
      );
      setCategories(incomeCats);
      if (incomeCats.length && !categoryId) setCategoryId(incomeCats[0].id);

      const opts: UnpaidDueOption[] = [];
      for (const period of perJson.data?.items ?? []) {
        for (const due of period.dues ?? []) {
          if (due.isExempt) continue;
          const rem = Number(due.amountDue) - Number(due.paid);
          if (rem > 0) {
            opts.push({
              dueId: due.id,
              label: `${due.member.name} (${due.member.idAnggota}) — ${period.name} (Remaining ${formatCurrency(rem)})`,
              remaining: rem,
            });
          }
        }
      }
      setDueOptions(opts);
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
    setType("INCOME");
    setTrxDate(new Date().toISOString().slice(0, 10));
    setAmount("");
    setMethod("CASH");
    setDescription("");
    setSelectedDueId("");
    setAllocAmount("");
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(item: IncomeItem) {
    setEditing(item);
    setType(item.type);
    setTrxDate(item.trxDate.slice(0, 10));
    setAmount(item.amount);
    setCategoryId(item.category.id);
    setMethod(item.method);
    setDescription(item.description);
    setSelectedDueId("");
    setAllocAmount("");
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const isoDate = new Date(`${trxDate}T12:00:00+07:00`).toISOString();
      const payload = editing
        ? {
            id: editing.id,
            trxDate: isoDate,
            amount,
            categoryId,
            method,
            description: description.trim(),
          }
        : {
            type,
            trxDate: isoDate,
            amount,
            categoryId,
            method,
            description: description.trim(),
            allocations:
              selectedDueId && allocAmount
                ? [{ dueId: selectedDueId, amount: allocAmount }]
                : undefined,
          };

      const res = await fetch("/api/v1/admin/incomes", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.error?.message ?? "Failed to save income.");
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
      const res = await fetch(`/api/v1/admin/transactions/income/${voidTarget.id}/void`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: voidReason.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setVoidError(json.error?.message ?? "Failed to void transaction.");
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
        eyebrow="Cash Inflows"
        title="Income & Dues Allocation"
        description="Record cash inflows, opening balances, and allocate payments to member dues."
        actions={
          isTreasurer ? (
            <PillButton onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Record Income
            </PillButton>
          ) : null
        }
      />

      {loading ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading income records...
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
                  <th className="py-3 pr-4">Category & Method</th>
                  <th className="py-3 pr-4">Description / Allocation</th>
                  <th className="py-3 pr-4 text-right">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  {isTreasurer ? <th className="py-3 text-right">Actions</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {incomes.length === 0 ? (
                  <tr>
                    <td colSpan={isTreasurer ? 6 : 5} className="py-10 text-center text-xs text-slate-500">
                      No income records yet.
                    </td>
                  </tr>
                ) : (
                  incomes.map((item) => (
                    <tr
                      key={item.id}
                      className={item.voidedAt ? "bg-red-50/50 opacity-70" : "hover:bg-white/90"}
                    >
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {formatDate(item.trxDate, false)}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#0F172A]">{item.category.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.method} · {item.type === "OPENING" ? "Opening Balance" : "Income"}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="text-[#0F172A]">{item.description}</p>
                        {item.allocations.length > 0 ? (
                          <p className="mt-0.5 text-xs text-[#1E3A8A]">
                            Allocated:{" "}
                            {item.allocations
                              .map((a) => `${a.due.member.name} (${a.due.period.month})`)
                              .join(", ")}
                          </p>
                        ) : null}
                        {item.voidReason ? (
                          <p className="mt-0.5 text-xs text-[#7F1D1D]">
                            Void reason: {item.voidReason}
                          </p>
                        ) : null}
                      </td>
                      <td className="tabular-nums py-3 pr-4 text-right font-semibold text-[#14532D]">
                        {formatCurrency(item.amount)}
                      </td>
                      <td className="py-3 pr-4">
                        {item.voidedAt ? (
                          <StatusBadge status="VOIDED" />
                        ) : (
                          <StatusBadge status="INCOME" customLabel="Valid" />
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
                                title="Edit income"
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
                                title="Void income"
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
        title={editing ? "Edit Income" : "Record New Income"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editing ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as "INCOME" | "OPENING")}
                  className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                >
                  <option value="INCOME">Regular Income</option>
                  <option value="OPENING">Opening Balance</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Method
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as "CASH" | "TRANSFER")}
                  className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                >
                  <option value="CASH">Cash</option>
                  <option value="TRANSFER">Bank Transfer</option>
                </select>
              </div>
            </div>
          ) : null}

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
              placeholder="e.g. Monthly dues payment for December"
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          {!editing && dueOptions.length > 0 ? (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white/90 p-3.5">
              <p className="text-xs font-semibold text-[#0F172A]">
                Allocate to Member Dues (Optional)
              </p>
              <select
                value={selectedDueId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedDueId(id);
                  const found = dueOptions.find((o) => o.dueId === id);
                  if (found && !allocAmount) setAllocAmount(String(found.remaining));
                }}
                className="w-full rounded-lg border border-slate-200 bg-white/85 px-3 py-2 text-xs text-[#0F172A] backdrop-blur-md focus:border-[#1E3A8A] focus:outline-none"
              >
                <option value="">-- Do not allocate to dues --</option>
                {dueOptions.map((opt) => (
                  <option key={opt.dueId} value={opt.dueId}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {selectedDueId ? (
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    Allocation Amount
                  </label>
                  <CurrencyInput value={allocAmount} onChange={setAllocAmount} />
                </div>
              ) : null}
            </div>
          ) : null}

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
              {submitting ? "Saving..." : "Save"}
            </PillButton>
          </div>
        </form>
      </Modal>

      {/* Void Modal */}
      <Modal
        open={Boolean(voidTarget)}
        onClose={() => setVoidTarget(null)}
        title="Void Income Transaction"
        subtitle="Transactions are never permanently deleted; voiding excludes them from cash balance."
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
              placeholder="Explain why this transaction is being voided..."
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
