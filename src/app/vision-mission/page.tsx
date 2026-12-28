import { Compass, Target } from "lucide-react";
import { MotionProvider } from "@/components/landing/motion-provider";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";

export default function VisionMissionPage() {
  return (
    <MotionProvider>
      <div className="min-h-screen bg-white text-[#0F172A]">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
          <div className="mb-12 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
              <Compass className="h-3.5 w-3.5" />
              About · Vision &amp; Mission
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-[#0F172A] sm:text-6xl">
              Vision &amp; Mission
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Vision Card */}
            <section
              data-reveal="fade-up"
              className="rounded-[28px] bg-[#0F172A] p-8 text-white shadow-lg shadow-[#0F172A]/10 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-300">
                  Vision
                </span>
                <Compass className="h-5 w-5 text-blue-300" />
              </div>
              <h2 className="mt-6 font-display text-2xl font-bold leading-snug tracking-tight">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Ut enim ad minim veniam, quis nostrud exercitation ullamco
                laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure
                dolor in reprehenderit in voluptate velit esse cillum dolore eu
                fugiat nulla pariatur.
              </p>
            </section>

            {/* Mission Card */}
            <section
              data-reveal="fade-up"
              className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm lg:col-span-7"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">
                  Mission
                </span>
                <Target className="h-5 w-5 text-[#1E3A8A]" />
              </div>
              <h2 className="mt-6 font-display text-2xl font-bold text-[#0F172A]">
                Key Pillars &amp; Objectives
              </h2>
              <ol className="mt-5 space-y-4">
                {[
                  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
                  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
                  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
                  "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
                ].map((text, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
                  >
                    <span className="tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1E3A8A] font-display text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-slate-600">{text}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </main>
        <SiteFooter />
      </div>
    </MotionProvider>
  );
}
