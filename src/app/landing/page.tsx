"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Zap,
  Clock,
  Trophy,
  Share2,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Server,
  DollarSign,
  Users,
  Check,
  HelpCircle,
  Layers,
  ArrowUpRight,
  PhoneCall,
  SlidersHorizontal,
  Send,
  Star,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function LandingPage() {
  // Interactive ROI Calculator State
  const [monthlyLeads, setMonthlyLeads] = useState(150);
  const [avgDealValue, setAvgDealValue] = useState(2500);
  const [currentCloseRate, setCurrentCloseRate] = useState(8);

  // Projected increase with < 5 min SLA (+8% conversion boost)
  const currentMonthlyRevenue = (monthlyLeads * (currentCloseRate / 100)) * avgDealValue;
  const projectedCloseRate = Math.min(currentCloseRate + 8, 40);
  const projectedMonthlyRevenue = (monthlyLeads * (projectedCloseRate / 100)) * avgDealValue;
  const extraRevenuePerMonth = projectedMonthlyRevenue - currentMonthlyRevenue;
  const extraRevenuePerYear = extraRevenuePerMonth * 12;

  // DFY Inquiry Modal State
  const [showDfyModal, setShowDfyModal] = useState(false);
  const [dfyForm, setDfyForm] = useState({ name: "", email: "", whatsapp: "", domain: "" });
  const [dfySent, setDfySent] = useState(false);

  const handleDfySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDfySent(true);
    setTimeout(() => {
      setShowDfyModal(false);
      setDfySent(false);
      window.open(
        `https://wa.me/?text=Hi%20DigiSlash%20Team!%20I%20am%20interested%20in%20the%20$499%20DFY%20Turnkey%20CRM%20Setup%20for%20my%20agency%20(${encodeURIComponent(
          dfyForm.domain || dfyForm.name
        )}).%20My%20email%20is%20${encodeURIComponent(dfyForm.email)}`,
        "_blank"
      );
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#08090d] text-white selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-50 h-20 border-b border-white/[0.06] bg-[#0c0d14]/80 backdrop-blur-2xl px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-300">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-base tracking-tight text-white group-hover:text-indigo-200 transition">
                  DigiSlash
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  CRM
                </span>
              </div>
              <span className="text-[11px] text-zinc-400 font-medium">Conversion Engine</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-zinc-400">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#roi-simulator" className="hover:text-white transition">ROI Simulator</a>
            <a href="#comparison" className="hover:text-white transition">Comparison</a>
            <a href="#pricing" className="hover:text-white transition">Pricing Plans</a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-xs font-semibold text-zinc-300 hover:text-white px-4 py-2 rounded-xl hover:bg-white/[0.05] transition"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:scale-105"
          >
            Start 14-Day Free Trial
          </Link>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 px-6 md:px-12 max-w-7xl mx-auto text-center space-y-8">
        {/* Ambient Glows */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gradient-to-r from-indigo-600/20 via-purple-600/15 to-pink-600/10 rounded-full blur-[120px] pointer-events-none" />

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-xs font-medium text-zinc-300 shadow-xl backdrop-blur-xl">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Next-Generation Agency Growth Engine</span>
          <span className="text-zinc-600">•</span>
          <span className="text-amber-400 font-semibold">HubSpot & Zoho Clarity + ClickUp SLA</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white max-w-5xl mx-auto leading-[1.1]">
          The Omnichannel CRM That Turns Slow Leads Into{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">
            High-Ticket Deals.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-base md:text-lg text-zinc-400 max-w-3xl mx-auto leading-relaxed">
          Over 70% of inbound leads are lost because of slow response times and fragmented spreadsheets.
          DigiSlash CRM combines a <strong className="text-white">&lt; 5-minute Speed-to-Lead SLA</strong>,
          a unified 2-way WhatsApp inbox, 1-click digital proposals, and a win-win sales commission scoreboard into one lethal stack.
        </p>

        {/* Dual CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:to-purple-500 font-extrabold text-sm text-white shadow-2xl shadow-indigo-500/30 flex items-center justify-center gap-2.5 group transition-all hover:scale-105"
          >
            <span>Start 14-Day Free Trial</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <button
            onClick={() => setShowDfyModal(true)}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] font-bold text-sm text-white flex items-center justify-center gap-2.5 transition-all hover:border-white/[0.2]"
          >
            <Server className="w-4 h-4 text-emerald-400" />
            <span>Get Turnkey DFY Setup ($499)</span>
          </button>
        </div>

        {/* Micro Guarantees */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> No credit card required for trial
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Live on your own domain or sub-domain
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 21x close rate speed-to-lead formula
          </span>
        </div>

        {/* Hero Visual Mockup */}
        <div className="pt-10 relative">
          <div className="p-2 rounded-3xl bg-gradient-to-b from-white/[0.12] to-transparent shadow-2xl">
            <div className="rounded-2xl overflow-hidden border border-white/[0.1] bg-[#0c0d14]/90 p-6 space-y-6">
              {/* Dashboard Preview Header */}
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="text-xs text-zinc-400 font-mono pl-2">crm.digislashagency.com/pipeline</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 font-mono">
                  <span>Speed-to-Lead SLA Active</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>
              </div>

              {/* 4 Feature metric cards in preview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
                  <span className="text-[11px] text-zinc-400 font-medium">Avg Response Time</span>
                  <div className="text-2xl font-black font-mono-num text-emerald-400 mt-1">2.4 mins</div>
                  <span className="text-[10px] text-zinc-500">Target &lt; 5 mins SLA (21x Boost)</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
                  <span className="text-[11px] text-zinc-400 font-medium">Pipeline Value</span>
                  <div className="text-2xl font-black font-mono-num text-white mt-1">$142,500</div>
                  <span className="text-[10px] text-indigo-400 font-medium">38 Active Qualified Deals</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
                  <span className="text-[11px] text-zinc-400 font-medium">Proposals Signed</span>
                  <div className="text-2xl font-black font-mono-num text-purple-400 mt-1">18 WON</div>
                  <span className="text-[10px] text-zinc-500">1-Click Draw & Sign</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
                  <span className="text-[11px] text-zinc-400 font-medium">Rep Win Commission</span>
                  <div className="text-2xl font-black font-mono-num text-amber-400 mt-1">Tier 1 (12%)</div>
                  <span className="text-[10px] text-zinc-500">ClickUp Scoreboard Enabled</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive ROI & Profit Simulator */}
      <section id="roi-simulator" className="py-20 px-6 md:px-12 border-y border-white/[0.06] bg-gradient-to-b from-transparent via-[#0f1019]/50 to-transparent">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" />
              <span>Interactive Growth Calculator</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              Calculate Your Agency&apos;s Extra Revenue
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl mx-auto">
              Harvard Business Review research proves: contacting an inbound lead within 5 minutes results in a{" "}
              <strong className="text-white">21x higher chance of qualifying and closing the deal</strong> compared to 30 minutes.
            </p>
          </div>

          <div className="glass-panel rounded-3xl p-8 md:p-12 border border-white/[0.08] bg-[#0c0d14]/90 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Controls */}
            <div className="lg:col-span-7 space-y-6">
              {/* Slider 1: Monthly Inbound Leads */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-300">Monthly Inbound Leads:</span>
                  <span className="font-mono font-bold text-indigo-400 text-sm">{monthlyLeads} leads/mo</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="1000"
                  step="10"
                  value={monthlyLeads}
                  onChange={(e) => setMonthlyLeads(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-600">
                  <span>20</span>
                  <span>500</span>
                  <span>1,000+</span>
                </div>
              </div>

              {/* Slider 2: Average Deal Value */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-300">Average Deal / Retainer Value:</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">{formatCurrency(avgDealValue)}</span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="15000"
                  step="100"
                  value={avgDealValue}
                  onChange={(e) => setAvgDealValue(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-600">
                  <span>$300</span>
                  <span>$7,500</span>
                  <span>$15,000</span>
                </div>
              </div>

              {/* Slider 3: Current Close Rate */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-300">Current Sales Close Rate:</span>
                  <span className="font-mono font-bold text-purple-400 text-sm">{currentCloseRate}%</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="25"
                  step="1"
                  value={currentCloseRate}
                  onChange={(e) => setCurrentCloseRate(Number(e.target.value))}
                  className="w-full accent-purple-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-600">
                  <span>2% (Slow response)</span>
                  <span>10% (Average)</span>
                  <span>25% (High)</span>
                </div>
              </div>
            </div>

            {/* Right Display Card */}
            <div className="lg:col-span-5 p-6 rounded-3xl bg-gradient-to-b from-indigo-950/40 via-purple-950/20 to-zinc-950/60 border border-indigo-500/20 space-y-6 text-center">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                  Speed-to-Lead ROI Boost
                </span>
                <div className="text-4xl md:text-5xl font-black font-mono-num text-emerald-400 mt-2">
                  +{formatCurrency(extraRevenuePerMonth)}
                  <span className="text-xs font-normal text-zinc-400"> / mo</span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  Projected additional gross revenue generated simply by cutting first response time down to &lt; 5 minutes.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-left space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Annual Extra Revenue:</span>
                  <span className="font-bold text-white font-mono">+{formatCurrency(extraRevenuePerYear)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Projected Close Rate:</span>
                  <span className="font-bold text-emerald-400 font-mono">{projectedCloseRate}% (from {currentCloseRate}%)</span>
                </div>
              </div>

              <Link
                href="/register"
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 font-bold text-xs text-white shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 group transition"
              >
                <span>Unlock This Revenue Now</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. The 4 Unfair Competitive Advantages */}
      <section id="features" className="py-24 px-6 md:px-12 max-w-7xl mx-auto space-y-16">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-300">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span>4 Lethal Growth Pillars</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Engineered Exclusively for Agencies & Closers
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl mx-auto">
            Traditional CRMs like HubSpot and Zoho are bloated databases. DigiSlash CRM is an active sales velocity engine that drives daily rep action.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Pillar 1 */}
          <div className="glass-panel rounded-3xl p-8 border border-white/[0.08] hover:border-indigo-500/30 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">1. ClickUp Speed-to-Lead SLA & Gamified Points</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Every inbound lead from your website, Facebook Ad, or WhatsApp is automatically tagged with a live countdown timer.
              Sales reps earn <strong className="text-white">+25 win points</strong> for responding in under 5 minutes, fostering healthy team competition and driving closing rates through the roof.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="glass-panel rounded-3xl p-8 border border-white/[0.08] hover:border-emerald-500/30 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Share2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">2. Unified 2-Way Omnichannel Inbox</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              No more messy phone-switching or lost WhatsApp chats. All conversations across WhatsApp Cloud API, Facebook Lead Ads, and website forms sync into a single unified 2-pane conversation dashboard with canned replies and audit logs.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="glass-panel rounded-3xl p-8 border border-white/[0.08] hover:border-purple-500/30 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">3. 1-Click Interactive Proposals & Digital Signatures</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Generate custom agency agreements with line items and send clients a branded public token URL (<code className="text-purple-300">/quote/[token]</code>).
              Clients sign directly on mobile or desktop, automatically transitioning the deal to WON and triggering closing commission points.
            </p>
          </div>

          {/* Pillar 4 */}
          <div className="glass-panel rounded-3xl p-8 border border-white/[0.08] hover:border-amber-500/30 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">4. Win-Win Commission & Payout Calculator</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Eliminate end-of-month commission disputes. Sales reps see their exact tier (Tier 1: 12%, Tier 2: 10%, Tier 3: 8%) and accumulated win-point bonus pool in real time.
              Super Admins approve payouts in one click.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Comparison Matrix */}
      <section id="comparison" className="py-20 px-6 md:px-12 border-t border-white/[0.06] bg-black/40">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Why Agencies Are Switching to DigiSlash
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              See how we stack up against high-cost legacy CRM tools.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="border-b border-white/[0.08] text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-4 px-6">Feature Capability</th>
                  <th className="py-4 px-6 text-indigo-400 bg-indigo-500/[0.05] rounded-t-2xl font-bold">
                    DigiSlash Conversion CRM
                  </th>
                  <th className="py-4 px-6">HubSpot Sales Hub</th>
                  <th className="py-4 px-6">GoHighLevel (GHL)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                <tr>
                  <td className="py-4 px-6 font-medium text-white">Speed-to-Lead SLA Gamification</td>
                  <td className="py-4 px-6 text-emerald-400 font-bold bg-indigo-500/[0.05]">
                    ✓ Native (&lt; 5m Rep Incentive)
                  </td>
                  <td className="py-4 px-6 text-red-400">✗ Expensive Add-ons</td>
                  <td className="py-4 px-6 text-zinc-400">~ Complex Zapier workarounds</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-white">Unified 2-Way WhatsApp Inbox</td>
                  <td className="py-4 px-6 text-emerald-400 font-bold bg-indigo-500/[0.05]">
                    ✓ Built-in Meta Cloud API
                  </td>
                  <td className="py-4 px-6 text-red-400">✗ 3rd Party Integrations</td>
                  <td className="py-4 px-6 text-emerald-400">✓ Supported</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-white">1-Click Proposals & Digital Signatures</td>
                  <td className="py-4 px-6 text-emerald-400 font-bold bg-indigo-500/[0.05]">
                    ✓ Unlimited Digital Quotes
                  </td>
                  <td className="py-4 px-6 text-zinc-400">Paid Quotes tier only</td>
                  <td className="py-4 px-6 text-zinc-400">Basic document builder</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-white">Tiered Commission & Payout Calculator</td>
                  <td className="py-4 px-6 text-emerald-400 font-bold bg-indigo-500/[0.05]">
                    ✓ ClickUp-Style Scoreboard
                  </td>
                  <td className="py-4 px-6 text-red-400">✗ Not included</td>
                  <td className="py-4 px-6 text-red-400">✗ Manual spreadsheets</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-white">Turnkey Done-For-You Private Hosting</td>
                  <td className="py-4 px-6 text-emerald-400 font-bold bg-indigo-500/[0.05]">
                    ✓ $499 One-Time (Own VPS)
                  </td>
                  <td className="py-4 px-6 text-red-400">✗ Closed proprietary cloud</td>
                  <td className="py-4 px-6 text-red-400">✗ Monthly SaaS lock-in</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-white">Typical Agency Monthly Cost</td>
                  <td className="py-4 px-6 text-emerald-400 font-bold bg-indigo-500/[0.05] rounded-b-2xl">
                    $29 - $79 / mo (or $0 with DFY)
                  </td>
                  <td className="py-4 px-6 text-zinc-400">$500 - $1,200 / mo</td>
                  <td className="py-4 px-6 text-zinc-400">$297 - $497 / mo</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. Pricing Section Featuring BOTH Models */}
      <section id="pricing" className="py-24 px-6 md:px-12 max-w-7xl mx-auto space-y-16">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-300">
            <DollarSign className="w-3.5 h-3.5 text-purple-400" />
            <span>Choose Your Preferred Model</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Transparent, Predictable Pricing
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl mx-auto">
            Choose a monthly cloud subscription or get a full <strong>Done-For-You (DFY) Private Turnkey Setup</strong> on your own VPS with zero monthly fees forever.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {/* Plan 1: Starter SaaS */}
          <div className="glass-panel rounded-3xl p-8 border border-white/[0.08] flex flex-col justify-between space-y-8 relative">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Model A • Cloud SaaS</span>
              <h3 className="text-2xl font-black text-white">Starter Growth</h3>
              <p className="text-xs text-zinc-400">
                Ideal for solo agency founders and boutique teams wanting fast lead response.
              </p>
              <div className="pt-2">
                <span className="text-4xl font-black font-mono-num text-white">$29</span>
                <span className="text-xs text-zinc-400"> / month</span>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/[0.06] text-xs">
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Up to 3 Team Rep Seats</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>1,000 Ingestion Leads / month</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>ClickUp &lt; 5m Speed-to-Lead SLA</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Visual Kanban Deal Pipeline</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Embeddable Website Tracker</span>
                </div>
              </div>
            </div>

            <Link
              href="/register?plan=starter"
              className="w-full py-3.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] font-bold text-xs text-white text-center transition"
            >
              Start 14-Day Free Trial
            </Link>
          </div>

          {/* Plan 2: Growth Pro SaaS (Highlighted) */}
          <div className="glass-panel rounded-3xl p-8 border-2 border-indigo-500/60 bg-gradient-to-b from-indigo-950/20 via-zinc-950/40 to-transparent flex flex-col justify-between space-y-8 relative shadow-2xl shadow-indigo-500/20">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
              Most Popular SaaS
            </div>

            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Model A • Cloud SaaS</span>
              <h3 className="text-2xl font-black text-white">Growth Pro</h3>
              <p className="text-xs text-zinc-400">
                For scaling sales teams demanding unified omnichannel inbox & auto proposals.
              </p>
              <div className="pt-2">
                <span className="text-4xl font-black font-mono-num text-white">$79</span>
                <span className="text-xs text-zinc-400"> / month</span>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/[0.06] text-xs">
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <strong className="text-white">Up to 10 Team Rep Seats</strong>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <strong className="text-white">Unlimited Ingested Leads</strong>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Unified 2-Way Omnichannel Inbox</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>1-Click Digital Proposals & Signatures</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Tiered Commission Payout Calculator</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Full UTM & ROI Attribution Funnel</span>
                </div>
              </div>
            </div>

            <Link
              href="/register?plan=pro"
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:to-purple-500 font-extrabold text-xs text-white shadow-lg shadow-indigo-500/25 text-center transition"
            >
              Start 14-Day Free Trial
            </Link>
          </div>

          {/* Plan 3: DFY Agency-in-a-Box (Turnkey One-Time) */}
          <div className="glass-panel rounded-3xl p-8 border border-emerald-500/30 bg-gradient-to-b from-emerald-950/20 via-zinc-950/40 to-transparent flex flex-col justify-between space-y-8 relative">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400">
                <Star className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                <span>Model B • Agency-in-a-Box</span>
              </div>
              <h3 className="text-2xl font-black text-white">Done-For-You (DFY)</h3>
              <p className="text-xs text-zinc-400">
                We deploy and configure the entire CRM on your own private VPS with 100% white-labeling.
              </p>
              <div className="pt-2">
                <span className="text-4xl font-black font-mono-num text-emerald-400">$499</span>
                <span className="text-xs text-zinc-400"> One-Time (Lifetime)</span>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/[0.06] text-xs">
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <strong className="text-emerald-300">100% Private VPS (Hostinger/AWS)</strong>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <strong className="text-emerald-300">Zero Monthly SaaS Fees Forever</strong>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Custom Logo, Brand Colors & Subdomain</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Unlimited Reps, Ingestion & Proposals</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Full WhatsApp & Meta Webhook Setup</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>1-on-1 VIP Onboarding & Walkthrough</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowDfyModal(true)}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 font-extrabold text-xs text-white shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition"
            >
              <span>Book DFY Turnkey Setup</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="border-t border-white/[0.06] py-12 px-6 md:px-12 bg-black/60 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-xs">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-sm">DigiSlash Conversion CRM</span>
              <p className="text-[11px] text-zinc-400">High-Velocity Growth Engine for Fast-Closing Teams</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-white transition">Sign In</Link>
            <Link href="/register" className="hover:text-white transition">14-Day Free Trial</Link>
            <a href="https://digislashagency.com" target="_blank" rel="noreferrer" className="hover:text-white transition">DigiSlash Agency</a>
          </div>

          <div className="text-[11px]">
            © {new Date().getFullYear()} DigiSlash Agency. All rights reserved.
          </div>
        </div>
      </footer>

      {/* 8. DFY Turnkey Inquiry Modal */}
      {showDfyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md glass-panel rounded-3xl p-6 border border-emerald-500/30 bg-[#0c0d14] space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-400" /> Book $499 DFY Turnkey Setup
              </h3>
              <button
                onClick={() => setShowDfyModal(false)}
                className="text-zinc-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-zinc-400">
              Our engineering team will install and white-label this exact CRM on your own VPS with custom domain and SSL in under 24 hours.
            </p>

            <form onSubmit={handleDfySubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={dfyForm.name}
                  onChange={(e) => setDfyForm({ ...dfyForm, name: e.target.value })}
                  placeholder="e.g. David Miller"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-emerald-500/80"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300">Work Email</label>
                <input
                  type="email"
                  required
                  value={dfyForm.email}
                  onChange={(e) => setDfyForm({ ...dfyForm, email: e.target.value })}
                  placeholder="david@youragency.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-emerald-500/80"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300">Agency Domain / Company Name</label>
                <input
                  type="text"
                  required
                  value={dfyForm.domain}
                  onChange={(e) => setDfyForm({ ...dfyForm, domain: e.target.value })}
                  placeholder="e.g. apexmedia.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-emerald-500/80"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={dfySent}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition"
                >
                  {dfySent ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      <span>Opening VIP WhatsApp Support...</span>
                    </>
                  ) : (
                    <>
                      <span>Lock In $499 Turnkey Package</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
