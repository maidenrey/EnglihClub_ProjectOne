"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, MessageSquarePlus, XCircle } from "lucide-react";
import { useAdminUser } from "@/components/layout/admin-context";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { PillButton } from "@/components/ui/pill-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";

interface ProposalItem {
  id: string;
  type: "EXPENSE" | "CORRECTION";
  title: string;
  description: string;
  amount: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewNote: string | null;
  createdAt: string;
  proposer: { id: string; name: string; email: string; role: string };
  reviewer: { id: string; name: string } | null;
}

export default function AdminProposalsPage() {
  const user = useAdminUser();
  const isTreasurer = user.role === "TREASURER";

  const [proposals, setProposals] = useState<ProposalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [type, setType] = useState<"EXPENSE" | "CORRECTION">("EXPENSE");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [reviewTarget, setReviewTarget] = useState<{
    item: ProposalItem;
    status: "APPROVED" | "REJECTED";
  } | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);

  const loadProposals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/proposals");
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Failed to load proposals.");
        return;
      }
      setProposals(json.data ?? []);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProposals();
  }, [loadProposals]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          title: title.trim(),
          description: description.trim(),
          amount: amount ? amount : null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.error?.message ?? "Failed to submit proposal.");
        return;
      }
      setCreateOpen(false);
      setTitle("");
      setDescription("");
      setAmount("");
      await loadProposals();
    } catch {
      setFormError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReview(e: FormEvent) {
    e.preventDefault();
    if (!reviewTarget) return;
    setReviewError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/proposals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: reviewTarget.item.id,
          status: reviewTarget.status,
          reviewNote: reviewNote.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setReviewError(json.error?.message ?? "Failed to submit review.");
        return;
      }
      setReviewTarget(null);
      setReviewNote("");
      await loadProposals();
    } catch {
      setReviewError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Oversight & Requests"
        title="BPU Proposals & Approval Queue"
        description="BPU can submit expense or data correction proposals; the Treasurer reviews and approves or rejects them."
        actions={
          <PillButton
            onClick={() => {
              setFormError(null);
              setCreateOpen(true);
            }}
          >
            <MessageSquarePlus className="h-4 w-4" />
            Submit Proposal
          </PillButton>
        }
      />

      {loading ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading proposals...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-[#7F1D1D]">
          {error}
        </div>
      ) : proposals.length === 0 ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          No proposals submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {proposals.map((item) => (
            <article
              key={item.id}
              className="ec-glass-card rounded-2xl p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.status} />
                    <span className="rounded-full border border-slate-200 bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F172A]">
                      {item.type === "EXPENSE" ? "Expense Proposal" : "Data Correction"}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    {item.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-700">
                    {item.description}
                  </p>
                  <p className="text-xs text-slate-500">
                    Proposed by: <strong className="text-[#0F172A]">{item.proposer.name}</strong> (
                    {item.proposer.role})
                  </p>
                  {item.reviewNote ? (
                    <div className="mt-2 rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2 text-xs text-slate-700">
                      <strong>Treasurer Note ({item.reviewer?.name ?? "Treasurer"}):</strong>{" "}
                      {item.reviewNote}
                    </div>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                  {item.amount ? (
                    <span className="tabular-nums text-lg font-bold text-[#0F172A]">
                      {formatCurrency(item.amount)}
                    </span>
                  ) : null}

                  {isTreasurer && item.status === "PENDING" ? (
                    <div className="flex items-center gap-2">
                      <PillButton
                        size="sm"
                        onClick={() => {
                          setReviewTarget({ item, status: "APPROVED" });
                          setReviewNote("");
                          setReviewError(null);
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </PillButton>
                      <PillButton
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          setReviewTarget({ item, status: "REJECTED" });
                          setReviewNote("");
                          setReviewError(null);
                        }}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </PillButton>
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create Proposal Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Submit New Proposal"
        subtitle="Your proposal will be queued for Treasurer review."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Proposal Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "EXPENSE" | "CORRECTION")}
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            >
              <option value="EXPENSE">Expense Proposal</option>
              <option value="CORRECTION">Data Correction</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Monthly meeting refreshments budget"
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Estimated Amount (Optional)
            </label>
            <CurrencyInput value={amount} onChange={setAmount} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Description / Details
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the proposed expense or data correction..."
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
          {formError ? (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-[#7F1D1D]">
              {formError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2 pt-2">
            <PillButton type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </PillButton>
            <PillButton type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Proposal"}
            </PillButton>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={
          reviewTarget?.status === "APPROVED" ? "Approve Proposal" : "Reject Proposal"
        }
        subtitle={reviewTarget?.item.title}
      >
        <form onSubmit={handleReview} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Review Note (Optional)
            </label>
            <textarea
              rows={3}
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="Add a note for the BPU..."
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
          {reviewError ? (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-[#7F1D1D]">
              {reviewError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <PillButton type="button" variant="outline" onClick={() => setReviewTarget(null)}>
              Cancel
            </PillButton>
            <PillButton
              type="submit"
              variant={reviewTarget?.status === "APPROVED" ? "primary" : "danger"}
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Confirm"}
            </PillButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
