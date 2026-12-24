"use client";

import { useEffect, useState } from "react";
import {
  Trophy,
  Medal,
  Award,
  TrendingUp,
  Clock,
  CheckCircle2,
  DollarSign,
  Zap,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function TeamScoreboardPage() {
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/team")
      .then((res) => res.json())
      .then((data) => {
        setTeam(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-5 sm:p-8 border border-amber-500/20 shadow-2xl bg-gradient-to-r from-amber-950/20 via-zinc-950/40 to-transparent">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Win-Win Incentive Engine</span>
              <span className="text-zinc-600">•</span>
              <span>ClickUp Inspired Accountability</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Team Velocity & Activity Scoreboard</span>
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl leading-relaxed">
              Measure individual speed-to-lead response, closed contracts, and completed tasks to award performance commissions and win-win bonuses.
            </p>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-amber-500/20 text-right shrink-0">
            <div className="text-[11px] font-semibold text-zinc-400">Response SLA (&lt; 5m):</div>
            <div className="text-base font-extrabold text-amber-400 font-mono-num">+25 pts per lead</div>
            <div className="text-[11px] text-emerald-400 font-mono-num mt-1 font-semibold">Deal Won: +100 pts</div>
          </div>
        </div>
      </div>

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {team.slice(0, 3).map((rep, idx) => (
          <div
            key={rep.id}
            className={`p-6 rounded-3xl glass-panel relative flex flex-col justify-between border ${
              idx === 0
                ? "border-amber-500/40 bg-gradient-to-b from-amber-950/20 to-transparent shadow-2xl shadow-amber-950/20"
                : "border-white/[0.08]"
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <span className="text-3xl">{MEDALS[idx]}</span>
                <div>
                  <h3 className="font-bold text-sm text-white">{rep.name}</h3>
                  <span className="text-[11px] text-zinc-400 font-medium">{rep.role}</span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-2xl font-black text-amber-400 font-mono-num">{rep.points}</div>
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">
                  Win Points
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-white/[0.06]">
              <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/[0.04]">
                <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">
                  Deals Won
                </span>
                <span className="text-sm font-extrabold text-emerald-400 font-mono-num">
                  {rep.dealsWonCount} deals
                </span>
              </div>

              <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/[0.04]">
                <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">
                  Revenue Won
                </span>
                <span className="text-sm font-extrabold text-white font-mono-num">
                  {formatCurrency(rep.totalRevenueWon)}
                </span>
              </div>

              <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/[0.04]">
                <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">
                  Avg Response
                </span>
                <span className="text-sm font-extrabold text-amber-400 font-mono-num">
                  {rep.avgResponseMin}m
                </span>
              </div>

              <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/[0.04]">
                <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">
                  Tasks Closed
                </span>
                <span className="text-sm font-extrabold text-indigo-400 font-mono-num">
                  {rep._count?.tasks || 0}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Full Team Performance Table */}
      <div className="glass-panel rounded-2xl overflow-x-auto shadow-2xl">
        <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            All Representatives & Commission Metrics
          </h3>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.02] border-b border-white/[0.06] text-zinc-400 uppercase text-[10px] tracking-wider font-bold">
            <tr>
              <th className="px-6 py-4">Rank & Member</th>
              <th className="px-6 py-4">Total Points</th>
              <th className="px-6 py-4">First Response SLA</th>
              <th className="px-6 py-4">Active Leads</th>
              <th className="px-6 py-4">Contracts Closed</th>
              <th className="px-6 py-4">Total Revenue</th>
              <th className="px-6 py-4">Commission Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] text-zinc-300">
            {team.map((rep, idx) => (
              <tr key={rep.id} className="hover:bg-white/[0.02] transition">
                <td className="px-6 py-4 flex items-center gap-3">
                  <span className="font-bold text-zinc-500 font-mono-num w-4">#{idx + 1}</span>
                  <div>
                    <div className="font-bold text-white text-sm">{rep.name}</div>
                    <div className="text-[11px] text-zinc-500 font-mono-num">{rep.email}</div>
                  </div>
                </td>

                <td className="px-6 py-4 font-black text-amber-400 font-mono-num text-sm">
                  {rep.points} pts
                </td>

                <td className="px-6 py-4">
                  <span className="text-emerald-400 font-bold font-mono-num bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                    {rep.avgResponseMin} mins
                  </span>
                </td>

                <td className="px-6 py-4 font-mono-num font-semibold text-zinc-300">
                  {rep._count?.leads || 0}
                </td>

                <td className="px-6 py-4 font-bold text-emerald-400 font-mono-num">
                  {rep.dealsWonCount} deals
                </td>

                <td className="px-6 py-4 font-extrabold text-white font-mono-num">
                  {formatCurrency(rep.totalRevenueWon)}
                </td>

                <td className="px-6 py-4">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    {rep.points > 500 ? "Tier 1 (High Commission)" : "Tier 2 Standard"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
