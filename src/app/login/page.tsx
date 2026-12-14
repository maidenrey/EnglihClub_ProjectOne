"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, ShieldAlert } from "lucide-react";
import { FlutedGlassPanel } from "@/components/ui/fluted-glass-panel";
import { PillButton } from "@/components/ui/pill-button";

interface TotpSetupInfo {
  qrCodeDataUrl: string;
  manualEntryKey: string;
  issuer: string;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"credentials" | "totp">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [setupInfo, setSetupInfo] = useState<TotpSetupInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Invalid email or password.");
        return;
      }

      if (json.data?.requiresTotp) {
        if (json.data.setupRequired) {
          const setupRes = await fetch("/api/v1/auth/totp/setup", {
            method: "POST",
          });
          const setupJson = await setupRes.json();
          if (!setupRes.ok || !setupJson.success) {
            setError(setupJson.error?.message ?? "Failed to initialize 2FA TOTP setup.");
            return;
          }
          setSetupInfo(setupJson.data);
        }
        setStep("totp");
        return;
      }

      router.push(json.data?.redirectTo ?? "/admin");
      router.refresh();
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyTotp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/totp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: totpCode.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Invalid or expired TOTP code.");
        return;
      }
      router.push(json.data?.redirectTo ?? "/admin");
      router.refresh();
    } catch {
      setError("Failed to verify 2FA code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ec-canvas grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <div
        className="ec-abstract-blob -left-24 -top-24 h-72 w-72 opacity-15"
        style={{
          background: "radial-gradient(circle, #1E3A8A 0%, rgba(30,58,138,0) 70%)",
        }}
        aria-hidden="true"
      />

      {/* Left: Admin Login & 2FA Form */}
      <section className="relative z-10 flex flex-col justify-between px-6 py-10 sm:px-12 lg:col-span-6 lg:px-16 lg:py-14">
        <div className="flex items-center justify-between">
          <span className="font-display text-base font-bold uppercase tracking-[0.14em] text-[#0F172A]">
            English Club Treasury
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#1E3A8A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Member Portal
          </Link>
        </div>

        <div className="my-auto py-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1E3A8A]">
            {step === "credentials" ? "Officer Authentication" : "Treasurer 2FA Verification"}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            {step === "credentials"
              ? "Admin Panel Sign In"
              : setupInfo
                ? "Activate 2FA Authenticator"
                : "Enter TOTP Code"}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            {step === "credentials"
              ? "Restricted access for Treasurer (Super Admin) and BPU (Oversight Board)."
              : setupInfo
                ? "Scan the QR code below with Google Authenticator or Authy, then enter the 6-digit verification code."
                : "Enter the 6-digit verification code from your Authenticator app."}
          </p>

          {step === "credentials" ? (
            <form onSubmit={handleLogin} className="mt-8 max-w-md space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Officer Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="treasurer@englishclub.org"
                  className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-[#0F172A] shadow-xs placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-[#0F172A] shadow-xs placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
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

              <div className="pt-2">
                <PillButton type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
                  <Lock className="h-4 w-4" />
                  {loading ? "Signing in..." : "Sign In"}
                </PillButton>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyTotp} className="mt-8 max-w-md space-y-5">
              {setupInfo ? (
                <div className="ec-glass-card rounded-2xl p-5">
                  <div className="flex flex-col items-center gap-4 sm:flex-row">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={setupInfo.qrCodeDataUrl}
                      alt="TOTP Setup QR Code"
                      className="h-36 w-36 rounded-xl border border-slate-200 bg-white p-2"
                    />
                    <div className="space-y-2 text-xs text-slate-600">
                      <p className="font-semibold text-[#0F172A]">
                        Manual Setup Key:
                      </p>
                      <code className="block break-all rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#0F172A]">
                        {setupInfo.manualEntryKey}
                      </code>
                      <p className="text-[11px] text-slate-500">
                        Issuer: {setupInfo.issuer}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="totp"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  6-Digit TOTP Code
                </label>
                <input
                  id="totp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  autoFocus
                  className="tabular-nums w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-center text-xl font-bold tracking-[0.4em] text-[#0F172A] shadow-xs placeholder:text-slate-300 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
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

              <div className="flex flex-wrap items-center gap-3">
                <PillButton type="submit" size="lg" disabled={loading}>
                  <KeyRound className="h-4 w-4" />
                  {loading ? "Verifying..." : "Verify & Continue"}
                </PillButton>
                <PillButton
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setStep("credentials");
                    setTotpCode("");
                    setError(null);
                  }}
                >
                  Switch Account
                </PillButton>
              </div>
            </form>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500">
          <ShieldAlert className="h-4 w-4 text-[#1E3A8A]" />
          <span>TOTP 2FA is mandatory for every Treasurer session.</span>
        </div>
      </section>

      {/* Right: Modern Abstract Blur Glass */}
      <section className="relative hidden border-l border-slate-200/80 lg:col-span-6 lg:block">
        <FlutedGlassPanel className="h-full w-full" orbPosition="bottom-left">
          <div className="flex justify-end">
            <span className="rounded-full border border-white/80 bg-white/70 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#0F172A] shadow-xs backdrop-blur-xl">
              Protected Access · RBAC
            </span>
          </div>
          <div className="max-w-sm rounded-2xl border border-white/80 bg-white/75 p-6 shadow-xl shadow-[#0F172A]/5 backdrop-blur-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3A8A]">
              Separation of Duties
            </p>
            <p className="mt-2 font-display text-lg font-semibold leading-snug text-[#0F172A]">
              The Treasurer manages transactions and book closings; the BPU
              performs oversight and submits proposals.
            </p>
          </div>
        </FlutedGlassPanel>
      </section>
    </main>
  );
}
