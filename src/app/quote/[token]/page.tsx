"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  ShieldCheck,
  Building,
  Calendar,
  Lock,
  Sparkles,
  ArrowRight,
  Download,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function PublicQuotePage() {
  const params = useParams();
  const token = params?.token as string;

  const [proposal, setProposal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [signature, setSignature] = useState("");
  const [signing, setSigning] = useState(false);
  const [signedSuccess, setSignedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/proposals/public/${token}`)
      .then((res) => {
        if (!res.ok) throw new Error("Proposal not found");
        return res.json();
      })
      .then((data) => {
        setProposal(data);
        if (data.status === "ACCEPTED") setSignedSuccess(true);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [token]);

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signature.trim()) return;
    setSigning(true);
    try {
      const res = await fetch(`/api/proposals/public/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signatureName: signature }),
      });
      const data = await res.json();
      if (res.ok) {
        setSignedSuccess(true);
        setProposal(data.proposal);
      } else {
        alert(data.error || "Failed to sign proposal");
      }
    } finally {
      setSigning(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07080c] flex items-center justify-center text-zinc-400">
        <div className="flex items-center gap-2.5 text-sm">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading Official Proposal...</span>
        </div>
      </div>
    );
  }

  if (error || !proposal) {
    return (
      <div className="min-h-screen bg-[#07080c] flex items-center justify-center text-zinc-400 p-4">
        <div className="max-w-md text-center p-8 rounded-3xl glass-panel border border-white/[0.08]">
          <h2 className="text-xl font-bold text-white mb-2">Proposal Not Found</h2>
          <p className="text-xs text-zinc-400">
            This agreement link may have expired or is invalid. Please contact DigiSlash Agency.
          </p>
        </div>
      </div>
    );
  }

  const items = Array.isArray(proposal.items) ? proposal.items : [];

  return (
    <div className="min-h-screen bg-[#07080c] text-zinc-200 py-12 px-4 sm:px-6 lg:px-8 selection:bg-indigo-500/30">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Brand & Proposal Header */}
        <div className="glass-panel rounded-3xl p-8 border border-white/[0.08] shadow-2xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-extrabold shadow-lg shadow-indigo-500/25">
                ⚡
              </div>
              <div>
                <h1 className="text-base font-bold text-white tracking-tight">DigiSlash Agency</h1>
                <span className="text-[11px] text-zinc-400">Official Growth & Conversion Agreement</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold font-mono-num px-3 py-1 rounded-full border ${
                  proposal.status === "ACCEPTED" || signedSuccess
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                }`}
              >
                {proposal.status === "ACCEPTED" || signedSuccess ? "✓ AGREEMENT ACCEPTED" : "OFFICIAL QUOTE"}
              </span>
            </div>
          </div>

          {/* Client & Date Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6">
            <div>
              <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">
                Prepared For Client:
              </span>
              <div className="text-sm font-bold text-white">{proposal.lead?.name}</div>
              {proposal.lead?.company && (
                <div className="text-xs text-zinc-400 font-medium">{proposal.lead.company}</div>
              )}
              {proposal.lead?.email && (
                <div className="text-xs text-zinc-500 font-mono-num">{proposal.lead.email}</div>
              )}
            </div>

            <div className="sm:text-right">
              <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">
                Proposal Details:
              </span>
              <div className="text-xs font-mono-num text-zinc-300">
                Issued: {formatDate(proposal.createdAt)}
              </div>
              <div className="text-xs font-mono-num text-zinc-500 mt-0.5">
                Ref ID: #{proposal.publicToken.substring(0, 8)}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/[0.06]">
            <h2 className="text-xl font-extrabold text-white tracking-tight">{proposal.title}</h2>
          </div>
        </div>

        {/* Deliverables / Scope Line Items */}
        <div className="glass-panel rounded-3xl overflow-hidden border border-white/[0.08] shadow-2xl">
          <div className="p-6 border-b border-white/[0.06]">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Itemized Scope of Work & Deliverables
            </h3>
          </div>

          <div className="divide-y divide-white/[0.05]">
            {items.map((item: any, i: number) => (
              <div key={i} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-white">{item.description}</div>
                  <div className="text-xs text-zinc-500 font-mono-num mt-0.5">
                    Quantity: {item.qty} × {formatCurrency(item.unitPrice)}
                  </div>
                </div>
                <div className="text-base font-extrabold text-emerald-400 font-mono-num">
                  {formatCurrency(item.total || item.unitPrice * item.qty)}
                </div>
              </div>
            ))}
          </div>

          {/* Total Bar */}
          <div className="p-6 bg-white/[0.02] border-t border-white/[0.08] flex items-center justify-between">
            <div>
              <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">
                Total Agreement Investment
              </span>
              <p className="text-[11px] text-zinc-500">Includes all onboarding, strategy & setup</p>
            </div>
            <div className="text-2xl font-black text-white font-mono-num">
              {formatCurrency(proposal.totalAmount)}
            </div>
          </div>
        </div>

        {/* Digital Signature & Acceptance Box */}
        {proposal.status === "ACCEPTED" || signedSuccess ? (
          <div className="glass-panel p-8 rounded-3xl border border-emerald-500/30 bg-emerald-950/20 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Agreement Officially Signed</h3>
            <p className="text-xs text-zinc-300 max-w-md mx-auto">
              Signed by <strong className="text-white">{proposal.signedName || signature}</strong>. 
              Our onboarding team has been notified and will coordinate kickoff immediately.
            </p>
            <div className="text-[11px] text-zinc-500 font-mono-num pt-2">
              Verified Digital Record • Signed on {formatDate(proposal.acceptedAt || new Date())}
            </div>
          </div>
        ) : (
          <div className="glass-panel p-8 rounded-3xl border border-indigo-500/30 bg-indigo-950/10 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              <div>
                <h3 className="text-sm font-bold text-white">Accept & Sign Agreement</h3>
                <p className="text-xs text-zinc-400">
                  Type your full name below to sign digitally and activate the contract.
                </p>
              </div>
            </div>

            <form onSubmit={handleAccept} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-400 block mb-1">
                  Full Name (Digital Signature) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. David Chen"
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  className="w-full bg-[#0b0c13] border border-white/[0.12] text-sm text-white px-4 py-3 rounded-2xl focus:outline-none focus:border-indigo-500 font-semibold"
                />
              </div>

              <button
                type="submit"
                disabled={signing || !signature.trim()}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-sm py-4 rounded-2xl shadow-xl shadow-emerald-500/25 transition-all hover:scale-[1.01] disabled:opacity-50"
              >
                <span>{signing ? "Processing..." : "Accept & Sign Proposal Now"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
