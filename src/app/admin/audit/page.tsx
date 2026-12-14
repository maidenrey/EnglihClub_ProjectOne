"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { PillButton } from "@/components/ui/pill-button";
import { formatDate } from "@/lib/format";

interface AuditLogItem {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  beforeJson: unknown;
  afterJson: unknown;
  createdAt: string;
  user: { id: string; name: string; role: string };
}

const ENTITIES = [
  "",
  "Income",
  "Expense",
  "Member",
  "DuesPeriod",
  "Proposal",
  "PeriodClosing",
  "Category",
  "User",
];

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [entity, setEntity] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AuditLogItem | null>(null);

  const pageSize = 25;

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });
      if (entity) params.set("entity", entity);
      const res = await fetch(`/api/v1/admin/audit-logs?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Failed to load audit logs.");
        return;
      }
      setLogs(json.data?.items ?? []);
      setTotal(json.data?.total ?? 0);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }, [entity, page]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <PageHeader
        eyebrow="Permanent Trail"
        title="Audit Logs"
        description="Chronological, immutable record of all financial and administrative mutations."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/85 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-[#0F172A]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#14532D]" />
            Append-Only
          </span>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {ENTITIES.map((ent) => (
          <button
            key={ent || "ALL"}
            type="button"
            onClick={() => {
              setEntity(ent);
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              entity === ent
                ? "bg-[#1E3A8A] text-white"
                : "border border-slate-200 bg-white/85 backdrop-blur-md text-[#0F172A] hover:border-[#1E3A8A]/40"
            }`}
          >
            {ent || "All Entities"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="ec-glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading audit logs...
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
                  <th className="py-3 pr-4">Timestamp</th>
                  <th className="py-3 pr-4">Actor</th>
                  <th className="py-3 pr-4">Action</th>
                  <th className="py-3 pr-4">Entity</th>
                  <th className="py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-slate-500">
                      No audit records found.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/90">
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="font-medium text-[#0F172A]">
                          {log.user.name}
                        </span>{" "}
                        <span className="text-xs text-slate-500">
                          ({log.user.role})
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#1E3A8A]">
                        {log.action}
                      </td>
                      <td className="py-3 pr-4 text-xs">
                        <span className="font-medium">{log.entity}</span>{" "}
                        <span className="font-mono text-slate-400">
                          #{log.entityId.slice(-6)}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(log)}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-medium text-[#0F172A] hover:border-[#1E3A8A]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          JSON
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-600">
            <span>
              Page {page} of {totalPages} ({total} records)
            </span>
            <div className="flex gap-2">
              <PillButton
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </PillButton>
              <PillButton
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </PillButton>
            </div>
          </div>
        </section>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Audit Detail: ${selected.action} ${selected.entity}` : "Audit Detail"}
        subtitle={selected ? formatDate(selected.createdAt) : undefined}
        maxWidthClass="max-w-2xl"
      >
        {selected ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                Before
              </p>
              <pre className="max-h-72 overflow-auto rounded-xl border border-slate-200 bg-white/90 p-3 font-mono text-[11px] text-[#0F172A]">
                {selected.beforeJson
                  ? JSON.stringify(selected.beforeJson, null, 2)
                  : "—"}
              </pre>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                After
              </p>
              <pre className="max-h-72 overflow-auto rounded-xl border border-slate-200 bg-white/90 p-3 font-mono text-[11px] text-[#0F172A]">
                {selected.afterJson
                  ? JSON.stringify(selected.afterJson, null, 2)
                  : "—"}
              </pre>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
