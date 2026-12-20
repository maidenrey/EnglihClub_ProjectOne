"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, MapPin, Send } from "lucide-react";
import { PillButton } from "@/components/ui/pill-button";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <div className="grid grid-cols-1 gap-8 overflow-hidden rounded-[32px] border border-slate-200/90 bg-white p-6 shadow-xl shadow-[#0F172A]/5 sm:p-10 lg:grid-cols-12 lg:gap-10">
      {/* Left: Clean Contact Form */}
      <div className="lg:col-span-6">
        <span className="inline-block rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3A8A]">
          Get in Touch
        </span>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-4xl">
          Questions about membership or club collaborations?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Reach out to our board for partnership inquiries, event invitations, or
          treasury clarification.
        </p>

        {sent ? (
          <div className="mt-6 flex items-center gap-3 rounded-[24px] border border-[#DCFCE7] bg-[#DCFCE7]/50 p-5 text-sm font-medium text-[#14532D]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              Thank you! Your message has been noted by the English Club board.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
              />
            </div>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
            />
            <PillButton type="submit" size="lg">
              <Send className="h-4 w-4" />
              Send Message
            </PillButton>
          </form>
        )}
      </div>

      {/* Right: Brand Location / Atmospheric Visual Highlight */}
      <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#0F172A] p-8 text-white lg:col-span-6">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full opacity-70 blur-3xl"
          style={{
            background: "radial-gradient(circle, #2563EB 0%, rgba(37,99,235,0) 70%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-12 h-64 w-64 rounded-full opacity-55 blur-3xl"
          style={{
            background: "radial-gradient(circle, #1E3A8A 0%, rgba(30,58,138,0) 70%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between">
          <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium backdrop-blur-md">
            Student Center · Room 204
          </span>
          <MapPin className="h-5 w-5 text-blue-300" />
        </div>

        <div className="relative z-10 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
            Weekly Gathering Schedule
          </p>
          <p className="font-display text-2xl font-bold tracking-tight">
            Every Wednesday & Friday, 16:00 – 18:00 WIB
          </p>
          <p className="text-sm text-white/75">
            Open to all active university students looking to sharpen fluency,
            critical debate, and leadership in English.
          </p>
        </div>
      </div>
    </div>
  );
}
