"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Pencil, Search, Upload, UserPlus } from "lucide-react";
import { useAdminUser } from "@/components/layout/admin-context";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { PillButton } from "@/components/ui/pill-button";
import { StatusBadge } from "@/components/ui/status-badge";

interface MemberItem {
  id: string;
  idAnggota: string;
  name: string;
  batch: string;
  phone: string | null;
  status: "ACTIVE" | "INACTIVE";
}

export default function AdminMembersPage() {
  const user = useAdminUser();
  const isTreasurer = user.role === "TREASURER";

  const [members, setMembers] = useState<MemberItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MemberItem | null>(null);
  const [idAnggota, setIdAnggota] = useState("");
  const [name, setName] = useState("");
  const [batch, setBatch] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">("ACTIVE");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/members?page=1&pageSize=100");
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Failed to load members.");
        return;
      }
      setMembers(json.data?.items ?? []);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  function openCreate() {
    setEditing(null);
    setIdAnggota("");
    setName("");
    setBatch(String(new Date().getFullYear()));
    setPhone("");
    setStatus("ACTIVE");
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(item: MemberItem) {
    setEditing(item);
    setIdAnggota(item.idAnggota);
    setName(item.name);
    setBatch(item.batch);
    setPhone(item.phone ?? "");
    setStatus(item.status);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const payload = editing
        ? {
            id: editing.id,
            idAnggota: idAnggota.trim(),
            name: name.trim(),
            batch: batch.trim(),
            phone: phone.trim() || null,
            status,
          }
        : {
            idAnggota: idAnggota.trim(),
            name: name.trim(),
            batch: batch.trim(),
            phone: phone.trim() || null,
            status,
          };

      const res = await fetch("/api/v1/admin/members", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.error?.message ?? "Failed to save member.");
        return;
      }
      setModalOpen(false);
      await loadMembers();
    } catch {
      setFormError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCsvImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImportMsg("Importing CSV...");

    const text = await file.text();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    let successCount = 0;
    let skipCount = 0;

    for (let i = 0; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
      if (i === 0 && cols[0]?.toLowerCase().includes("id")) continue;
      const [csvId, csvName, csvBatch, csvPhone] = cols;
      if (!csvId || !csvName || !csvBatch) {
        skipCount++;
        continue;
      }
      const res = await fetch("/api/v1/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idAnggota: csvId,
          name: csvName,
          batch: csvBatch,
          phone: csvPhone || null,
          status: "ACTIVE",
        }),
      });
      if (res.ok) successCount++;
      else skipCount++;
    }

    setImportMsg(`Import complete: ${successCount} added, ${skipCount} skipped.`);
    await loadMembers();
  }

  const filtered = members.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.idAnggota.toLowerCase().includes(q) ||
      m.batch.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <PageHeader
        eyebrow="Organization Directory"
        title="Member Directory"
        description="Manage Member IDs for public portal access and monthly dues billing."
        actions={
          isTreasurer ? (
            <>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white/85 backdrop-blur-md px-4 py-2 text-xs font-medium text-[#0F172A] hover:border-[#1E3A8A]/40">
                <Upload className="h-3.5 w-3.5" />
                Import CSV
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={handleCsvImport}
                />
              </label>
              <PillButton onClick={openCreate}>
                <UserPlus className="h-4 w-4" />
                Add Member
              </PillButton>
            </>
          ) : null
        }
      />

      {importMsg ? (
        <div className="mb-4 rounded-xl border border-slate-200 bg-white/85 backdrop-blur-md px-4 py-2.5 text-xs font-medium text-[#0F172A]">
          {importMsg}
        </div>
      ) : null}

      {loading ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading member directory...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-[#7F1D1D]">
          {error}
        </div>
      ) : (
        <section className="ec-glass-card rounded-2xl p-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              CSV format: <code>idAnggota,name,batch,phone</code>
            </p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name / ID / batch..."
                className="rounded-full border border-slate-200 bg-white/90 py-1.5 pl-8 pr-4 text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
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
                  <th className="py-3 pr-4">Phone</th>
                  <th className="py-3 pr-4">Status</th>
                  {isTreasurer ? <th className="py-3 text-right">Actions</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-white/90">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#1E3A8A]">
                      {m.idAnggota}
                    </td>
                    <td className="py-3 pr-4 font-medium">{m.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{m.batch}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {m.phone ?? "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={m.status} />
                    </td>
                    {isTreasurer ? (
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/60 hover:text-[#0F172A]"
                          title="Edit member"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Member" : "Add New Member"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Member ID
              </label>
              <input
                type="text"
                required
                value={idAnggota}
                onChange={(e) => setIdAnggota(e.target.value)}
                placeholder="EC-2026-006"
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Batch
              </label>
              <input
                type="text"
                required
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                placeholder="2026"
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Phone Number (Private)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812..."
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "ACTIVE" | "INACTIVE")}
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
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
              {submitting ? "Saving..." : "Save"}
            </PillButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
