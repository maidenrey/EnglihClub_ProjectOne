import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GsapHero } from "@/components/landing/gsap-hero";
import { MotionProvider } from "@/components/landing/motion-provider";
import { Navbar } from "@/components/landing/navbar";
import { PhotoMarquee } from "@/components/landing/photo-marquee";
import { SiteFooter } from "@/components/landing/site-footer";
import { TreasuryAccessCard } from "@/components/landing/treasury-access-card";

export default function LandingPage() {
  return (
    <MotionProvider>
      <div className="min-h-screen bg-white text-[#0F172A]">
        <Navbar />

        {/* 1. Hero Section */}
        <GsapHero />

        {/* 2. About Us (Lorem Ipsum, unified white background, no divider) */}
        <section
          id="about"
          data-reveal="fade-up"
          className="mx-auto max-w-6xl scroll-mt-28 bg-white px-6 py-20 lg:py-24"
        >
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                About Us
              </p>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-[#0F172A] sm:text-4xl">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              </h2>
              <div className="pt-2">
                <Link
                  href="/structure"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#1E3A8A] hover:text-[#1E3A8A]"
                >
                  View Member Structure
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="space-y-4 rounded-[24px] border border-slate-200 bg-slate-50/70 p-7 text-sm leading-relaxed text-slate-600 sm:p-9 sm:text-base lg:col-span-7">
              <p>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
                enim ad minim veniam, quis nostrud exercitation ullamco laboris
                nisi ut aliquip ex ea commodo consequat.
              </p>
              <p>
                Duis aute irure dolor in reprehenderit in voluptate velit esse
                cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat
                cupidatat non proident, sunt in culpa qui officia deserunt
                mollit anim id est laborum.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Member Portal (id_anggota -> /rekap + BPU/Admin login) */}
        <section
          id="portal"
          data-reveal="fade-up"
          className="mx-auto max-w-6xl scroll-mt-28 bg-white px-6 pb-20"
        >
          <div className="grid grid-cols-1 items-center gap-10 rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                Member Portal
              </p>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-[#0F172A] sm:text-4xl">
                Access the live cash dashboard.
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Enter your registered{" "}
                <strong className="font-semibold text-[#0F172A]">Member ID</strong>{" "}
                to view the club&apos;s real-time cash balance, monthly cashflow,
                and your dues status. BPU &amp; Treasurer officers can switch
                tabs to sign in with their email.
              </p>
            </div>

            <div className="lg:col-span-6">
              <TreasuryAccessCard />
            </div>
          </div>
        </section>

        {/* 4. Photo Gallery Marquee (scrolls left, pauses on hover, 3D portrait glass) */}
        <PhotoMarquee />

        {/* 5. Footer */}
        <SiteFooter />
      </div>
    </MotionProvider>
  );
}
