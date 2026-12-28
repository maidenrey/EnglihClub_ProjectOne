import { CalendarRange } from "lucide-react";
import { MotionProvider } from "@/components/landing/motion-provider";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";

const PROGRAMS = [
  {
    quarter: "Q1 · Orientation",
    title: "Welcoming & Placement Day",
    desc: "Ice-breaking sessions, fluency placement games, and division onboarding for new members.",
  },
  {
    quarter: "Q2 · Competition",
    title: "Internal Debate & Speech Open",
    desc: "Campus-wide British Parliamentary debate and prepared speech tournament with alumni adjudicators.",
  },
  {
    quarter: "Q3 · Immersion",
    title: "Annual English Camp",
    desc: "Two-day English-only retreat featuring drama nights, outdoor team challenges, and leadership workshops.",
  },
  {
    quarter: "Q4 · Showcase",
    title: "Cultural Night & General Assembly",
    desc: "End-of-year showcase with partner clubs and public annual treasury accountability report.",
  },
];

export default function PeriodicProgramPage() {
  return (
    <MotionProvider>
      <div className="min-h-screen bg-white text-[#0F172A]">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
          <div className="mb-12 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
              <CalendarRange className="h-3.5 w-3.5" />
              Activity · 2.1 Periodic Program
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-[#0F172A] sm:text-6xl">
              Periodic Programs
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Flagship seasonal programs designed to take members from casual
              conversation to confident public stages.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {PROGRAMS.map((prog) => (
              <article
                key={prog.title}
                data-reveal="fade-up"
                className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-lg shadow-[#0F172A]/5"
              >
                <span className="inline-block rounded-full bg-[#0F172A] px-3.5 py-1 text-[11px] font-semibold text-white">
                  {prog.quarter}
                </span>
                <h2 className="mt-5 font-display text-2xl font-bold text-[#0F172A]">
                  {prog.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {prog.desc}
                </p>
              </article>
            ))}
          </div>
        </main>
        <SiteFooter />
      </div>
    </MotionProvider>
  );
}
