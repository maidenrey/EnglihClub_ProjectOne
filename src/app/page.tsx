import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Globe2,
  MessageCircle,
  Mic2,
  Sparkles,
  Users,
} from "lucide-react";
import { ContactSection } from "@/components/landing/contact-section";
import { FaqAccordion } from "@/components/landing/faq-accordion";
import { TreasuryAccessCard } from "@/components/landing/treasury-access-card";
import { FlutedGlassPanel } from "@/components/ui/fluted-glass-panel";

const TESTIMONIALS = [
  {
    name: "Nadia Putri",
    role: "Debate Division Lead · Batch 2024",
    initials: "NP",
    quote:
      "Weekly debate labs transformed how I structure arguments under pressure. Our treasury portal also keeps every event budget crystal clear for all members.",
  },
  {
    name: "Rafi Pratama",
    role: "External Relations · Batch 2025",
    initials: "RP",
    quote:
      "Collaborating with 15+ campus English communities gave us real-world speaking stages and lifelong mentors across universities.",
  },
  {
    name: "Clarissa Tan",
    role: "BPU Oversight Board · Batch 2024",
    initials: "CT",
    quote:
      "Having real-time access to receipts, dues matrices, and audit logs makes organizational accountability effortless.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      {/* 1. Minimalist Floating Navbar */}
      <header className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2">
        <nav className="flex items-center justify-between rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 shadow-lg shadow-[#0F172A]/5 backdrop-blur-xl sm:px-5">
          <a
            href="#hero"
            className="flex items-center gap-2.5 pl-2 font-display text-xs font-extrabold uppercase tracking-[0.16em] text-[#0F172A] sm:text-sm"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#1E3A8A]" />
            English Club
          </a>

          <div className="hidden items-center gap-1 md:flex">
            {[
              { href: "#about", label: "About" },
              { href: "#activity", label: "Activity" },
              { href: "#relations", label: "Relations" },
              { href: "#information", label: "Information" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A]"
              >
                {item.label}
              </a>
            ))}
          </div>

          <a
            href="#information"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E3A8A]"
          >
            Treasury Access
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </nav>
      </header>

      {/* 2. Hero Section */}
      <section
        id="hero"
        className="relative flex min-h-[92vh] items-end overflow-hidden bg-[#0F172A] px-6 pb-16 pt-32 text-white sm:px-12 lg:px-16 lg:pb-24"
      >
        {/* Atmospheric Deep Navy + Fluted Glass Backdrop */}
        <div className="pointer-events-none absolute inset-0 opacity-85">
          <FlutedGlassPanel className="h-full w-full bg-[#0F172A]" orbPosition="top-right" />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/75 to-[#0F172A]/40"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-blue-100 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-blue-300" />
            Student English Community & Open Treasury
          </div>

          <h1 className="font-display text-6xl font-extrabold leading-[0.94] tracking-[-0.03em] text-white sm:text-8xl lg:text-[124px]">
            ENGLISH
            <br />
            <span className="text-blue-300">CLUB.</span>
          </h1>

          <div className="mt-8 flex flex-col justify-between gap-6 border-t border-white/15 pt-8 sm:flex-row sm:items-end">
            <p className="max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">
              A contemporary space for confident speakers, critical thinkers,
              cross-campus alliances, and 100% transparent member-funded
              operations.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#about"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition hover:bg-blue-50"
              >
                Explore Club
                <ArrowDownRight className="h-4 w-4" />
              </a>
              <a
                href="#information"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                Member & BPU Portal
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Stacked Sticky Feature Cards (1. About, 2. Activity, 3. Relations, 4. Information) */}
      <section className="relative mx-auto max-w-6xl space-y-8 px-4 py-16 sm:px-6 lg:space-y-12 lg:py-24">
        {/* Card 1: About English Club */}
        <article
          id="about"
          className="group scroll-mt-24 rounded-[32px] border border-slate-200 bg-white p-7 shadow-xl shadow-[#0F172A]/5 transition-transform duration-500 sm:p-10 lg:sticky lg:top-20"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-6">
              <span className="inline-block rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                01 · About English Club
              </span>

              <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-[#0F172A] sm:text-5xl">
                Where fluency meets fearless ideas.
              </h2>

              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Founded as a student-led language collective, English Club
                cultivates everyday fluency, structured public speaking, and
                academic confidence in a supportive, judgment-free environment.
              </p>

              <div className="flex items-baseline gap-4 border-t border-slate-100 pt-6">
                <span className="tabular-nums font-display text-5xl font-extrabold tracking-[-0.03em] text-[#1E3A8A] sm:text-6xl">
                  120+
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Active Members
                  <br />
                  Across Batches
                </span>
              </div>

              <div>
                <a
                  href="#activity"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#1E3A8A] hover:bg-white"
                >
                  Explore Activities
                  <ArrowDownRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="relative min-h-[300px] overflow-hidden rounded-[24px] bg-slate-100 lg:col-span-6 lg:min-h-[400px]">
              <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]">
                <FlutedGlassPanel className="h-full min-h-[300px] w-full lg:min-h-[400px]" orbPosition="center">
                  <div className="flex justify-between">
                    <span className="rounded-full border border-white/80 bg-white/75 px-3.5 py-1 text-xs font-semibold text-[#0F172A] backdrop-blur-md">
                      Est. Campus Collective
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F172A] text-white">
                      <Users className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="rounded-2xl border border-white/80 bg-white/80 p-5 backdrop-blur-xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                      Core Values
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-[#0F172A]">
                      Open Dialogue · Peer Mentorship · Financial Integrity
                    </p>
                  </div>
                </FlutedGlassPanel>
              </div>
            </div>
          </div>
        </article>

        {/* Card 2: Activity */}
        <article
          id="activity"
          className="group scroll-mt-24 rounded-[32px] bg-[#0F172A] p-7 text-white shadow-2xl shadow-[#0F172A]/20 transition-transform duration-500 sm:p-10 lg:sticky lg:top-24"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-6">
              <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-300">
                02 · Activity
              </span>

              <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-5xl">
                Weekly circles, debate labs &amp; stage camps.
              </h2>

              <p className="text-sm leading-relaxed text-white/75 sm:text-base">
                From casual Friday Speaking Cafés to parliamentary debate
                sparring, storytelling nights, and TOEFL/IELTS peer clinics—every
                week brings a hands-on session.
              </p>

              <div className="flex items-baseline gap-4 border-t border-white/15 pt-6">
                <span className="tabular-nums font-display text-5xl font-extrabold tracking-[-0.03em] text-blue-300 sm:text-6xl">
                  48+
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-white/65">
                  Interactive Sessions
                  <br />
                  Held Every Year
                </span>
              </div>

              <div>
                <a
                  href="#relations"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#0F172A]"
                >
                  See Community Relations
                  <ArrowDownRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[24px] border border-white/15 bg-[#16233F] p-7 lg:col-span-6 lg:min-h-[400px]">
              <div
                className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full opacity-70 blur-3xl transition-transform duration-700 group-hover:scale-110"
                style={{
                  background: "radial-gradient(circle, #2563EB 0%, rgba(37,99,235,0) 70%)",
                }}
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium">
                  Program Pillars
                </span>
                <Mic2 className="h-5 w-5 text-blue-300" />
              </div>

              <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { title: "Speaking Café", desc: "Themed open-floor discussions" },
                  { title: "Debate Lab", desc: "British Parliamentary practice" },
                  { title: "Public Speaking", desc: "MC, pitching & keynote drills" },
                  { title: "English Camp", desc: "Annual 2-day immersion retreat" },
                ].map((act) => (
                  <div
                    key={act.title}
                    className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition group-hover:bg-white/15"
                  >
                    <p className="font-display text-sm font-bold text-white">
                      {act.title}
                    </p>
                    <p className="mt-1 text-xs text-white/70">{act.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>

        {/* Card 3: Relations */}
        <article
          id="relations"
          className="group scroll-mt-24 rounded-[32px] bg-[#1E3A8A] p-7 text-white shadow-2xl shadow-[#1E3A8A]/25 transition-transform duration-500 sm:p-10 lg:sticky lg:top-28"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-6">
              <span className="inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-100">
                03 · Relations
              </span>

              <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-5xl">
                Connected across campuses &amp; alumni.
              </h2>

              <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                We co-host regional debate invitationals, guest-speaker series
                with international alumni, and joint cultural nights with partner
                student organizations.
              </p>

              <div className="flex items-baseline gap-4 border-t border-white/20 pt-6">
                <span className="tabular-nums font-display text-5xl font-extrabold tracking-[-0.03em] text-white sm:text-6xl">
                  15+
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-blue-100/80">
                  Partner Clubs &amp;
                  <br />
                  Alumni Networks
                </span>
              </div>

              <div>
                <a
                  href="#information"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#0F172A] transition hover:bg-blue-50"
                >
                  Open Information &amp; Treasury
                  <ArrowDownRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[24px] border border-white/20 bg-[#172D6E] p-7 lg:col-span-6 lg:min-h-[400px]">
              <div
                className="pointer-events-none absolute -bottom-12 -left-12 h-64 w-64 rounded-full opacity-60 blur-3xl transition-transform duration-700 group-hover:scale-110"
                style={{
                  background: "radial-gradient(circle, #0F172A 0%, rgba(15,23,42,0) 70%)",
                }}
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium">
                  External Network
                </span>
                <Globe2 className="h-5 w-5 text-blue-200" />
              </div>

              <div className="relative z-10 space-y-3">
                {[
                  {
                    icon: Award,
                    title: "Inter-Varsity Debate Circuit",
                    sub: "Joint adjudication & regional tournaments",
                  },
                  {
                    icon: MessageCircle,
                    title: "Alumni Career Dialogues",
                    sub: "Monthly English sharing with global graduates",
                  },
                ].map((rel) => {
                  const Icon = rel.icon;
                  return (
                    <div
                      key={rel.title}
                      className="flex items-start gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md"
                    >
                      <span className="rounded-full bg-white/15 p-2.5 text-white">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-display text-sm font-bold text-white">
                          {rel.title}
                        </p>
                        <p className="mt-0.5 text-xs text-blue-100/80">{rel.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </article>

        {/* Card 4: Information & Treasury Access (ONLY section with id_anggota & BPU Email login) */}
        <article
          id="information"
          className="scroll-mt-24 rounded-[32px] border border-slate-200 bg-white p-7 shadow-2xl shadow-[#0F172A]/10 sm:p-10 lg:sticky lg:top-32"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-6">
              <span className="inline-block rounded-full border border-[#1E3A8A]/20 bg-blue-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                04 · Information &amp; Treasury Access
              </span>

              <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-[#0F172A] sm:text-5xl">
                Transparent cash &amp; dues portal.
              </h2>

              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Members can enter their{" "}
                <strong className="font-semibold text-[#0F172A]">Member ID</strong>{" "}
                to open the live Cash Dashboard and check monthly dues status.
                BPU &amp; Treasurer officers can switch to{" "}
                <strong className="font-semibold text-[#1E3A8A]">
                  BPU / Admin Email
                </strong>{" "}
                to access the administrative panel.
              </p>

              <div className="flex items-baseline gap-4 border-t border-slate-100 pt-6">
                <span className="tabular-nums font-display text-5xl font-extrabold tracking-[-0.03em] text-[#0F172A] sm:text-6xl">
                  100%
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Real-Time Balance &amp;
                  <br />
                  Immutable Audit Trail
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <TreasuryAccessCard />
            </div>
          </div>
        </article>
      </section>

      {/* 4. Social Proof / Testimonials & FAQ (Asymmetric 2-column layout) */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left: Testimonials */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <span className="inline-block rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                Community Voices
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-4xl">
                Trusted by members &amp; oversight.
              </h2>
            </div>

            <div className="space-y-4">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className="rounded-[24px] border border-slate-200/90 bg-slate-50/70 p-6"
                >
                  <p className="text-sm leading-relaxed text-slate-700">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1E3A8A] font-display text-xs font-bold text-white">
                      {t.initials}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {t.name}
                      </p>
                      <p className="text-xs text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: FAQ Accordion */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <span className="inline-block rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                FAQ
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-4xl">
                Frequently asked questions.
              </h2>
            </div>

            <FaqAccordion />
          </div>
        </div>
      </section>

      {/* 5. Contact / CTA Card & Footer */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <ContactSection />
      </section>

      <footer className="border-t border-slate-200 bg-slate-50/70 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2.5 font-display text-xs font-extrabold uppercase tracking-[0.16em] text-[#0F172A]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#1E3A8A]" />
            English Club Project
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} English Club Treasury &amp; Community
            Portal.
          </p>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <a href="#about" className="hover:text-[#0F172A]">
              About
            </a>
            <a href="#activity" className="hover:text-[#0F172A]">
              Activity
            </a>
            <a href="#relations" className="hover:text-[#0F172A]">
              Relations
            </a>
            <a href="#information" className="hover:text-[#0F172A]">
              Information
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
