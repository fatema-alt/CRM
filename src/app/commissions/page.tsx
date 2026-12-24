"use client";

import { useEffect, useState } from "react";
import {
  DollarSign,
  TrendingUp,
  Award,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Zap,
  Percent,
  Wallet,
  Users,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function CommissionsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingRepId, setSavingRepId] = useState<string | null>(null);

  const loadCommissions = () => {
    fetch("/api/commissions")
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadCommissions();
  }, []);

  const handleToggleApprovePayout = async (rep: any) => {
    setSavingRepId(rep.id);
    try {
      const res = await fetch("/api/commissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repId: rep.id,
          amount: rep.totalPayout,
          revoke: Boolean(rep.approved),
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to update payout status");
      } else {
        loadCommissions();
      }
    } finally {
      setSavingRepId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3 text-zinc-400">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-medium tracking-wide">Calculating Win-Win Commissions...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-5 sm:p-8 border border-emerald-500/20 shadow-2xl bg-gradient-to-r from-emerald-950/20 via-zinc-950/40 to-transparent">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-300">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Win-Win Commission Engine</span>
              <span className="text-zinc-600">•</span>
              <span>Synced with Agency Settings</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Commission & Performance Payouts</span>
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl leading-relaxed">
              Align team compensation directly with speed-to-lead response and deal closure. Reps maintain &lt;{data?.rates?.slaTargetMinutes ?? 5}m response times to unlock higher commission tiers (+${data?.rates?.bonusMultiplier ?? 5}/pt bonus).
            </p>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-emerald-500/20 text-right shrink-0">
            <span className="text-[11px] font-semibold text-zinc-400 block">Total Team Payout Pool</span>
            <div className="text-2xl font-black text-emerald-400 font-mono-num">
              {formatCurrency(data?.totalCommissionsEarned || 0)}
            </div>
            <span className="text-[10px] text-zinc-500 mt-0.5 block">From {formatCurrency(data?.totalAgencyWon || 0)} agency revenue</span>
          </div>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Total Agency Won
            </span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white font-mono-num mt-3">
            {formatCurrency(data?.totalAgencyWon || 0)}
          </div>
          <span className="text-xs text-zinc-500 mt-1 block">Closed revenue this period</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Total Team Payouts
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono-num mt-3">
            {formatCurrency(data?.totalCommissionsEarned || 0)}
          </div>
          <span className="text-xs text-zinc-500 mt-1 block">Commissions + SLA bonuses</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Avg Commission Rate
            </span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono-num mt-3">
            {data?.avgCommissionRate || "0%"}
          </div>
          <span className="text-xs text-zinc-500 mt-1 block">SLA performance weighted</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Active Sales Reps
            </span>
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white font-mono-num mt-3">
            {data?.repCommissions?.length || 0} Reps
          </div>
          <span className="text-xs text-zinc-500 mt-1 block">100% on performance tiers</span>
        </div>
      </div>

      {/* Rep Commission Cards */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Individual Representative Payout Statements
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(data?.repCommissions || []).map((rep: any) => {
            const isApproved = Boolean(rep.approved);
            const isSaving = savingRepId === rep.id;

            return (
              <div
                key={rep.id}
                className="glass-panel p-6 rounded-3xl border border-white/[0.08] shadow-2xl flex flex-col justify-between space-y-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-base font-bold text-white truncate">{rep.name}</h4>
                      <span className="text-[11px] text-zinc-400 font-mono-num block truncate">{rep.email}</span>
                    </div>
                    <span className={`text-[10px] font-bold font-mono-num px-2.5 py-1 rounded-md border uppercase tracking-wider shrink-0 ${rep.tierBadge}`}>
                      {rep.tier}
                    </span>
                  </div>

                  {/* Financial Metrics */}
                  <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-white/[0.06]">
                    <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/[0.04]">
                      <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">
                        Closed Cash
                      </span>
                      <span className="text-sm font-black text-white font-mono-num">
                        {formatCurrency(rep.totalRevenueWon)}
                      </span>
                    </div>

                    <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/[0.04]">
                      <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">
                        Commission Rate
                      </span>
                      <span className="text-sm font-black text-indigo-400 font-mono-num">
                        {rep.commissionRate}
                      </span>
                    </div>

                    <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/[0.04]">
                      <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">
                        SLA Compliance
                      </span>
                      <span className="text-sm font-black text-emerald-400 font-mono-num">
                        {rep.slaComplianceRate}
                      </span>
                    </div>

                    <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/[0.04]">
                      <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">
                        Points Pool
                      </span>
                      <span className="text-sm font-black text-amber-400 font-mono-num">
                        {rep.points} pts
                      </span>
                    </div>

                    <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/[0.04] col-span-2 flex items-center justify-between">
                      <span className="text-[10px] text-cyan-400 font-semibold uppercase tracking-wider">
                        TimeSlash Hours ({rep.trackedHours ?? 0}h × ${rep.hourlyRateUsd ?? 8}/hr)
                      </span>
                      <span className="text-sm font-black text-cyan-300 font-mono-num">
                        {formatCurrency(rep.hourlyEarnings ?? 0)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Total Payout Bar */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] text-zinc-400 block font-semibold">Total Payout Due</span>
                      <span className="text-lg font-black text-emerald-400 font-mono-num">
                        {formatCurrency(rep.totalPayout)}
                      </span>
                    </div>

                    {data?.canApprove ? (
                      <button
                        onClick={() => handleToggleApprovePayout(rep)}
                        disabled={isSaving}
                        className={`text-xs font-bold px-3.5 py-2 rounded-xl transition shrink-0 disabled:opacity-50 ${
                          isApproved
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 hover:scale-105"
                        }`}
                      >
                        {isSaving ? "Saving..." : isApproved ? "✓ Approved" : "Approve Payout"}
                      </button>
                    ) : (
                      <span className={`text-[11px] font-bold px-3 py-1.5 rounded-xl border ${
                        isApproved
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                          : "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                      }`}>
                        {isApproved ? "✓ Approved" : "Pending"}
                      </span>
                    )}
                  </div>
                  {isApproved && rep.approvedAt && (
                    <div className="text-[10px] text-emerald-400/80 font-mono-num">
                      Saved permanently • Approved by {rep.approvedBy || "Admin"} on {new Date(rep.approvedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tier Rules Reference */}
      <div className="glass-panel p-6 rounded-3xl border border-white/[0.08]">
        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
          Win-Win Compensation Tier System (Live from Settings)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-1">
            <div className="text-amber-400 font-bold text-sm">Tier 1: Elite Closer ({data?.rates?.tier1Rate ?? 12}%)</div>
            <p className="text-zinc-400 text-[11px]">
              &gt; 500 Win Points OR &gt; 80% Speed-to-Lead SLA compliance (&lt;{data?.rates?.slaTargetMinutes ?? 5}m response time). Max commission bracket.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-1">
            <div className="text-indigo-400 font-bold text-sm">Tier 2: High Velocity ({data?.rates?.tier2Rate ?? 10}%)</div>
            <p className="text-zinc-400 text-[11px]">
              &gt; 300 Win Points OR &gt; 60% Speed-to-Lead SLA compliance. Above standard closing commission.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-1">
            <div className="text-zinc-400 font-bold text-sm">Tier 3: Standard Base ({data?.rates?.tier3Rate ?? 8}%)</div>
            <p className="text-zinc-400 text-[11px]">
              Entry level sales rep commission. Can be upgraded immediately upon hitting SLA benchmarks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
