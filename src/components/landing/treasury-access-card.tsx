"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { PillButton } from "@/components/ui/pill-button";

interface TotpSetupInfo {
  qrCodeDataUrl: string;
  manualEntryKey: string;
  issuer: string;
}

export function TreasuryAccessCard() {
  const router = useRouter();
  const [mode, setMode] = useState<"member" | "bpu">("member");

  // Member ID state
  const [idAnggota, setIdAnggota] = useState("");
  const [memberError, setMemberError] = useState<string | null>(null);
  const [memberLoading, setMemberLoading] = useState(false);

  // BPU / Officer login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpStep, setTotpStep] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [setupInfo, setSetupInfo] = useState<TotpSetupInfo | null>(null);
  const [bpuError, setBpuError] = useState<string | null>(null);
  const [bpuLoading, setBpuLoading] = useState(false);

  async function handleMemberSubmit(e: FormEvent) {
    e.preventDefault();
    setMemberError(null);
    const trimmed = idAnggota.trim();
    if (!trimmed) {
      setMemberError("Please enter your Member ID.");
      return;
    }

    setMemberLoading(true);
    try {
      const res = await fetch("/api/v1/public/member-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_anggota: trimmed }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMemberError(json.error?.message ?? "Member ID not found or inactive.");
        return;
      }
      router.push(json.data?.redirectTo ?? "/rekap");
      router.refresh();
    } catch {
      setMemberError("Unable to reach the server. Please try again.");
    } finally {
      setMemberLoading(false);
    }
  }

  async function handleBpuLogin(e: FormEvent) {
    e.preventDefault();
    setBpuError(null);
    setBpuLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setBpuError(json.error?.message ?? "Invalid email or password.");
        return;
      }

      if (json.data?.requiresTotp) {
        if (json.data.setupRequired) {
          const setupRes = await fetch("/api/v1/auth/totp/setup", {
            method: "POST",
          });
          const setupJson = await setupRes.json();
          if (!setupRes.ok || !setupJson.success) {
            setBpuError(setupJson.error?.message ?? "Failed to initialize 2FA setup.");
            return;
          }
          setSetupInfo(setupJson.data);
        }
        setTotpStep(true);
        return;
      }

      router.push(json.data?.redirectTo ?? "/admin");
      router.refresh();
    } catch {
      setBpuError("Unable to reach the server. Please try again.");
    } finally {
      setBpuLoading(false);
    }
  }

  async function handleVerifyTotp(e: FormEvent) {
    e.preventDefault();
    setBpuError(null);
    setBpuLoading(true);
    try {
      const res = await fetch("/api/v1/auth/totp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: totpCode.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setBpuError(json.error?.message ?? "Invalid or expired TOTP code.");
        return;
      }
      router.push(json.data?.redirectTo ?? "/admin");
      router.refresh();
    } catch {
      setBpuError("Failed to verify 2FA code.");
    } finally {
      setBpuLoading(false);
    }
  }

  return (
    <div className="rounded-[28px] border border-slate-200/90 bg-slate-50/90 p-6 shadow-inner backdrop-blur-xl sm:p-8">
      {/* Mode Switcher Pill */}
      <div className="mb-6 inline-flex w-full rounded-full border border-slate-200 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => {
            setMode("member");
            setBpuError(null);
          }}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
            mode === "member"
              ? "bg-[#0F172A] text-white shadow-sm"
              : "text-slate-600 hover:text-[#0F172A]"
          }`}
        >
          <UserCheck className="h-3.5 w-3.5" />
          Member ID (Cash Recap)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("bpu");
            setMemberError(null);
          }}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
            mode === "bpu"
              ? "bg-[#1E3A8A] text-white shadow-sm"
              : "text-slate-600 hover:text-[#1E3A8A]"
          }`}
        >
          <Lock className="h-3.5 w-3.5" />
          BPU / Admin Email
        </button>
      </div>

      {mode === "member" ? (
        <form onSubmit={handleMemberSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="gate_id_anggota"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              Member ID (id_anggota)
            </label>
            <input
              id="gate_id_anggota"
              type="text"
              value={idAnggota}
              onChange={(e) => setIdAnggota(e.target.value)}
              placeholder="e.g. EC-2026-001"
              autoComplete="off"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium tracking-wide text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
            />
          </div>

          {memberError ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
            >
              {memberError}
            </div>
          ) : null}

          <PillButton
            type="submit"
            size="lg"
            disabled={memberLoading}
            className="w-full"
          >
            {memberLoading ? "Verifying Member ID..." : "Open Cash Dashboard"}
            <ArrowRight className="h-4 w-4" />
          </PillButton>

          <p className="flex items-center gap-1.5 pt-1 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1E3A8A]" />
            View real-time balance, 12-month cashflow, and dues status.
          </p>
        </form>
      ) : !totpStep ? (
        <form onSubmit={handleBpuLogin} className="space-y-4">
          <div>
            <label
              htmlFor="bpu_email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              BPU / Officer Email
            </label>
            <input
              id="bpu_email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="bpu@englishclub.org"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
            />
          </div>

          <div>
            <label
              htmlFor="bpu_password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              Password
            </label>
            <input
              id="bpu_password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
            />
          </div>

          {bpuError ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
            >
              {bpuError}
            </div>
          ) : null}

          <PillButton
            type="submit"
            size="lg"
            disabled={bpuLoading}
            className="w-full"
          >
            <Lock className="h-4 w-4" />
            {bpuLoading ? "Signing in..." : "Sign In to Admin Access"}
          </PillButton>

          <p className="text-xs text-slate-500">
            BPU accounts sign in directly; Treasurer accounts proceed to 2FA TOTP verification.
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerifyTotp} className="space-y-4">
          {setupInfo ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={setupInfo.qrCodeDataUrl}
                alt="TOTP Setup QR Code"
                className="h-28 w-28 rounded-xl border border-slate-200 p-1"
              />
              <div className="space-y-1 text-xs text-slate-600">
                <p className="font-semibold text-[#0F172A]">Scan with Authenticator</p>
                <code className="block break-all rounded-lg bg-slate-100 px-2 py-1 font-mono text-[10px]">
                  {setupInfo.manualEntryKey}
                </code>
              </div>
            </div>
          ) : null}

          <div>
            <label
              htmlFor="bpu_totp"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              6-Digit TOTP Code
            </label>
            <input
              id="bpu_totp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              className="tabular-nums w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center text-lg font-bold tracking-[0.35em] text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          {bpuError ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
            >
              {bpuError}
            </div>
          ) : null}

          <div className="flex gap-2">
            <PillButton type="submit" size="lg" disabled={bpuLoading} className="flex-1">
              <KeyRound className="h-4 w-4" />
              {bpuLoading ? "Verifying..." : "Verify & Open Admin"}
            </PillButton>
            <PillButton
              type="button"
              variant="outline"
              onClick={() => {
                setTotpStep(false);
                setTotpCode("");
                setBpuError(null);
              }}
            >
              Back
            </PillButton>
          </div>
        </form>
      )}
    </div>
  );
}
