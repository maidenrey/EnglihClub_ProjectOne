"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Lock, ShieldAlert, Tag } from "lucide-react";
import { useAdminUser } from "@/components/layout/admin-context";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { PillButton } from "@/components/ui/pill-button";
import { StatusBadge } from "@/components/ui/status-badge";

interface AdminAccount {
  id: string;
  name: string;
  email: string;
  role: "TREASURER" | "BPU";
  totpEnabled: boolean;
  isActive: boolean;
}

interface CategoryItem {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
  isActive: boolean;
}

export default function AdminSettingsPage() {
  const currentUser = useAdminUser();

  const [users, setUsers] = useState<AdminAccount[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [cName, setCName] = useState("");
  const [cType, setCType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [cError, setCError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAll = useCallback(async () => {
    if (currentUser.role !== "TREASURER") {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [uRes, cRes] = await Promise.all([
        fetch("/api/v1/admin/users"),
        fetch("/api/v1/admin/categories"),
      ]);
      const [uJson, cJson] = await Promise.all([uRes.json(), cRes.json()]);
      if (!uRes.ok || !uJson.success) {
        setError(uJson.error?.message ?? "Failed to load settings.");
        return;
      }
      setUsers(uJson.data ?? []);
      setCategories(cJson.data ?? []);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }, [currentUser.role]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (currentUser.role !== "TREASURER") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-[#7F1D1D]" />
        <h1 className="mt-3 font-display text-xl font-bold text-[#7F1D1D]">
          Restricted Access
        </h1>
        <p className="mt-1 text-sm text-[#7F1D1D]/85">
          Officer and category settings are only accessible by the Treasurer.
        </p>
      </div>
    );
  }

  async function handleCreateCategory(e: FormEvent) {
    e.preventDefault();
    setCError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cName.trim(), type: cType }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setCError(json.error?.message ?? "Failed to create category.");
        return;
      }
      setCatModalOpen(false);
      setCName("");
      await loadAll();
    } catch {
      setCError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleCategoryActive(cat: CategoryItem) {
    await fetch("/api/v1/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: cat.id, isActive: !cat.isActive }),
    });
    await loadAll();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Treasurer Configuration"
        title="Accounts & Categories"
        description="View .env-configured officer accounts and manage transaction categories."
      />

      {loading ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading settings...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-[#7F1D1D]">
          {error}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Env-Managed Admin Users Section */}
          <section className="ec-glass-card rounded-2xl p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                  Officer Accounts (Managed via .env)
                </h2>
                <p className="text-xs text-slate-500">
                  Treasurer and BPU emails &amp; passwords are configured directly in the server <code>.env</code> file.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#1E3A8A]">
                <Lock className="h-3.5 w-3.5" />
                Read-Only (.env)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pr-4">Name &amp; Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">2FA</th>
                    <th className="py-3 pr-4">Password Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/90">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#0F172A]">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold text-[#1E3A8A]">
                        {u.role}
                      </td>
                      <td className="py-3 pr-4 text-xs">
                        {u.role === "TREASURER"
                          ? u.totpEnabled
                            ? "Enabled (.env)"
                            : "Not Set"
                          : "—"}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          status={u.isActive ? "ACTIVE" : "INACTIVE"}
                          customLabel={u.isActive ? "Configured" : "Missing Password"}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Categories Section */}
          <section className="ec-glass-card rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                  Transaction Categories
                </h2>
                <p className="text-xs text-slate-500">
                  Active categories appear in the income and expense entry forms.
                </p>
              </div>
              <PillButton
                size="sm"
                onClick={() => {
                  setCError(null);
                  setCatModalOpen(true);
                }}
              >
                <Tag className="h-4 w-4" />
                Add Category
              </PillButton>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white/90 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#0F172A]">{cat.name}</p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <StatusBadge status={cat.type} />
                      {!cat.isActive ? <StatusBadge status="INACTIVE" /> : null}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCategoryActive(cat)}
                    className="text-xs font-medium text-[#1E3A8A] underline underline-offset-4"
                  >
                    {cat.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Create Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Add Transaction Category"
      >
        <form onSubmit={handleCreateCategory} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Category Name
            </label>
            <input
              type="text"
              required
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              placeholder="e.g. Sponsorship / Refreshments"
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Type
            </label>
            <select
              value={cType}
              onChange={(e) => setCType(e.target.value as "INCOME" | "EXPENSE")}
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>
          {cError ? (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-[#7F1D1D]">
              {cError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2 pt-2">
            <PillButton type="button" variant="outline" onClick={() => setCatModalOpen(false)}>
              Cancel
            </PillButton>
            <PillButton type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save Category"}
            </PillButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
