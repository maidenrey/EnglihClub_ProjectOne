import { Clock, MapPin } from "lucide-react";
import { MotionProvider } from "@/components/landing/motion-provider";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";

const SCHEDULE = [
  {
    day: "Wednesday",
    time: "16:00 – 17:45 WIB",
    session: "Debate & Critical Thinking Lab",
    location: "Student Center · Room 204",
    detail: "Motion breakdown, 7-minute constructive speeches, and structured rebuttal practice.",
  },
  {
    day: "Friday",
    time: "15:30 – 17:30 WIB",
    session: "Speaking Café & Storytelling",
    location: "Campus Amphitheater / Lounge",
    detail: "Relaxed English-only group discussions, pronunciation games, and impromptu talks.",
  },
  {
    day: "Saturday (Bi-Weekly)",
    time: "09:30 – 11:30 WIB",
    session: "TOEFL / IELTS Peer Clinic",
    location: "Library Discussion Room B",
    detail: "Academic writing feedback, listening drills, and speaking mock interviews.",
  },
];

export default function WeeklySchedulePage() {
  return (
    <MotionProvider>
      <div className="min-h-screen bg-white text-[#0F172A]">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
          <div className="mb-12 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
              <Clock className="h-3.5 w-3.5" />
              Activity · 2.2 Weekly Schedule
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-[#0F172A] sm:text-6xl">
              Weekly Schedule
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Consistent weekly practice keeps fluency sharp. All registered
              members are welcome to join any track.
            </p>
          </div>

          <div className="space-y-5">
            {SCHEDULE.map((item) => (
              <div
                key={item.session}
                data-reveal="fade-up"
                className="flex flex-col justify-between gap-6 rounded-[28px] border border-slate-200 bg-white p-7 shadow-lg shadow-[#0F172A]/5 md:flex-row md:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#1E3A8A] px-3.5 py-1 text-xs font-semibold text-white">
                      {item.day}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                      {item.time}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                    {item.session}
                  </h2>
                  <p className="max-w-xl text-sm text-slate-600">{item.detail}</p>
                </div>

                <div className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-[#0F172A]">
                  <MapPin className="h-4 w-4 text-[#1E3A8A]" />
                  {item.location}
                </div>
              </div>
            ))}
          </div>
        </main>
        <SiteFooter />
      </div>
    </MotionProvider>
  );
}
