"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Zap,
  ArrowRight,
  Server,
  DollarSign,
  Users,
  Check,
  AlertCircle,
  Download,
  Building,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function BillingPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<"CARD" | "BKASH" | "BANK">("CARD");
  const [transactionId, setTransactionId] = useState("");
  const [processing, setProcessing] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const loadBilling = () => {
    fetch("/api/billing")
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadBilling();
  }, []);

  const handleUpgradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!upgradingPlan) return;
    setProcessing(true);

    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPGRADE_PLAN",
          plan: upgradingPlan,
          method: selectedMethod,
          transactionId: transactionId || "AUTO_CARD_SIMULATION",
        }),
      });

      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || "Failed to update subscription");

      setSuccessMsg(resJson.message || "Plan updated successfully!");
      setUpgradingPlan(null);
      setTransactionId("");
      loadBilling();
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (err: any) {
      alert(err.message || "Failed to upgrade");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3 text-zinc-400">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium tracking-wide">Loading Subscription & Billing...</span>
        </div>
      </div>
    );
  }

  const org = data?.organization;
  const isLifetime = org?.plan === "DFY_LIFETIME";

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-5 sm:p-8 border border-white/[0.08] shadow-2xl bg-gradient-to-r from-emerald-950/20 via-zinc-950/40 to-transparent">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-300">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Workspace Subscription & Plan Management</span>
              <span className="text-zinc-600">•</span>
              <span className="text-amber-400 font-mono">{org?.name}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              Billing & Commercial License
            </h1>
            <p className="text-xs md:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Manage your active SaaS tier, view team member capacity, or upgrade to a full Turnkey Done-For-You private server license.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/[0.08] text-right">
            <span className="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold block">Current Plan</span>
            <div className="text-lg font-black text-emerald-400 font-mono mt-0.5">{org?.planLabel}</div>
            <span className="text-[10px] text-zinc-500 font-mono">
              Status: <strong className="text-emerald-300">{org?.billingStatus}</strong>
              {!isLifetime && ` • ${org?.daysRemaining} days left in cycle`}
            </span>
          </div>
        </div>

        {successMsg && (
          <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* Usage Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Seats Usage */}
        <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Team Member Seats</h3>
                <span className="text-xs text-zinc-400">Active reps in this organization</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-base font-black font-mono text-white">
                {org?.seatsUsed} / {org?.seatsLimit >= 99999 ? "∞" : org?.seatsLimit}
              </span>
            </div>
          </div>

          <div className="w-full bg-white/[0.05] h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(
                  100,
                  org?.seatsLimit >= 99999 ? 20 : (org?.seatsUsed / org?.seatsLimit) * 100
                )}%`,
              }}
            />
          </div>
          <p className="text-[11px] text-zinc-500">
            {org?.seatsLimit >= 99999
              ? "Unlimited seats available under this license."
              : `${org?.seatsLimit - org?.seatsUsed} team rep seat(s) remaining before upgrade required.`}
          </p>
        </div>

        {/* Lead Ingestion Usage */}
        <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Monthly Ingestion Leads</h3>
                <span className="text-xs text-zinc-400">Leads captured via API & Tracker</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-base font-black font-mono text-white">
                {org?.leadsUsed} / {org?.leadsLimit >= 99999 ? "∞" : org?.leadsLimit}
              </span>
            </div>
          </div>

          <div className="w-full bg-white/[0.05] h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(
                  100,
                  org?.leadsLimit >= 99999 ? 15 : (org?.leadsUsed / org?.leadsLimit) * 100
                )}%`,
              }}
            />
          </div>
          <p className="text-[11px] text-zinc-500">
            {org?.leadsLimit >= 99999
              ? "Unlimited lead ingestion enabled on this plan."
              : "Leads captured via webhooks, forms, and Meta lead sync."}
          </p>
        </div>
      </div>

      {/* Plans Architecture (Both Models) */}
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-white">Available Plans & Upgrades</h2>
          <p className="text-xs text-zinc-400">Choose between cloud monthly subscriptions or a private turnkey deployment.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Starter Plan */}
          <div
            className={`glass-panel rounded-3xl p-6 border flex flex-col justify-between space-y-6 transition ${
              org?.plan === "STARTER"
                ? "border-indigo-500 bg-indigo-500/[0.05]"
                : "border-white/[0.08] hover:border-white/[0.15]"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Model A • Cloud</span>
                {org?.plan === "STARTER" && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                    Active
                  </span>
                )}
              </div>
              <h3 className="text-xl font-black text-white">Starter Growth</h3>
              <div className="text-3xl font-black font-mono-num text-white">
                $29 <span className="text-xs font-normal text-zinc-400">/ mo</span>
              </div>
              <ul className="space-y-2 text-xs text-zinc-300 pt-2 border-t border-white/[0.06]">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Up to 3 Sales Reps
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> 1,000 Ingestion Leads / mo
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> &lt; 5m Speed-to-Lead SLA
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Visual Deal Pipeline
                </li>
              </ul>
            </div>

            <button
              onClick={() => setUpgradingPlan("STARTER")}
              disabled={org?.plan === "STARTER"}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs border border-white/[0.1] hover:bg-white/[0.05] disabled:opacity-50 text-white transition"
            >
              {org?.plan === "STARTER" ? "Current Plan" : "Switch to Starter"}
            </button>
          </div>

          {/* Growth Pro Plan */}
          <div
            className={`glass-panel rounded-3xl p-6 border-2 flex flex-col justify-between space-y-6 transition relative ${
              org?.plan === "PRO"
                ? "border-purple-500 bg-purple-500/[0.08]"
                : "border-indigo-500/40 hover:border-indigo-500"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Model A • Cloud</span>
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold">
                  Recommended
                </span>
              </div>
              <h3 className="text-xl font-black text-white">Growth Pro</h3>
              <div className="text-3xl font-black font-mono-num text-white">
                $79 <span className="text-xs font-normal text-zinc-400">/ mo</span>
              </div>
              <ul className="space-y-2 text-xs text-zinc-300 pt-2 border-t border-white/[0.06]">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Up to 10 Sales Reps
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Unlimited Ingestion Leads
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Unified 2-Way Omnichannel Inbox
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> 1-Click Interactive Proposals
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Win-Win Commission Engine
                </li>
              </ul>
            </div>

            <button
              onClick={() => setUpgradingPlan("PRO")}
              disabled={org?.plan === "PRO"}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white shadow-md disabled:opacity-50 transition"
            >
              {org?.plan === "PRO" ? "Current Plan" : "Upgrade to Pro"}
            </button>
          </div>

          {/* DFY Turnkey Lifetime License */}
          <div
            className={`glass-panel rounded-3xl p-6 border flex flex-col justify-between space-y-6 transition ${
              org?.plan === "DFY_LIFETIME"
                ? "border-emerald-500 bg-emerald-500/[0.08]"
                : "border-emerald-500/30 hover:border-emerald-500/60"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Model B • Turnkey</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  Zero SaaS Fees
                </span>
              </div>
              <h3 className="text-xl font-black text-white">DFY Private Server</h3>
              <div className="text-3xl font-black font-mono-num text-emerald-400">
                $499 <span className="text-xs font-normal text-zinc-400">One-Time (Lifetime)</span>
              </div>
              <ul className="space-y-2 text-xs text-zinc-300 pt-2 border-t border-white/[0.06]">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Deployed on Your Own Private VPS
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> 100% White-Label (Your Logo & Domain)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Zero Monthly Subscription Forever
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Unlimited Reps & Unlimited Leads
                </li>
              </ul>
            </div>

            <button
              onClick={() => setUpgradingPlan("DFY_LIFETIME")}
              disabled={org?.plan === "DFY_LIFETIME"}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-md disabled:opacity-50 transition"
            >
              {org?.plan === "DFY_LIFETIME" ? "Lifetime Active" : "Get Turnkey License"}
            </button>
          </div>
        </div>
      </div>

      {/* Upgrade / Payment Modal */}
      {upgradingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md glass-panel rounded-3xl p-6 border border-white/[0.1] bg-[#0c0d14] space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-indigo-400" /> Confirm Plan Upgrade: {upgradingPlan}
              </h3>
              <button
                onClick={() => setUpgradingPlan(null)}
                className="text-zinc-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Select Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMethod("CARD")}
                  className={`p-2.5 rounded-xl border text-center text-xs font-semibold transition ${
                    selectedMethod === "CARD"
                      ? "bg-indigo-500/20 border-indigo-500 text-white"
                      : "bg-white/[0.02] border-white/[0.06] text-zinc-400"
                  }`}
                >
                  Credit Card
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMethod("BKASH")}
                  className={`p-2.5 rounded-xl border text-center text-xs font-semibold transition ${
                    selectedMethod === "BKASH"
                      ? "bg-pink-500/20 border-pink-500 text-white"
                      : "bg-white/[0.02] border-white/[0.06] text-zinc-400"
                  }`}
                >
                  bKash / Nagad
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMethod("BANK")}
                  className={`p-2.5 rounded-xl border text-center text-xs font-semibold transition ${
                    selectedMethod === "BANK"
                      ? "bg-emerald-500/20 border-emerald-500 text-white"
                      : "bg-white/[0.02] border-white/[0.06] text-zinc-400"
                  }`}
                >
                  Bank Wire
                </button>
              </div>
            </div>

            <form onSubmit={handleUpgradeSubmit} className="space-y-4">
              {selectedMethod === "CARD" ? (
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] text-xs text-zinc-300 space-y-1">
                  <div className="flex items-center justify-between font-semibold">
                    <span>Direct Card Processing:</span>
                    <span className="text-emerald-400">Instant Activation</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Click confirm to activate your plan via automated card billing.
                  </p>
                </div>
              ) : selectedMethod === "BKASH" ? (
                <div className="p-3.5 rounded-xl bg-pink-500/10 border border-pink-500/20 text-xs text-pink-300 space-y-2">
                  <span className="font-bold">bKash Merchant / Personal: 017XXXXXXXX</span>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Enter bKash TrxID (e.g. 9B8X2KL)"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.1] text-white text-xs outline-none font-mono"
                  />
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 space-y-2">
                  <span className="font-bold">Bank: City Bank • DigiSlash Agency • AC: 1122334455</span>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Enter Deposit Slip / Reference Number"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.1] text-white text-xs outline-none font-mono"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setUpgradingPlan(null)}
                  className="px-4 py-2 text-zinc-400 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                >
                  {processing ? "Confirming..." : "Confirm & Activate Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
