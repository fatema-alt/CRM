"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  DollarSign,
  Clock,
  Zap,
  Users,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  PhoneCall,
  MessageSquare,
  Sparkles,
  ShieldAlert,
  Flame,
  ArrowUpRight,
  Calendar,
  Layers,
} from "lucide-react";
import { formatCurrency, timeAgo } from "@/lib/utils";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3 text-zinc-400">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-medium tracking-wide">Syncing Conversion Engine...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Executive Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-5 sm:p-6 md:p-8 border border-white/[0.08] shadow-2xl">
        {/* Ambient background glow */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-semibold text-zinc-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Omnichannel Engine Active</span>
              <span className="text-zinc-600">•</span>
              <span className="text-indigo-400 font-mono-num">{stats?.orgName || "DigiSlash Agency"}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Conversion Cockpit & Team Velocity
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl leading-relaxed">
              Real-time pipeline analytics inspired by HubSpot, Zoho & ClickUp. Ingest every inquiry, maintain under-5m lead response SLAs, and maximize team closure rates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0 w-full sm:w-auto">
            <Link
              href="/pipeline"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-semibold text-xs px-5 py-3 rounded-2xl shadow-xl shadow-indigo-500/25 transition-all hover:scale-[1.02]"
            >
              <span>View Deal Kanban</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/leads"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/[0.08] text-xs font-medium px-4 py-3 rounded-2xl transition"
            >
              <span>All Leads</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Active Pipeline Value */}
        <div className="glass-panel glass-panel-hover p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Active Pipeline
            </span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-110 transition-transform">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-white font-mono-num tracking-tight">
              {formatCurrency(stats?.activePipelineValue || 0)}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[11px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                Active Deals
              </span>
              <span className="text-xs text-zinc-500">In qualification</span>
            </div>
          </div>
        </div>

        {/* Card 2: Closed Revenue */}
        <div className="glass-panel glass-panel-hover p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Closed Revenue
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-emerald-400 font-mono-num tracking-tight">
              {formatCurrency(stats?.totalWonRevenue || 0)}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                {stats?.wonDealsCount || 0} Deals Won
              </span>
              <span className="text-xs text-zinc-500">Total contracts</span>
            </div>
          </div>
        </div>

        {/* Card 3: Avg Response SLA */}
        <div className="glass-panel glass-panel-hover p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Avg First Response
            </span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-amber-400 font-mono-num tracking-tight">
              {stats?.avgResponseTime}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                Target &lt; {stats?.slaTargetMinutes || 5}m
              </span>
              <span className="text-xs text-zinc-500">21x conversion bump</span>
            </div>
          </div>
        </div>

        {/* Card 4: Conversion Rate */}
        <div className="glass-panel glass-panel-hover p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/40 to-transparent"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Conversion Rate
            </span>
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 group-hover:scale-110 transition-transform">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-white font-mono-num tracking-tight">
              {stats?.conversionRate}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[11px] font-semibold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-md">
                {stats?.totalLeads || 0} Total Leads
              </span>
              <span className="text-xs text-zinc-500">Inbound volume</span>
            </div>
          </div>
        </div>
      </div>

      {/* Speed-To-Lead Critical SLA Radar (Live DB) */}
      <div className="glass-panel p-5 rounded-2xl border border-red-500/20 bg-gradient-to-r from-red-950/20 via-zinc-950/40 to-transparent flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
              <Flame className="w-5 h-5 text-red-400 animate-pulse" />
            </div>
            {stats?.urgentLead && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-bold text-white">
                Live Speed-To-Lead Radar
              </h4>
              <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                stats?.urgentLead
                  ? "bg-red-500/15 text-red-300 border-red-500/30"
                  : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
              }`}>
                {stats?.urgentLead ? "Action Required" : "All Clear"}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              {stats?.urgentLead ? (
                <>
                  <strong className="text-zinc-200">{stats.urgentLead.name}</strong>
                  {stats.urgentLead.company ? ` (${stats.urgentLead.company})` : ""} — Inbound via {stats.urgentLead.channel} awaiting first contact
                  {stats.urgentLead.assignedTo?.name ? ` • Assigned: ${stats.urgentLead.assignedTo.name}` : ""}. Respond within {stats?.slaTargetMinutes || 5} minutes to earn +{stats?.slaBonusPoints ?? 25} rep win points.
                </>
              ) : (
                <>No uncontacted new leads waiting right now. Target response SLA: &lt; {stats?.slaTargetMinutes || 5}m.</>
              )}
            </p>
          </div>
        </div>

        <Link
          href="/pipeline"
          className="bg-red-500 hover:bg-red-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-red-500/20 transition-all hover:scale-105 shrink-0"
        >
          {stats?.urgentLead ? `Contact Now (< ${stats?.slaTargetMinutes || 5}m)` : "Open Pipeline"}
        </Link>
      </div>

      {/* Main Grid: ClickUp Action Center & Live Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: ClickUp Execution Priority (Live DB) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  ClickUp Team Action Items
                </h3>
                <p className="text-xs text-zinc-400">Live high-priority tasks assigned to your team</p>
              </div>
              <Link
                href="/tasks"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
              >
                <span>View All Tasks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {(stats?.priorityTasks || []).length > 0 ? (
                stats.priorityTasks.map((task: any) => {
                  const badgeStyle =
                    task.priority === "URGENT"
                      ? "text-red-400 bg-red-500/10 border-red-500/20"
                      : task.priority === "HIGH"
                      ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
                      : task.status === "IN_PROGRESS"
                      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                      : "text-blue-400 bg-blue-500/10 border-blue-500/20";

                  return (
                    <Link
                      key={task.id}
                      href="/tasks"
                      className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.14] transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          task.priority === "URGENT" ? "bg-red-500" : task.priority === "HIGH" ? "bg-amber-400" : "bg-indigo-400"
                        }`}></span>
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-zinc-200 truncate">
                            {task.title}
                          </h5>
                          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                            {task.lead ? `Lead: ${task.lead.name} (${task.lead.channel})` : "Internal Task"} • Rep: {task.assignedTo?.name || "Unassigned"} • {task.status.replace("_", " ")}
                          </p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono-num font-bold px-2.5 py-1 rounded-md border shrink-0 self-start sm:self-auto ${badgeStyle}`}>
                        {task.priority}
                      </span>
                    </Link>
                  );
                })
              ) : (
                <div className="p-8 text-center rounded-xl border border-dashed border-white/[0.08] text-xs text-zinc-500">
                  All tasks completed! Create a new task from the <Link href="/tasks" className="text-indigo-400 underline">Task Matrix</Link>.
                </div>
              )}
            </div>
          </div>

          {/* Omnichannel Website Connect Banner */}
          <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-indigo-500/20 bg-gradient-to-r from-indigo-950/30 to-purple-950/20">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                <Zap className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">
                  Universal Form Auto-Tracker (digislashagency.com)
                </h4>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Drop our 1-line script onto your site to auto-capture every visitor form with full UTM attribution.
                </p>
              </div>
            </div>
            <Link
              href="/integrations"
              className="text-xs font-semibold bg-white/[0.08] hover:bg-white/[0.12] text-white border border-white/[0.1] px-4 py-2 rounded-xl transition shrink-0"
            >
              Get Code &rarr;
            </Link>
          </div>
        </div>

        {/* Right 1 Col: Win-Win Leaderboard & Live Touchpoints */}
        <div className="space-y-4">
          {/* Win-Win Leaderboard Card */}
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-base">🏆</span>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Win-Win Leaderboard
                </h3>
              </div>
              <Link href="/team" className="text-xs text-amber-400 hover:text-amber-300 font-medium">
                Full Board &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {(stats?.topReps || []).map((rep: any, i: number) => (
                <div
                  key={rep.id}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono-num font-bold text-zinc-500 w-4">
                      #{i + 1}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 border border-white/10 flex items-center justify-center font-bold text-xs text-white">
                      {rep.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-200">{rep.name}</div>
                      <div className="text-[10px] text-zinc-500 font-mono-num">
                        {rep.dealsWonCount} deals won • {rep.avgResponseMin}m avg
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-extrabold text-amber-400 font-mono-num">
                      {rep.points} pts
                    </div>
                    <div className="text-[10px] text-emerald-400 font-mono-num font-semibold">
                      {formatCurrency(rep.totalRevenueWon)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Activity Stream */}
          <div className="glass-panel rounded-2xl p-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Live Touchpoint Stream</span>
            </h3>
            <div className="space-y-3.5">
              {(stats?.recentActivities || []).map((act: any) => (
                <div key={act.id} className="border-l-2 border-indigo-500/40 pl-3.5 py-0.5">
                  <div className="text-xs font-semibold text-zinc-200">{act.title}</div>
                  <div className="text-[10px] text-zinc-500 flex items-center justify-between mt-1">
                    <span className="font-medium text-zinc-400">{act.lead?.name || "System Ingest"}</span>
                    <span className="font-mono-num">{timeAgo(act.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
