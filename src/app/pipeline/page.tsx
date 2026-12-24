"use client";

import { useEffect, useState } from "react";
import {
  Kanban,
  DollarSign,
  Clock,
  ArrowRight,
  PhoneCall,
  CheckCircle2,
  AlertTriangle,
  Plus,
  RefreshCw,
  ExternalLink,
  Sparkles,
  Zap,
} from "lucide-react";
import { formatCurrency, timeAgo } from "@/lib/utils";
import LeadDrawer from "@/components/LeadDrawer";

const STAGES = [
  { id: "NEW_LEAD", label: "New Inquiries", accent: "from-indigo-500/20 to-transparent", border: "border-indigo-500/30", badge: "bg-indigo-500/10 text-indigo-400" },
  { id: "CONTACT_ATTEMPTED", label: "Contact Attempted", accent: "from-blue-500/20 to-transparent", border: "border-blue-500/30", badge: "bg-blue-500/10 text-blue-400" },
  { id: "QUALIFIED", label: "Qualified Deal", accent: "from-amber-500/20 to-transparent", border: "border-amber-500/30", badge: "bg-amber-500/10 text-amber-400" },
  { id: "PROPOSAL_SENT", label: "Proposal Sent", accent: "from-purple-500/20 to-transparent", border: "border-purple-500/30", badge: "bg-purple-500/10 text-purple-400" },
  { id: "WON", label: "Closed Won 🏆", accent: "from-emerald-500/20 to-transparent", border: "border-emerald-500/30", badge: "bg-emerald-500/10 text-emerald-400" },
  { id: "LOST", label: "Closed Lost", accent: "from-zinc-500/20 to-transparent", border: "border-zinc-500/30", badge: "bg-zinc-500/10 text-zinc-400" },
];

const CHANNEL_COLORS: Record<string, string> = {
  WEBSITE: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  WHATSAPP: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  FACEBOOK: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  CUSTOM_FORM: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  MANUAL: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};

export default function PipelinePage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const fetchLeads = () => {
    fetch("/api/leads")
      .then((res) => res.json())
      .then((data) => {
        setLeads(data);
        if (selectedLead) {
          const updated = data.find((l: any) => l.id === selectedLead.id);
          if (updated) setSelectedLead(updated);
        }
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const moveStage = async (id: string, newStage: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: newStage }),
      });
      if (res.ok) fetchLeads();
    } finally {
      setUpdatingId(null);
    }
  };

  const markContacted = async (id: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "MARK_CONTACTED", stage: "CONTACT_ATTEMPTED" }),
      });
      if (res.ok) fetchLeads();
    } finally {
      setUpdatingId(null);
    }
  };

  const openDrawer = (lead: any) => {
    setSelectedLead(lead);
    setIsDrawerOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3 text-zinc-400">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-medium tracking-wide">Loading Deal Pipeline...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <Kanban className="w-6 h-6 text-indigo-400" />
              <span>Deal Pipeline (HubSpot Style)</span>
            </h1>
            <span className="text-xs font-mono-num font-semibold text-zinc-400 px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08]">
              {leads.length} Active Deals
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Click any deal card to open Deep Profile Drawer, log calls, check criteria, or generate 1-click proposals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchLeads}
            className="flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 rounded-xl border border-white/[0.08] transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="flex gap-4 items-start overflow-x-auto pb-6 snap-x snap-mandatory">
        {STAGES.map((stage) => {
          const stageLeads = leads.filter((l) => l.stage === stage.id);
          const totalVal = stageLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);

          return (
            <div
              key={stage.id}
              className={`rounded-2xl glass-panel p-3.5 flex flex-col min-h-[580px] w-[85vw] sm:w-[310px] lg:w-[280px] shrink-0 snap-start relative overflow-hidden border ${stage.border}`}
            >
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stage.accent}`}></div>

              {/* Stage Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
                <div>
                  <h3 className="text-xs font-bold text-zinc-200 tracking-tight">{stage.label}</h3>
                  <div className="text-[11px] font-mono-num font-bold text-zinc-400 mt-0.5">
                    {formatCurrency(totalVal)}
                  </div>
                </div>
                <span className={`text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-md border ${stage.badge}`}>
                  {stageLeads.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-3 flex-1">
                {stageLeads.map((lead) => (
                  <div
                    key={lead.id}
                    onClick={() => openDrawer(lead)}
                    className="p-4 rounded-xl bg-[#141622]/90 border border-white/[0.07] hover:border-indigo-500/40 shadow-sm hover:shadow-xl transition-all duration-200 group cursor-pointer"
                  >
                    {/* Top Row: Channel Badge & Score */}
                    <div className="flex items-center justify-between text-[10px] mb-2.5">
                      <span
                        className={`font-semibold px-2 py-0.5 rounded border uppercase tracking-wider ${
                          CHANNEL_COLORS[lead.channel] || CHANNEL_COLORS.WEBSITE
                        }`}
                      >
                        {lead.channel}
                      </span>
                      <span className="font-mono-num font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                        Score: {lead.score}
                      </span>
                    </div>

                    {/* Lead Title & Company */}
                    <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                      {lead.name}
                    </h4>
                    {lead.company && (
                      <p className="text-[11px] text-zinc-400 font-medium truncate mt-0.5">
                        {lead.company}
                      </p>
                    )}

                    {/* Deal Value */}
                    <div className="text-xs font-bold text-emerald-400 font-mono-num mt-2.5">
                      {formatCurrency(lead.dealValue)}
                    </div>

                    {/* Campaign Source info */}
                    {lead.source && (
                      <div className="text-[10px] text-zinc-500 mt-1 truncate">
                        {lead.source}
                      </div>
                    )}

                    {/* Speed-to-lead SLA button for New Leads */}
                    {lead.stage === "NEW_LEAD" && (
                      <div className="mt-3 pt-2.5 border-t border-white/[0.06]">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            markContacted(lead.id);
                          }}
                          disabled={updatingId === lead.id}
                          className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white text-[11px] font-bold py-2 rounded-xl shadow-lg shadow-red-600/30 transition hover:scale-[1.02]"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>Mark Contacted (&lt;5m)</span>
                        </button>
                      </div>
                    )}

                    {/* Bottom Stage Progress Pill */}
                    <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                      <span className="text-[10px] text-zinc-500 font-mono-num">
                        {timeAgo(lead.createdAt)}
                      </span>

                      {lead.stage !== "WON" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const currIdx = STAGES.findIndex((s) => s.id === lead.stage);
                            if (currIdx < STAGES.length - 1) {
                              moveStage(lead.id, STAGES[currIdx + 1].id);
                            }
                          }}
                          disabled={updatingId === lead.id}
                          className="text-[10px] font-semibold text-indigo-300 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded-lg border border-indigo-500/20 flex items-center gap-1 transition"
                        >
                          <span>Advance</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {stageLeads.length === 0 && (
                  <div className="h-32 flex flex-col items-center justify-center border border-dashed border-white/[0.06] rounded-xl text-center p-3">
                    <span className="text-[11px] text-zinc-600">No deals in this stage</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide-over Deep Profile Drawer */}
      <LeadDrawer
        lead={selectedLead}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onUpdate={fetchLeads}
      />
    </div>
  );
}
