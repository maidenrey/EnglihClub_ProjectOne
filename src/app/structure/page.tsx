import { Users } from "lucide-react";
import { MotionProvider } from "@/components/landing/motion-provider";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";

const LEADERSHIP = [
  { role: "President", name: "Chairperson", division: "Executive Board", desc: "Leads strategic direction, campus representation, and inter-division alignment." },
  { role: "Vice President", name: "Deputy Chair", division: "Executive Board", desc: "Coordinates internal operations, member engagement, and program quality." },
  { role: "Treasurer", name: "Bendahara", division: "Finance & Treasury", desc: "Manages cash inflows, monthly dues, receipt-backed expenses, and book closings." },
  { role: "Oversight Board", name: "BPU", division: "Audit & Supervision", desc: "Reviews financial reports, audit logs, and submits expense or correction proposals." },
];

const DIVISIONS = [
  { name: "Debate & Public Speaking", lead: "2 Coordinators", focus: "British Parliamentary labs, adjudication clinics, and stage confidence." },
  { name: "Education & Curriculum", lead: "2 Coordinators", focus: "Speaking Café topics, grammar clinics, and peer mentoring." },
  { name: "External Relations", lead: "2 Coordinators", focus: "Cross-campus partnerships, alumni dialogues, and sponsorships." },
  { name: "Media & Documentation", lead: "2 Coordinators", focus: "Visual storytelling, event recaps, and digital publications." },
];

export default function MemberStructurePage() {
  return (
    <MotionProvider>
      <div className="min-h-screen bg-white text-[#0F172A]">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
          <div className="mb-12 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
              <Users className="h-3.5 w-3.5" />
              About · 1.2 Member Structure
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-[#0F172A] sm:text-6xl">
              Organization Structure
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Our governance separates executive leadership, operational
              divisions, and financial oversight for clear accountability.
            </p>
          </div>

          <section className="mb-14 grid grid-cols-1 gap-5 md:grid-cols-2">
            {LEADERSHIP.map((item) => (
              <div
                key={item.role}
                data-reveal="fade-up"
                className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-lg shadow-[#0F172A]/5"
              >
                <span className="rounded-full bg-[#1E3A8A]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">
                  {item.division}
                </span>
                <h2 className="mt-4 font-display text-2xl font-bold text-[#0F172A]">
                  {item.role}
                </h2>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {item.name}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </section>

          <section>
            <h2 className="mb-6 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              Operational Divisions
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {DIVISIONS.map((div) => (
                <div
                  key={div.name}
                  data-reveal="fade-up"
                  className="rounded-[24px] border border-slate-200 bg-slate-50/75 p-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-[#0F172A]">
                      {div.name}
                    </h3>
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
                      {div.lead}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{div.focus}</p>
                </div>
              ))}
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
    </MotionProvider>
  );
}
