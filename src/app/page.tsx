"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { FlutedGlassPanel } from "@/components/ui/fluted-glass-panel";
import { PillButton } from "@/components/ui/pill-button";

export default function MemberGatePage() {
  const router = useRouter();
  const [idAnggota, setIdAnggota] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = idAnggota.trim();
    if (!trimmed) {
      setError("Please enter your Member ID.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v1/public/member-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_anggota: trimmed }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Member ID not found or inactive.");
        return;
      }
      router.push(json.data?.redirectTo ?? "/rekap");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ec-canvas grid min-h-screen grid-cols-1 lg:grid-cols-12">
      {/* Subtle Ambient Abstract Blur on Left White Surface */}
      <div
        className="ec-abstract-blob -left-24 -top-24 h-72 w-72 opacity-15"
        style={{
          background: "radial-gradient(circle, #1E3A8A 0%, rgba(30,58,138,0) 70%)",
        }}
        aria-hidden="true"
      />

      {/* Left: Crisp White Editorial Gate */}
      <section className="relative z-10 flex flex-col justify-between px-6 py-10 sm:px-12 lg:col-span-6 lg:px-16 lg:py-14">
        <div className="flex items-center justify-between">
          <span className="font-display text-base font-bold uppercase tracking-[0.14em] text-[#0F172A]">
            English Club Treasury
          </span>
          <span className="hidden rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-[11px] font-medium tracking-wide text-[#1E3A8A] backdrop-blur-md sm:inline-block">
            Transparency Portal
          </span>
        </div>

        <div className="my-auto py-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1E3A8A]">
            Member Access Gate
          </p>
          <h1 className="font-display text-4xl font-bold leading-[1.12] tracking-[0.02em] text-[#0F172A] sm:text-[44px]">
            Enter your Member ID
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-600">
            View the current treasury balance, monthly cashflow, and member dues
            payment statuses openly in real time.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 max-w-md space-y-4">
            <div>
              <label
                htmlFor="id_anggota"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Member ID
              </label>
              <input
                id="id_anggota"
                type="text"
                value={idAnggota}
                onChange={(e) => setIdAnggota(e.target.value)}
                placeholder="e.g. EC-2026-001"
                autoComplete="off"
                autoFocus
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm font-medium tracking-wide text-[#0F172A] shadow-xs placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
              />
            </div>

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
              >
                {error}
              </div>
            ) : null}

            <div className="pt-1">
              <PillButton type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
                {loading ? "Verifying..." : "Open Treasury Recap"}
                <ArrowRight className="h-4 w-4" />
              </PillButton>
            </div>
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1E3A8A]" />
            Member personal data is protected
          </span>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] underline decoration-[#1E3A8A]/40 underline-offset-4 transition hover:text-[#1E3A8A]"
          >
            <Lock className="h-3.5 w-3.5" />
            Treasurer / BPU Sign In
          </Link>
        </div>
      </section>

      {/* Right: Modern Abstract Blur Glass + Deep Navy Radial Orbs */}
      <section className="relative hidden min-h-[420px] border-l border-slate-200/80 lg:col-span-6 lg:block">
        <FlutedGlassPanel className="h-full w-full" orbPosition="center">
          <div className="flex justify-end">
            <span className="rounded-full border border-white/80 bg-white/70 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#0F172A] shadow-xs backdrop-blur-xl">
              Real-Time Ledger · Open
            </span>
          </div>
          <div className="max-w-sm rounded-2xl border border-white/80 bg-white/75 p-6 shadow-xl shadow-[#0F172A]/5 backdrop-blur-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3A8A]">
              Public Accountability
            </p>
            <p className="mt-2 font-display text-lg font-semibold leading-snug text-[#0F172A]">
              Every dues inflow and expense is recorded with receipt evidence
              and an immutable audit trail.
            </p>
          </div>
        </FlutedGlassPanel>
      </section>
    </main>
  );
}
