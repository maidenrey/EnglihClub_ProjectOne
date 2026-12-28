"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";

const NAV_GROUPS = [
  {
    label: "About",
    items: [
      { label: "About Us", href: "/#about", desc: "Story & background" },
      { label: "Vision & Mission", href: "/vision-mission", desc: "Club purpose & goals" },
      { label: "Member Structure", href: "/structure", desc: "Board & divisions" },
    ],
  },
  {
    label: "Activity",
    items: [
      { label: "Periodic Program", href: "/activity/periodic-program", desc: "Annual & flagship events" },
      { label: "Weekly Schedule", href: "/activity/weekly-schedule", desc: "Regular club sessions" },
    ],
  },
  {
    label: "Collaboration",
    items: [
      { label: "Contact Us", href: "/#contact", desc: "Collaboration form" },
      { label: "Relations", href: "/collaboration/relations", desc: "Partner organizations" },
    ],
  },
];

export function Navbar() {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2">
      <nav className="relative flex items-center justify-between rounded-full border border-slate-200/85 bg-white/85 px-4 py-2.5 shadow-lg shadow-[#0F172A]/5 backdrop-blur-xl sm:px-5">
        <Link
          href="/"
          className="flex items-center gap-2.5 pl-1 font-display text-xs font-extrabold uppercase tracking-[0.16em] text-[#0F172A] sm:text-sm"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#1E3A8A]" />
          English Club
        </Link>

        {/* Desktop Menu with Submenus */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_GROUPS.map((group) => {
            const isOpen = openDropdown === group.label;
            return (
              <div
                key={group.label}
                className="relative"
                onMouseEnter={() => setOpenDropdown(group.label)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown(isOpen ? null : group.label)}
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-[#0F172A]"
                >
                  {group.label}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen ? (
                  <div className="absolute left-0 top-full pt-2">
                    <div className="w-60 rounded-[20px] border border-slate-200/90 bg-white/95 p-2 shadow-xl shadow-[#0F172A]/10 backdrop-blur-xl">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenDropdown(null)}
                          className="block rounded-xl px-3.5 py-2.5 transition hover:bg-slate-50"
                        >
                          <p className="text-xs font-semibold text-[#0F172A]">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {item.desc}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Right CTA: Join With Us + Mobile Toggle */}
        <div className="flex items-center gap-2">
          <Link
            href="/join"
            className="hidden items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E3A8A] sm:inline-flex"
          >
            Join With Us
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-2 text-[#0F172A] hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen ? (
        <div className="mt-2 rounded-[24px] border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-xl md:hidden">
          <div className="space-y-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="px-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                  {group.label}
                </p>
                <div className="mt-1 space-y-1">
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-xl px-2.5 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-100"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <div className="border-t border-slate-200 pt-3">
              <Link
                href="/join"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white"
              >
                Join With Us
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
