"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, PhoneCall, UserPlus } from "lucide-react";
import { MotionProvider } from "@/components/landing/motion-provider";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";
import { PillButton } from "@/components/ui/pill-button";

const WHATSAPP_NUMBER = "6281234567890";
const WHATSAPP_DISPLAY = "+62 812-3456-7890";

export default function JoinWithUsPage() {
  const [fullName, setFullName] = useState("");
  const [batch, setBatch] = useState("2026");
  const [phone, setPhone] = useState("");
  const [track, setTrack] = useState("Speaking Café & General");
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setSubmitted(true);
  }

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hello English Club! I would like to ask for more information about joining as a member.",
  )}`;

  return (
    <MotionProvider>
      <div className="min-h-screen bg-white text-[#0F172A]">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
          <div className="mb-12 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
              <UserPlus className="h-3.5 w-3.5" />
              4 · Join With Us
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-[#0F172A] sm:text-6xl">
              Become a Member
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Register to receive your official Member ID, join weekly English
              sessions, and access our open community treasury.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Registration Form */}
            <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-xl shadow-[#0F172A]/5 sm:p-10 lg:col-span-7">
              {submitted ? (
                <div className="space-y-4 rounded-2xl border border-[#DCFCE7] bg-[#DCFCE7]/50 p-6 text-[#14532D]">
                  <div className="flex items-center gap-3 font-display text-lg font-bold">
                    <CheckCircle2 className="h-6 w-6 shrink-0" />
                    Registration Received!
                  </div>
                  <p className="text-sm leading-relaxed">
                    Thank you, <strong>{fullName}</strong>. Our membership team
                    will verify your registration and send your official{" "}
                    <strong>Member ID</strong> via WhatsApp.
                  </p>
                  <PillButton
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSubmitted(false);
                      setFullName("");
                      setPhone("");
                      setReason("");
                    }}
                  >
                    Register Another Member
                  </PillButton>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                    Member Registration Form
                  </h2>
                  <p className="text-xs text-slate-500">
                    Fill out your details below. Your Member ID will be issued by
                    the club board after verification.
                  </p>

                  <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Nadia Putri"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Batch / Year
                      </label>
                      <input
                        type="text"
                        required
                        value={batch}
                        onChange={(e) => setBatch(e.target.value)}
                        placeholder="2026"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0812..."
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Preferred Track
                      </label>
                      <select
                        value={track}
                        onChange={(e) => setTrack(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                      >
                        <option>Speaking Café &amp; General</option>
                        <option>Debate &amp; Critical Thinking</option>
                        <option>Public Speaking &amp; MC</option>
                        <option>External Relations &amp; Media</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Motivation (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="What do you hope to learn or contribute in English Club?"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <PillButton type="submit" size="lg">
                    <UserPlus className="h-4 w-4" />
                    Submit Registration
                  </PillButton>
                </form>
              )}
            </div>

            {/* WhatsApp Contact Card */}
            <aside className="flex flex-col justify-between rounded-[32px] bg-[#1E3A8A] p-8 text-white shadow-xl shadow-[#1E3A8A]/20 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold">
                  <PhoneCall className="h-3.5 w-3.5" />
                  Further Information
                </span>
                <h2 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight">
                  Have questions before joining?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-blue-100/85">
                  Chat directly with our Membership Coordinator on WhatsApp for
                  dues info, trial session schedules, or orientation dates.
                </p>
              </div>

              <div className="mt-8 space-y-4 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
                    Official WhatsApp Contact
                  </p>
                  <p className="tabular-nums mt-1 font-display text-xl font-bold text-white">
                    {WHATSAPP_DISPLAY}
                  </p>
                </div>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold text-[#0F172A] transition hover:bg-blue-50"
                >
                  <MessageCircle className="h-4 w-4 text-[#1E3A8A]" />
                  Chat on WhatsApp
                </a>
              </div>
            </aside>
          </div>
        </main>
        <SiteFooter />
      </div>
    </MotionProvider>
  );
}
