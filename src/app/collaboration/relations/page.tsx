import Link from "next/link";
import { ArrowUpRight, Globe2, Handshake } from "lucide-react";
import { MotionProvider } from "@/components/landing/motion-provider";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";

const PARTNERS = [
  {
    name: "Inter-Varsity Debate Alliance",
    type: "Academic & Debate",
    desc: "Joint sparring sessions, regional tournament adjudication, and shared debate workshops across 8 universities.",
  },
  {
    name: "Campus Creative Media Guild",
    type: "Media & Storytelling",
    desc: "Co-producing bilingual podcast episodes, documentary recaps, and campus journalism features.",
  },
  {
    name: "Global Alumni Mentorship Circle",
    type: "Career & Scholarship",
    desc: "Monthly English Q&A clinics covering international scholarships, CV reviews, and interview prep.",
  },
  {
    name: "Student Cultural Exchange Forum",
    type: "Cross-Community",
    desc: "Hosting international student mixers and annual cultural night showcases.",
  },
];

export default function RelationsPage() {
  return (
    <MotionProvider>
      <div className="min-h-screen bg-white text-[#0F172A]">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                <Globe2 className="h-3.5 w-3.5" />
                Collaboration · 3.2 Relations
              </span>
              <h1 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-[#0F172A] sm:text-6xl">
                Organization Relations
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                We actively partner with sister English clubs, student media,
                and alumni networks to expand real-world speaking stages.
              </p>
            </div>
            <Link
              href="/#contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0F172A] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#1E3A8A]"
            >
              Propose Partnership
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {PARTNERS.map((partner) => (
              <article
                key={partner.name}
                data-reveal="fade-up"
                className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-lg shadow-[#0F172A]/5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#1E3A8A]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">
                    {partner.type}
                  </span>
                  <Handshake className="h-5 w-5 text-[#1E3A8A]" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-[#0F172A]">
                  {partner.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {partner.desc}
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
