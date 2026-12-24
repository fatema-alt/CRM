"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  BarChart3,
  Layers,
  ArrowRight,
  Flame,
  Globe,
  MessageCircle,
  Share2,
  DollarSign,
  Zap,
  Target,
  Sparkles,
  PieChart,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const CHANNEL_ICONS: Record<string, any> = {
  WEBSITE: Globe,
  WHATSAPP: MessageCircle,
  FACEBOOK: Share2,
  CUSTOM_FORM: Target,
  MANUAL: UsersIcon,
};

function UsersIcon(props: any) {
  return <Target {...props} />;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3 text-zinc-400">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-medium tracking-wide">Synthesizing Marketing Attribution & ROI...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-5 sm:p-8 border border-purple-500/20 shadow-2xl bg-gradient-to-r from-purple-950/20 via-zinc-950/40 to-transparent">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-300">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Marketing Attribution & Conversion Funnel</span>
              <span className="text-zinc-600">•</span>
              <span>Full Inbound ROI Engine</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Conversion Funnel & Revenue Attribution</span>
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl leading-relaxed">
              Track exactly which marketing campaigns, ad platforms, and channels bring actual paying clients into your agency.
            </p>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-purple-500/20 text-right shrink-0">
            <span className="text-[11px] font-semibold text-zinc-400 block">Total Inbound Pipeline</span>
            <div className="text-2xl font-black text-white font-mono-num">
              {data?.totalLeads || 0} Inquiries
            </div>
            <span className="text-[10px] text-purple-400 mt-0.5 block font-semibold">Tracked across all sources</span>
          </div>
        </div>
      </div>

      {/* Visual Conversion Funnel */}
      <div className="glass-panel p-5 sm:p-8 rounded-3xl border border-white/[0.08] shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              5-Stage Conversion Velocity Funnel
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Drop-off analysis from initial visitor submission to closed won contracts.
            </p>
          </div>
          <span className="text-xs font-mono-num font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            End-to-End Tracking
          </span>
        </div>

        {/* Funnel Visual Bars */}
        <div className="space-y-3.5 pt-2">
          {(data?.funnel || []).map((step: any, i: number) => (
            <div key={i} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-zinc-200 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-white/[0.06] flex items-center justify-center font-mono-num text-[10px] text-zinc-400">
                    {i + 1}
                  </span>
                  <span>{step.stage}</span>
                </span>
                <span className="font-mono-num font-bold text-white">
                  {step.count} leads ({step.pct})
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-3 w-full bg-white/[0.04] rounded-full overflow-hidden border border-white/[0.06] p-0.5">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${step.color} transition-all duration-500`}
                  style={{ width: step.pct === "0%" ? "4%" : step.pct }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Speed-to-lead Impact Radar Card */}
      <div className="glass-panel p-6 rounded-3xl border border-amber-500/20 bg-gradient-to-r from-amber-950/20 via-zinc-950/30 to-transparent flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-white">Speed-to-Lead Conversion Multiplier</h4>
              <span className="text-[10px] font-bold font-mono-num px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {data?.speedImpact?.bumpMultiplier} Higher Win Rate
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1 max-w-xl">
              Leads contacted within 5 minutes convert at <strong className="text-emerald-400">{data?.speedImpact?.under5mRate}</strong>, compared to only <strong className="text-red-400">{data?.speedImpact?.over5mRate}</strong> for leads contacted after 30 minutes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-center p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] min-w-[100px]">
            <span className="text-[10px] text-zinc-500 font-semibold block uppercase">&lt; 5m SLA</span>
            <span className="text-lg font-black text-emerald-400 font-mono-num">{data?.speedImpact?.under5mRate}</span>
          </div>
          <div className="text-center p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] min-w-[100px]">
            <span className="text-[10px] text-zinc-500 font-semibold block uppercase">&gt; 30m</span>
            <span className="text-lg font-black text-red-400 font-mono-num">{data?.speedImpact?.over5mRate}</span>
          </div>
        </div>
      </div>

      {/* Inbound Channel Performance Grid */}
      <div className="glass-panel rounded-3xl overflow-x-auto border border-white/[0.08] shadow-2xl">
        <div className="p-6 border-b border-white/[0.06] flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Channel Revenue & Win Rate Comparison
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">Which channels yield the highest dollar contracts</p>
          </div>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.02] border-b border-white/[0.06] text-zinc-400 uppercase text-[10px] tracking-wider font-bold">
            <tr>
              <th className="px-6 py-4">Inbound Channel</th>
              <th className="px-6 py-4">Total Leads</th>
              <th className="px-6 py-4">Contracts Won</th>
              <th className="px-6 py-4">Conversion Rate</th>
              <th className="px-6 py-4">Average Deal Size</th>
              <th className="px-6 py-4">Closed Cash</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] text-zinc-300">
            {(data?.channelStats || []).map((ch: any) => (
              <tr key={ch.channel} className="hover:bg-white/[0.02] transition">
                <td className="px-6 py-4 font-bold text-white flex items-center gap-2.5">
                  <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Globe className="w-3.5 h-3.5" />
                  </span>
                  <span>{ch.channel}</span>
                </td>
                <td className="px-6 py-4 font-mono-num font-semibold text-zinc-300">{ch.totalLeads}</td>
                <td className="px-6 py-4 font-mono-num font-semibold text-emerald-400">{ch.wonDeals}</td>
                <td className="px-6 py-4 font-mono-num font-bold text-indigo-400">{ch.winRate}</td>
                <td className="px-6 py-4 font-mono-num font-semibold text-zinc-300">{formatCurrency(ch.avgDealValue)}</td>
                <td className="px-6 py-4 font-mono-num font-black text-emerald-400 text-sm">
                  {formatCurrency(ch.totalRevenue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* UTM Campaign Marketing Attribution */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/[0.08] shadow-2xl">
        <div className="p-6 border-b border-white/[0.06] flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Marketing Campaign Attribution (UTM Attribution)
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Granular breakdown of ad campaigns producing actual signed client revenue
            </p>
          </div>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.02] border-b border-white/[0.06] text-zinc-400 uppercase text-[10px] tracking-wider font-bold">
            <tr>
              <th className="px-6 py-4">Campaign Name / Identifier</th>
              <th className="px-6 py-4">Platform Source</th>
              <th className="px-6 py-4">Captured Leads</th>
              <th className="px-6 py-4">Deals Won</th>
              <th className="px-6 py-4">Win Rate</th>
              <th className="px-6 py-4">Attributed Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] text-zinc-300">
            {(data?.campaignStats || []).map((camp: any, i: number) => (
              <tr key={i} className="hover:bg-white/[0.02] transition">
                <td className="px-6 py-4 font-bold text-white truncate max-w-[240px]">
                  {camp.campaign}
                </td>
                <td className="px-6 py-4">
                  <span className="text-[10px] font-mono-num uppercase font-semibold px-2 py-0.5 rounded bg-white/[0.04] text-indigo-300 border border-white/[0.08]">
                    {camp.source}
                  </span>
                </td>
                <td className="px-6 py-4 font-mono-num font-semibold text-zinc-300">{camp.leads}</td>
                <td className="px-6 py-4 font-mono-num font-bold text-emerald-400">{camp.won}</td>
                <td className="px-6 py-4 font-mono-num font-semibold text-indigo-400">{camp.winRate}</td>
                <td className="px-6 py-4 font-mono-num font-black text-emerald-400 text-sm">
                  {formatCurrency(camp.revenue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
