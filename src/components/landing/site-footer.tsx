"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Send } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { PillButton } from "@/components/ui/pill-button";

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/#about" },
  { label: "Vision & Mission", href: "/vision-mission" },
  { label: "Activity", href: "/activity/periodic-program" },
  { label: "Relations", href: "/collaboration/relations" },
  { label: "Join With Us", href: "/join" },
];

export function SiteFooter() {
  const [collabOpen, setCollabOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleCollabSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !description.trim()) return;
    setSubmitted(true);
    setName("");
    setEmail("");
    setDescription("");
  }

  return (
    <footer
      id="contact"
      className="relative overflow-hidden px-6 pt-20 sm:px-12 lg:px-16 lg:pt-28"
      style={{
        backgroundImage:
          "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 24%, rgba(226, 238, 255, 0.72) 55%, rgba(30, 58, 138, 0.28) 80%, rgba(10, 25, 47, 0.56) 100%)",
      }}
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Top 2-Column Editorial Layout (No Card Wrapper) */}
        <div className="flex flex-col justify-between gap-14 sm:flex-row">
          {/* Left Column: Generously Spaced Vertical Navigation */}
          <nav aria-label="Footer navigation" className="flex flex-col space-y-4">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="w-fit font-display text-base font-medium tracking-[-0.01em] text-[#0A192F] transition-colors hover:text-[#1E3A8A] sm:text-lg"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Column: Social Icons + Right-Aligned Contact Details */}
          <div className="flex flex-col items-start justify-between gap-10 sm:items-end">
            {/* Monochrome Outline Social Icons */}
            <div className="flex items-center gap-3.5 text-[#0A192F]">
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="rounded-full border border-[#0A192F]/15 bg-white/75 p-2.5 transition hover:border-[#0A192F] hover:bg-[#0A192F] hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="rounded-full border border-[#0A192F]/15 bg-white/75 p-2.5 transition hover:border-[#0A192F] hover:bg-[#0A192F] hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://dribbble.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Dribbble"
                className="rounded-full border border-[#0A192F]/15 bg-white/75 p-2.5 transition hover:border-[#0A192F] hover:bg-[#0A192F] hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94" />
                  <path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32" />
                  <path d="M8.56 2.75c4.37 6 6 9.42 8 17.72" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="rounded-full border border-[#0A192F]/15 bg-white/75 p-2.5 transition hover:border-[#0A192F] hover:bg-[#0A192F] hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
            </div>

            {/* Right-Aligned Contact Details with Generous Spacing */}
            <div className="space-y-2.5 text-left sm:text-right">
              <p className="font-display text-base font-semibold tracking-tight text-[#0A192F]">
                relations@englishclub.org
              </p>
              <p className="tabular-nums text-sm font-medium text-[#0F2544]/85">
                +62 812-3456-7890
              </p>
              <p className="text-xs font-medium tracking-wide text-[#0F2544]/70">
                Student Center Room 204 · Jakarta, Indonesia
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setCollabOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0A192F] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#1E3A8A]"
                >
                  Collaborate With Us
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hero Anchor: Massive Edge-to-Edge Translucent Wordmark */}
        <div
          className="pointer-events-none relative mt-14 select-none overflow-hidden pt-4 text-center"
          aria-hidden="true"
        >
          <p className="font-display text-[15vw] font-extrabold leading-[0.8] tracking-[-0.04em] text-[#0A192F]/[0.11] sm:text-[13vw] lg:text-[168px]">
            English Club
          </p>
        </div>
      </div>

      {/* Collaboration Inquiry Modal (Name, Email, Description) */}
      <Modal
        open={collabOpen}
        onClose={() => setCollabOpen(false)}
        title="Collaboration Inquiry"
        subtitle="Send us your name, email, and collaboration description."
      >
        {submitted ? (
          <div className="flex items-center gap-3 rounded-2xl border border-[#DCFCE7] bg-[#DCFCE7]/60 p-5 text-sm font-medium text-[#14532D]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              Thank you! Your collaboration inquiry has been received. Our
              Relations team will contact you via email.
            </span>
          </div>
        ) : (
          <form onSubmit={handleCollabSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="collab_name"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Name
              </label>
              <input
                id="collab_name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name / organization"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="collab_email"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Email
              </label>
              <input
                id="collab_email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@organization.org"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="collab_desc"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Collaboration Description
              </label>
              <textarea
                id="collab_desc"
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the event, partnership idea, or timeline..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <PillButton type="button" variant="outline" onClick={() => setCollabOpen(false)}>
                Cancel
              </PillButton>
              <PillButton type="submit">
                <Send className="h-4 w-4" />
                Send Request
              </PillButton>
            </div>
          </form>
        )}
      </Modal>
    </footer>
  );
}
