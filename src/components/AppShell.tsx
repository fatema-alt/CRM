"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Kanban,
  Users,
  CheckSquare,
  Trophy,
  Share2,
  Zap,
  Clock,
  ArrowUpRight,
  Sparkles,
  Search,
  TrendingUp,
  Settings,
  CreditCard,
  Menu,
  X,
  Timer,
} from "lucide-react";
import { UserProfileFooter } from "./UserProfileFooter";

function SidebarContent({ onClose, showCloseBtn }: { onClose?: () => void; showCloseBtn?: boolean }) {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Conversion Cockpit", icon: LayoutDashboard, tag: "Live", badgeColor: "text-zinc-400" },
    { href: "/inbox", label: "Omnichannel Inbox", icon: Share2, tag: "2-Way", badgeColor: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" },
    { href: "/pipeline", label: "Deal Pipeline", icon: Kanban, dot: true },
    { href: "/leads", label: "All Leads & Ingestion", icon: Users },
    { href: "/tasks", label: "ClickUp Task Matrix", icon: CheckSquare, tag: "SLA", badgeColor: "bg-red-500/10 text-red-400 border border-red-500/20" },
    { href: "/time-tracker", label: "TimeSlash Tracker", icon: Timer, tag: "Live", badgeColor: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" },
    { href: "/team", label: "Win-Win Scoreboard", icon: Trophy, tag: "🥇" },
    { href: "/commissions", label: "Commission Payouts", icon: Zap, tag: "Tiered", badgeColor: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" },
    { href: "/analytics", label: "Marketing Attribution", icon: TrendingUp, tag: "ROI", badgeColor: "text-purple-400" },
    { href: "/integrations", label: "Omnichannel Setup", icon: Share2, tag: "Auto", badgeColor: "text-emerald-400" },
    { href: "/billing", label: "Billing & Plans", icon: CreditCard, tag: "SaaS", badgeColor: "text-emerald-400" },
    { href: "/settings", label: "Agency Settings", icon: Settings, tag: "Admin", badgeColor: "text-amber-400 font-bold" },
  ];

  return (
    <div className="flex flex-col justify-between h-full overflow-y-auto">
      <div>
        {/* Header Brand */}
        <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
          <Link href="/" onClick={onClose} className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-300">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0c0d14]"></span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-tight text-white group-hover:text-indigo-200 transition">
                  DigiSlash
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  CRM
                </span>
              </div>
              <span className="text-[11px] text-zinc-400 font-medium">Conversion Engine</span>
            </div>
          </Link>

          {showCloseBtn && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] transition md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Quick Search Bar trigger */}
        <div className="px-3 pt-4 pb-2">
          <Link
            href="/leads"
            onClick={onClose}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] text-xs text-zinc-400 hover:text-zinc-200 transition group"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300" />
              <span>Search deals, leads...</span>
            </div>
            <kbd className="text-[10px] font-mono-num bg-white/[0.06] border border-white/[0.08] px-1.5 py-0.5 rounded text-zinc-400">
              ⌘K
            </kbd>
          </Link>
        </div>

        {/* Navigation Section */}
        <div className="px-3 py-2">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Main Workspace
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                    isActive
                      ? "text-white bg-white/[0.08] border border-white/[0.1] shadow-sm"
                      : "text-zinc-400 hover:text-white hover:bg-white/[0.04] border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-1 rounded-lg border transition ${
                        isActive
                          ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30"
                          : "bg-white/[0.03] text-zinc-400 border-white/[0.06] group-hover:text-zinc-200"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{item.label}</span>
                  </div>

                  {item.tag && (
                    <span className={`text-[10px] font-mono-num px-1.5 py-0.2 rounded ${item.badgeColor || "text-zinc-400"}`}>
                      {item.tag}
                    </span>
                  )}
                  {item.dot && <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Card: Speed-To-Lead SLA & User Profile */}
      <div className="p-3 space-y-3 mt-4">
        <div className="p-3.5 rounded-2xl bg-gradient-to-b from-indigo-950/40 via-purple-950/20 to-zinc-950/60 border border-indigo-500/20 shadow-lg relative overflow-hidden group">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-indigo-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-400" /> Speed-to-Lead SLA
            </span>
            <span className="text-[10px] font-mono-num font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md">
              &lt; 5m target
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-snug">
            First response within 5 mins yields <strong className="text-white">21x higher</strong> close rate.
          </p>
          <div className="mt-2.5 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px]">
            <span className="text-zinc-400">Rep Win Incentive:</span>
            <span className="font-bold text-amber-400 font-mono-num">+25 pts / lead</span>
          </div>
        </div>

        <UserProfileFooter />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auto-close mobile drawer when pathname changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isCleanPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/landing" ||
    pathname.startsWith("/quote");

  if (isCleanPage) {
    return <div className="min-h-screen bg-[#08090d] text-white flex flex-col">{children}</div>;
  }

  return (
    <div className="min-h-screen flex selection:bg-indigo-500/30 selection:text-indigo-200 bg-[#08090d]">
      {/* 1. Desktop Persistent Sidebar */}
      <aside className="hidden md:flex w-[270px] border-r border-white/[0.06] bg-[#0c0d14]/90 backdrop-blur-2xl flex-col justify-between shrink-0 h-screen sticky top-0 z-40">
        <SidebarContent />
      </aside>

      {/* 2. Mobile Sliding Drawer & Backdrop */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Sliding Aside */}
          <aside className="fixed inset-y-0 left-0 w-[280px] max-w-[85vw] bg-[#0c0d14] border-r border-white/[0.08] z-50 flex flex-col justify-between shadow-2xl">
            <SidebarContent onClose={() => setMobileMenuOpen(false)} showCloseBtn />
          </aside>
        </div>
      )}

      {/* 3. Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen w-full min-w-0 overflow-y-auto">
        {/* Topbar Header */}
        <header className="h-16 border-b border-white/[0.06] bg-[#0c0d14]/80 backdrop-blur-xl px-4 sm:px-6 md:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Hamburger Button on Mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.05] transition"
              aria-label="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[11px] font-semibold text-emerald-300">Live Engine</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400">
              <span>Domain:</span>
              <span className="text-zinc-200 font-mono-num font-semibold">crm.digislashagency.com</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/integrations"
              className="hidden lg:flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] px-3.5 py-1.5 rounded-xl transition"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Embed Tracker</span>
            </Link>

            <a
              href="https://digislashagency.com"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1 text-xs text-zinc-400 hover:text-white bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.06] px-3 py-1.5 rounded-xl transition"
            >
              <span>Live Website</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <Link
              href="/leads"
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-semibold text-[11px] sm:text-xs px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:scale-105 shrink-0"
            >
              <span>+ Ingest Lead</span>
            </Link>
          </div>
        </header>

        {/* Responsive Page Content */}
        <main className="p-4 sm:p-6 md:p-8 flex-1 w-full max-w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
