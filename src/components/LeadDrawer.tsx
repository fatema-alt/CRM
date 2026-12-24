"use client";

import { useState } from "react";
import {
  X,
  Phone,
  Mail,
  Building,
  CheckSquare,
  Square,
  Clock,
  PhoneCall,
  MessageCircle,
  FileText,
  Plus,
  Send,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { formatCurrency, formatDate, timeAgo } from "@/lib/utils";

interface LeadDrawerProps {
  lead: any;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export default function LeadDrawer({
  lead,
  isOpen,
  onClose,
  onUpdate,
}: LeadDrawerProps) {
  if (!isOpen || !lead) return null;

  const [activeTab, setActiveTab] = useState<"overview" | "checklist" | "proposal" | "activity">("overview");

  // Call Log form state
  const [callOutcome, setCallOutcome] = useState("Connected - Qualified");
  const [callNotes, setCallNotes] = useState("");
  const [loggingCall, setLoggingCall] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);

  // Note form state
  const [quickNote, setQuickNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Proposal Form state
  const [proposalTitle, setProposalTitle] = useState(`${lead.company || lead.name} - Agency Growth Agreement`);
  const [proposalItem, setProposalItem] = useState("Conversion Optimization & Sales Funnel");
  const [proposalAmount, setProposalAmount] = useState(lead.dealValue || 5000);
  const [generatingQuote, setGeneratingQuote] = useState(false);
  const [createdQuoteToken, setCreatedQuoteToken] = useState<string | null>(null);

  // ClickUp Stage Checklist state
  const defaultChecklist = {
    budgetConfirmed: lead.stageChecklist?.budgetConfirmed || false,
    decisionMakerIdentified: lead.stageChecklist?.decisionMakerIdentified || false,
    timelineAgreed: lead.stageChecklist?.timelineAgreed || false,
    proposalCreated: lead.stageChecklist?.proposalCreated || false,
  };
  const [checklist, setChecklist] = useState(defaultChecklist);

  const toggleChecklist = async (key: string) => {
    const updated = { ...checklist, [key]: !checklist[key as keyof typeof checklist] };
    setChecklist(updated);

    await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stageChecklist: updated,
      }),
    });
    onUpdate();
  };

  const handleLogCall = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingCall(true);
    try {
      await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "MARK_CONTACTED",
          stage: lead.stage === "NEW_LEAD" ? "CONTACT_ATTEMPTED" : lead.stage,
        }),
      });

      // Add activity
      await fetch(`/api/leads/${lead.id}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "CALL",
          title: `📞 Call Logged: ${callOutcome}`,
          description: callNotes || "No call notes specified.",
        }),
      });

      setShowCallModal(false);
      setCallNotes("");
      onUpdate();
    } finally {
      setLoggingCall(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNote.trim()) return;
    setSavingNote(true);
    try {
      await fetch(`/api/leads/${lead.id}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "NOTE",
          title: "📝 Sales Rep Note Added",
          description: quickNote,
        }),
      });
      setQuickNote("");
      onUpdate();
    } finally {
      setSavingNote(false);
    }
  };

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingQuote(true);
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: lead.id,
          title: proposalTitle,
          items: [
            { description: proposalItem, qty: 1, unitPrice: Number(proposalAmount), total: Number(proposalAmount) },
          ],
          totalAmount: Number(proposalAmount),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCreatedQuoteToken(data.publicToken);
        // update checklist
        toggleChecklist("proposalCreated");
        onUpdate();
      }
    } finally {
      setGeneratingQuote(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
      ></div>

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-xl glass-panel bg-[#0d0e17] border-l border-white/[0.1] shadow-2xl flex flex-col">
          {/* Drawer Header */}
          <div className="p-4 sm:p-6 border-b border-white/[0.08] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-bold text-indigo-400">
                {lead.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-white">{lead.name}</h2>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white/[0.04] text-indigo-300 border border-white/[0.08]">
                    {lead.stage.replace("_", " ")}
                  </span>
                </div>
                {lead.company && (
                  <p className="text-xs text-zinc-400 font-medium">{lead.company}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-white/[0.06] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="p-3 sm:p-4 sm:px-6 border-b border-white/[0.06] bg-white/[0.02] flex items-center gap-2 sm:gap-2.5 overflow-x-auto shrink-0">
            <button
              onClick={() => setShowCallModal(true)}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 sm:px-3.5 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 transition shrink-0"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Log Call</span>
            </button>

            {lead.phone && (
              <a
                href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-xs font-semibold px-3 sm:px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Client</span>
              </a>
            )}

            <button
              onClick={() => setActiveTab("proposal")}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 sm:px-3.5 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/20 transition shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>1-Click Proposal</span>
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-white/[0.06] px-4 sm:px-6 text-xs shrink-0 overflow-x-auto whitespace-nowrap">
            <button
              onClick={() => setActiveTab("overview")}
              className={`py-3 px-3 font-semibold border-b-2 transition ${
                activeTab === "overview"
                  ? "border-indigo-500 text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Overview & Brief
            </button>
            <button
              onClick={() => setActiveTab("checklist")}
              className={`py-3 px-3 font-semibold border-b-2 transition ${
                activeTab === "checklist"
                  ? "border-indigo-500 text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Stage Checklist (ClickUp)
            </button>
            <button
              onClick={() => setActiveTab("proposal")}
              className={`py-3 px-3 font-semibold border-b-2 transition ${
                activeTab === "proposal"
                  ? "border-indigo-500 text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Digital Proposal
            </button>
            <button
              onClick={() => setActiveTab("activity")}
              className={`py-3 px-3 font-semibold border-b-2 transition ${
                activeTab === "activity"
                  ? "border-indigo-500 text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Touchpoint History
            </button>
          </div>

          {/* Drawer Body Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Contact Card */}
                <div className="glass-panel p-5 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">
                    Contact Credentials
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-[11px] text-zinc-500 block">Email</span>
                      <span className="text-white font-mono-num font-medium">
                        {lead.email || "No email"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-zinc-500 block">Phone</span>
                      <span className="text-white font-mono-num font-medium">
                        {lead.phone || "No phone"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-zinc-500 block">Deal Potential</span>
                      <span className="text-emerald-400 font-mono-num font-extrabold text-sm">
                        {formatCurrency(lead.dealValue)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-zinc-500 block">Conversion Score</span>
                      <span className="text-emerald-400 font-mono-num font-bold">
                        {lead.score}/100
                      </span>
                    </div>
                  </div>
                </div>

                {/* Source & Attribution */}
                <div className="glass-panel p-5 rounded-2xl space-y-2">
                  <h4 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">
                    Marketing Attribution
                  </h4>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-400">Channel:</span>
                    <span className="font-bold text-indigo-400">{lead.channel}</span>
                  </div>
                  <div className="text-xs text-zinc-400">
                    Source: <span className="text-white font-medium">{lead.source || "Website Inbound"}</span>
                  </div>
                  {lead.utmCampaign && (
                    <div className="text-xs text-zinc-400 font-mono-num">
                      Campaign: <span className="text-zinc-200">{lead.utmCampaign}</span>
                    </div>
                  )}
                </div>

                {/* Client Notes / Requirements */}
                {lead.notes && (
                  <div className="glass-panel p-5 rounded-2xl space-y-2">
                    <h4 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">
                      Client Project Brief
                    </h4>
                    <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
                      {lead.notes}
                    </p>
                  </div>
                )}

                {/* Quick Note Add */}
                <form onSubmit={handleAddNote} className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-400">Add Sales Note / Memo</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Spoke to CEO, budget approved for Q4..."
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      className="flex-1 bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={savingNote || !quickNote.trim()}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow transition disabled:opacity-50"
                    >
                      {savingNote ? "Saving..." : "Log"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: CLICKUP STAGE CHECKLIST */}
            {activeTab === "checklist" && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20">
                  <h4 className="text-xs font-bold text-white mb-1">
                    🎯 Stage Quality Control Gate
                  </h4>
                  <p className="text-[11px] text-zinc-400">
                    Enforce ClickUp-style deal criteria before advancing. Ensure high qualification to maximize win-rate.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <button
                    onClick={() => toggleChecklist("budgetConfirmed")}
                    className="w-full p-4 rounded-2xl glass-panel text-left flex items-center justify-between hover:bg-white/[0.04] transition"
                  >
                    <div className="flex items-center gap-3">
                      {checklist.budgetConfirmed ? (
                        <CheckSquare className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Square className="w-5 h-5 text-zinc-500" />
                      )}
                      <div>
                        <div className={`text-xs font-bold ${checklist.budgetConfirmed ? "line-through text-zinc-500" : "text-white"}`}>
                          1. Budget & Investment Range Confirmed
                        </div>
                        <span className="text-[10px] text-zinc-500">Client has verified budget minimum for agency package</span>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => toggleChecklist("decisionMakerIdentified")}
                    className="w-full p-4 rounded-2xl glass-panel text-left flex items-center justify-between hover:bg-white/[0.04] transition"
                  >
                    <div className="flex items-center gap-3">
                      {checklist.decisionMakerIdentified ? (
                        <CheckSquare className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Square className="w-5 h-5 text-zinc-500" />
                      )}
                      <div>
                        <div className={`text-xs font-bold ${checklist.decisionMakerIdentified ? "line-through text-zinc-500" : "text-white"}`}>
                          2. Decision Maker Confirmed
                        </div>
                        <span className="text-[10px] text-zinc-500">Speaking directly with Founder / CMO / Director</span>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => toggleChecklist("timelineAgreed")}
                    className="w-full p-4 rounded-2xl glass-panel text-left flex items-center justify-between hover:bg-white/[0.04] transition"
                  >
                    <div className="flex items-center gap-3">
                      {checklist.timelineAgreed ? (
                        <CheckSquare className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Square className="w-5 h-5 text-zinc-500" />
                      )}
                      <div>
                        <div className={`text-xs font-bold ${checklist.timelineAgreed ? "line-through text-zinc-500" : "text-white"}`}>
                          3. Kickoff Timeline Agreed
                        </div>
                        <span className="text-[10px] text-zinc-500">Project delivery date aligned with agency capacity</span>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => toggleChecklist("proposalCreated")}
                    className="w-full p-4 rounded-2xl glass-panel text-left flex items-center justify-between hover:bg-white/[0.04] transition"
                  >
                    <div className="flex items-center gap-3">
                      {checklist.proposalCreated ? (
                        <CheckSquare className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Square className="w-5 h-5 text-zinc-500" />
                      )}
                      <div>
                        <div className={`text-xs font-bold ${checklist.proposalCreated ? "line-through text-zinc-500" : "text-white"}`}>
                          4. Digital Proposal Generated & Sent
                        </div>
                        <span className="text-[10px] text-zinc-500">Client has received 1-click interactive quote link</span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: 1-CLICK PROPOSAL BUILDER */}
            {activeTab === "proposal" && (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/20">
                  <h4 className="text-xs font-bold text-white mb-1">
                    📑 Odoo / Zoho Style Instant Agreement
                  </h4>
                  <p className="text-[11px] text-zinc-400">
                    Generate a live branded link for this client. When they click "Accept & Sign", deal moves to Closed Won automatically!
                  </p>
                </div>

                {createdQuoteToken ? (
                  <div className="glass-panel p-5 rounded-2xl border border-emerald-500/30 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Proposal Generated Successfully!</span>
                    </div>
                    <div className="bg-[#0b0c13] p-3 rounded-xl border border-white/[0.08] text-xs font-mono-num text-zinc-300 select-all truncate">
                      https://crm.digislashagency.com/quote/{createdQuoteToken}
                    </div>
                    <a
                      href={`/quote/${createdQuoteToken}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      <span>Preview Live Proposal Page</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  <form onSubmit={handleCreateProposal} className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-zinc-400 block mb-1">
                        Proposal Title
                      </label>
                      <input
                        type="text"
                        required
                        value={proposalTitle}
                        onChange={(e) => setProposalTitle(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-zinc-400 block mb-1">
                        Primary Scope Deliverable
                      </label>
                      <input
                        type="text"
                        required
                        value={proposalItem}
                        onChange={(e) => setProposalItem(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-zinc-400 block mb-1">
                        Total Investment Amount ($)
                      </label>
                      <input
                        type="number"
                        required
                        value={proposalAmount}
                        onChange={(e) => setProposalAmount(Number(e.target.value))}
                        className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 font-mono-num"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={generatingQuote}
                      className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/25 transition disabled:opacity-50"
                    >
                      {generatingQuote ? "Creating Digital Link..." : "Generate & Send Proposal Link"}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* TAB 4: TOUCHPOINT TIMELINE */}
            {activeTab === "activity" && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">
                  Full Customer Journey
                </h4>
                <div className="space-y-3">
                  {(lead.activities || []).map((act: any) => (
                    <div
                      key={act.id}
                      className="p-3.5 rounded-xl glass-panel border border-white/[0.06] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{act.title}</span>
                        <span className="text-[10px] text-zinc-500 font-mono-num">
                          {timeAgo(act.createdAt)}
                        </span>
                      </div>
                      {act.description && (
                        <p className="text-zinc-400 leading-relaxed">{act.description}</p>
                      )}
                    </div>
                  ))}
                  {(!lead.activities || lead.activities.length === 0) && (
                    <div className="text-center py-8 text-xs text-zinc-500">
                      No interactions logged yet.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Log Call Modal */}
      {showCallModal && (
        <div className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4">
          <div className="glass-panel bg-[#12141f] border border-white/[0.12] w-full max-w-md rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-sm font-bold text-white mb-3">📞 Log Call Outcome</h3>
            <form onSubmit={handleLogCall} className="space-y-3.5">
              <div>
                <label className="text-xs text-zinc-400 font-semibold block mb-1">
                  Call Result
                </label>
                <select
                  value={callOutcome}
                  onChange={(e) => setCallOutcome(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                >
                  <option value="Connected - Qualified" className="bg-[#12141d]">Connected - Qualified Deal</option>
                  <option value="Connected - Follow up needed" className="bg-[#12141d]">Connected - Follow Up Needed</option>
                  <option value="Left Voicemail" className="bg-[#12141d]">Left Voicemail / WhatsApp</option>
                  <option value="Busy / No Answer" className="bg-[#12141d]">No Answer / Busy</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-zinc-400 font-semibold block mb-1">
                  Discussion Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Key discussion points, objections, next steps..."
                  value={callNotes}
                  onChange={(e) => setCallNotes(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCallModal(false)}
                  className="px-4 py-2 bg-white/[0.04] text-xs text-zinc-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loggingCall}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition"
                >
                  {loggingCall ? "Saving..." : "Save Call Log"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
