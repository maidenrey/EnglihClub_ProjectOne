"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ArrowDownRight, ArrowUpRight, Globe2, Mic2, ShieldCheck } from "lucide-react";

export function GsapHero() {
  const heroRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const cardTopRef = useRef<HTMLDivElement>(null);
  const cardBottomRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-stagger]", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform",
      });

      // Lightweight GPU-only transform hover on the DesignCode-style stacked deck
      const deck = deckRef.current;
      if (deck && cardTopRef.current && cardBottomRef.current) {
        const xTop = gsap.quickTo(cardTopRef.current, "x", { duration: 0.45, ease: "power3.out" });
        const yTop = gsap.quickTo(cardTopRef.current, "y", { duration: 0.45, ease: "power3.out" });
        const xBot = gsap.quickTo(cardBottomRef.current, "x", { duration: 0.65, ease: "power3.out" });
        const yBot = gsap.quickTo(cardBottomRef.current, "y", { duration: 0.65, ease: "power3.out" });

        const onMove = (e: MouseEvent) => {
          const r = deck.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          xTop(nx * 18);
          yTop(ny * 14);
          xBot(-nx * 12);
          yBot(-ny * 10);
        };

        const onLeave = () => {
          xTop(0);
          yTop(0);
          xBot(0);
          yBot(0);
        };

        deck.addEventListener("mousemove", onMove);
        deck.addEventListener("mouseleave", onLeave);
      }

      // Subtle magnetic hover on primary CTA
      const cta = ctaRef.current;
      if (cta) {
        const xCta = gsap.quickTo(cta, "x", { duration: 0.35, ease: "power3.out" });
        const yCta = gsap.quickTo(cta, "y", { duration: 0.35, ease: "power3.out" });
        cta.addEventListener("mousemove", (e) => {
          const r = cta.getBoundingClientRect();
          xCta((e.clientX - r.left - r.width / 2) * 0.18);
          yCta((e.clientY - r.top - r.height / 2) * 0.18);
        });
        cta.addEventListener("mouseleave", () => {
          xCta(0);
          yCta(0);
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative overflow-hidden bg-white px-6 pb-20 pt-32 sm:px-10 lg:pb-24 lg:pt-40"
    >
      {/* Crisp Lightweight Abstract Vector Wave (zero blur filter cost) */}
      <svg
        className="pointer-events-none absolute -top-24 right-0 h-[520px] w-[760px] opacity-[0.07]"
        viewBox="0 0 800 520"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M120 40C260 120 320 20 480 90C640 160 700 40 800 110V520H0V220C40 120 80 10 120 40Z"
          fill="url(#ecWave)"
        />
        <defs>
          <linearGradient id="ecWave" x1="0" y1="0" x2="800" y2="520" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1E3A8A" />
            <stop offset="1" stopColor="#0F172A" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left: Crisp Editorial Typography */}
        <div className="space-y-6 lg:col-span-7">
          <div
            data-hero-stagger
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-[#1E3A8A]"
          >
            <span className="h-2 w-2 rounded-full bg-[#1E3A8A]" />
            English Club Organization
          </div>

          <h1
            data-hero-stagger
            className="font-display text-5xl font-extrabold leading-[1.02] tracking-[-0.03em] text-[#0F172A] sm:text-6xl lg:text-7xl"
          >
            Speak clearly,{" "}
            <span className="text-[#1E3A8A]">lead boldly</span> beyond borders.
          </h1>

          <p
            data-hero-stagger
            className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg"
          >
            A structured student community for fluent speaking, parliamentary
            debate, cross-campus collaboration, and open member-funded treasury.
          </p>

          <div data-hero-stagger className="flex flex-wrap items-center gap-3 pt-2">
            <a
              ref={ctaRef}
              href="#portal"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1E3A8A]"
            >
              Open Member Portal
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <Link
              href="/join"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A]"
            >
              Join With Us
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Right: DesignCode-style Stacked Interactive Card Deck */}
        <div
          ref={deckRef}
          data-hero-stagger
          className="relative mx-auto w-full max-w-md lg:col-span-5"
        >
          {/* Back Layer Card */}
          <div
            ref={cardBottomRef}
            className="absolute -bottom-5 -right-4 hidden h-full w-full rounded-[28px] border border-[#1E3A8A]/20 bg-[#1E3A8A] sm:block"
            aria-hidden="true"
          />

          {/* Main Interactive Front Card */}
          <div
            ref={cardTopRef}
            className="relative rounded-[28px] border border-slate-200 bg-[#0F172A] p-7 text-white shadow-2xl shadow-[#0F172A]/15"
          >
            {/* Abstract SVG Accent */}
            <svg
              className="pointer-events-none absolute right-0 top-0 h-36 w-48 opacity-25"
              viewBox="0 0 200 140"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="150" cy="30" r="70" stroke="#60A5FA" strokeWidth="1.5" />
              <circle cx="150" cy="30" r="45" stroke="#93C5FD" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-200">
                Club Tracks
              </span>
              <span className="font-mono text-xs text-slate-400">2026</span>
            </div>

            <div className="relative z-10 mt-6 space-y-3">
              {[
                {
                  icon: Mic2,
                  title: "Speaking Café & Debate",
                  sub: "Weekly Wednesday & Friday sessions",
                  href: "/activity/weekly-schedule",
                },
                {
                  icon: Globe2,
                  title: "Campus Relations",
                  sub: "Inter-varsity & alumni network",
                  href: "/collaboration/relations",
                },
                {
                  icon: ShieldCheck,
                  title: "Open Treasury Ledger",
                  sub: "Real-time dues & receipt audit",
                  href: "#portal",
                },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <Link
                    key={row.title}
                    href={row.href}
                    className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition-colors hover:border-blue-400/40 hover:bg-white/10"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A8A] text-blue-200">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {row.title}
                        </p>
                        <p className="text-xs text-slate-400">{row.sub}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
