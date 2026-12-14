"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CalendarCheck,
  ExternalLink,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  Settings,
  Users,
  X,
} from "lucide-react";
import { AdminProvider, type AdminUser } from "./admin-context";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, treasurerOnly: false },
  { href: "/admin/dues", label: "Dues Periods", icon: CalendarCheck, treasurerOnly: false },
  { href: "/admin/income", label: "Income", icon: ArrowUpCircle, treasurerOnly: false },
  { href: "/admin/expenses", label: "Expenses", icon: ArrowDownCircle, treasurerOnly: false },
  { href: "/admin/proposals", label: "BPU Proposals", icon: MessageSquarePlus, treasurerOnly: false },
  { href: "/admin/members", label: "Members", icon: Users, treasurerOnly: false },
  { href: "/admin/reports", label: "Reports & Closing", icon: FileSpreadsheet, treasurerOnly: false },
  { href: "/admin/audit", label: "Audit Logs", icon: History, treasurerOnly: false },
  { href: "/admin/settings", label: "Settings", icon: Settings, treasurerOnly: true },
];

export function AdminShell({
  user,
  children,
}: {
  user: AdminUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.treasurerOnly || user.role === "TREASURER",
  );

  async function handleLogout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0F172A] px-4 py-6 text-white">
      <div>
        <div className="mb-8 px-3">
          <p className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">
            English Club
          </p>
          <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-blue-300">
            Treasury Panel
          </p>
        </div>

        <nav className="space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#1E3A8A] text-white shadow-sm shadow-blue-950/50"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/15 pt-4">
        <Link
          href="/rekap"
          className="flex items-center justify-between rounded-xl border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
        >
          <span>View Public Recap</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="rounded-xl bg-white/5 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-white">
            {user.name}
          </p>
          <p className="mt-0.5 text-[11px] uppercase tracking-wider text-blue-300">
            {user.role === "TREASURER" ? "Treasurer" : "BPU (Read-Only)"}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-red-900/70 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <AdminProvider user={user}>
      <div className="relative flex min-h-screen overflow-hidden bg-white text-[#0F172A]">
        {/* Ambient Modern Abstract Blur Orbs on White Background */}
        <div
          className="pointer-events-none fixed -top-32 right-0 h-96 w-96 rounded-full opacity-15 blur-3xl"
          style={{
            background: "radial-gradient(circle, #1E3A8A 0%, rgba(30,58,138,0) 70%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none fixed bottom-0 left-64 h-80 w-80 rounded-full opacity-10 blur-3xl"
          style={{
            background: "radial-gradient(circle, #2563EB 0%, rgba(37,99,235,0) 70%)",
          }}
          aria-hidden="true"
        />

        {/* Desktop Sidebar */}
        <aside className="relative z-20 hidden w-64 shrink-0 lg:block">
          <div className="sticky top-0 h-screen">{sidebarContent}</div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <div className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-xs" />
            <div
              className="relative z-10 h-full w-64"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-5 rounded-full p-1 text-white/80 hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebarContent}
            </div>
          </div>
        ) : null}

        {/* Main Workspace */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur-md lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-[#0F172A] hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#0F172A]">
              English Club Treasury
            </span>
            <span className="rounded-full bg-[#1E3A8A] px-2.5 py-0.5 text-[10px] font-semibold text-white">
              {user.role}
            </span>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
            {children}
          </main>
        </div>
      </div>
    </AdminProvider>
  );
}
