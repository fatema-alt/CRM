"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Filter,
  Plus,
  RefreshCw,
  Mail,
  Phone,
  Building,
  DollarSign,
  Tag,
  CheckCircle2,
  X,
  Sparkles,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import LeadDrawer from "@/components/LeadDrawer";

const CHANNEL_COLORS: Record<string, string> = {
  WEBSITE: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  WHATSAPP: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  FACEBOOK: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  CUSTOM_FORM: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  MANUAL: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    channel: "WEBSITE",
    source: "Manual Ingestion",
    dealValue: "5000",
    notes: "",
  });

  const fetchLeads = () => {
    let url = `/api/leads?`;
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (channelFilter) url += `channel=${encodeURIComponent(channelFilter)}&`;

    fetch(url)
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
  }, [search, channelFilter]);

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({
          name: "",
          email: "",
          phone: "",
          company: "",
          channel: "WEBSITE",
          source: "Manual Ingestion",
          dealValue: "5000",
          notes: "",
        });
        fetchLeads();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const openDrawer = (lead: any) => {
    setSelectedLead(lead);
    setIsDrawerOpen(true);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <Users className="w-6 h-6 text-indigo-400" />
              <span>Lead Directory & Marketing Attribution</span>
            </h1>
            <span className="text-xs font-mono-num font-semibold text-zinc-400 px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08]">
              {leads.length} Records
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Click any row to open Deep Profile, log calls, WhatsApp directly, and generate 1-click proposals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Inbound Deal</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-3.5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by name, email, or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-zinc-200 pl-10 pr-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="bg-white/[0.03] border border-white/[0.08] text-xs text-zinc-300 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
          >
            <option value="" className="bg-[#12141d]">All Inbound Channels</option>
            <option value="WEBSITE" className="bg-[#12141d]">Website Forms</option>
            <option value="WHATSAPP" className="bg-[#12141d]">WhatsApp Cloud API</option>
            <option value="FACEBOOK" className="bg-[#12141d]">Facebook / Meta Lead Gen</option>
            <option value="CUSTOM_FORM" className="bg-[#12141d]">Custom Webhook Form</option>
          </select>

          <button
            onClick={fetchLeads}
            className="p-2.5 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 rounded-xl border border-white/[0.08] transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="glass-panel rounded-2xl overflow-x-auto shadow-2xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.02] border-b border-white/[0.06] text-zinc-400 uppercase text-[10px] tracking-wider font-bold">
            <tr>
              <th className="px-6 py-4">Lead / Contact</th>
              <th className="px-6 py-4">Channel & Source</th>
              <th className="px-6 py-4">Pipeline Stage</th>
              <th className="px-6 py-4">Deal Value</th>
              <th className="px-6 py-4">Intent Score</th>
              <th className="px-6 py-4">Assigned Rep</th>
              <th className="px-6 py-4">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] text-zinc-300">
            {leads.map((lead) => (
              <tr
                key={lead.id}
                onClick={() => openDrawer(lead)}
                className="hover:bg-white/[0.04] transition cursor-pointer group"
              >
                {/* Lead Contact Info */}
                <td className="px-6 py-4">
                  <div className="font-bold text-white text-sm group-hover:text-indigo-300 transition">
                    {lead.name}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-zinc-400 mt-1">
                    {lead.email && (
                      <span className="flex items-center gap-1 font-mono-num">
                        <Mail className="w-3 h-3 text-zinc-500" /> {lead.email}
                      </span>
                    )}
                    {lead.phone && (
                      <span className="flex items-center gap-1 font-mono-num">
                        <Phone className="w-3 h-3 text-zinc-500" /> {lead.phone}
                      </span>
                    )}
                  </div>
                  {lead.company && (
                    <div className="flex items-center gap-1 text-[11px] text-zinc-400 mt-0.5">
                      <Building className="w-3 h-3 text-zinc-500" /> {lead.company}
                    </div>
                  )}
                </td>

                {/* Channel & Source */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider ${
                      CHANNEL_COLORS[lead.channel] || CHANNEL_COLORS.WEBSITE
                    }`}
                  >
                    {lead.channel}
                  </span>
                  <div className="text-[11px] text-zinc-400 mt-1 truncate max-w-[200px]">
                    {lead.source || "Website Inbound"}
                  </div>
                  {lead.utmCampaign && (
                    <div className="text-[10px] font-mono-num text-zinc-500 truncate mt-0.5">
                      Camp: {lead.utmCampaign}
                    </div>
                  )}
                </td>

                {/* Stage */}
                <td className="px-6 py-4">
                  <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white/[0.04] text-indigo-300 border border-white/[0.08]">
                    {lead.stage.replace("_", " ")}
                  </span>
                </td>

                {/* Deal Value */}
                <td className="px-6 py-4 font-extrabold text-emerald-400 font-mono-num text-sm">
                  {formatCurrency(lead.dealValue)}
                </td>

                {/* Score */}
                <td className="px-6 py-4">
                  <span className="font-extrabold font-mono-num text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg text-xs">
                    {lead.score}/100
                  </span>
                </td>

                {/* Assigned Rep */}
                <td className="px-6 py-4 text-zinc-300 font-medium">
                  {lead.assignedTo?.name || (
                    <span className="text-zinc-600 italic">Auto-Assigned</span>
                  )}
                </td>

                {/* Date */}
                <td className="px-6 py-4 text-zinc-500 text-[11px] font-mono-num">
                  {formatDate(lead.createdAt)}
                </td>
              </tr>
            ))}

            {leads.length === 0 && !loading && (
              <tr>
                <td colSpan={7} className="text-center py-16 text-zinc-500">
                  No leads recorded. Drop the tracker script onto your site to start auto-ingesting!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Slide-over Deep Profile Drawer */}
      <LeadDrawer
        lead={selectedLead}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onUpdate={fetchLeads}
      />

      {/* Manual Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel bg-[#12141f] border border-white/[0.12] w-full max-w-lg rounded-3xl p-7 shadow-2xl relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute right-5 top-5 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">Add Inbound Deal / Lead</h3>
            <p className="text-xs text-zinc-400 mb-5">
              Enter customer details. System will calculate lead score and generate ClickUp follow-up task.
            </p>

            <form onSubmit={handleCreateLead} className="space-y-4">
              <div>
                <label className="text-xs text-zinc-400 font-semibold">Contact Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl mt-1 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs text-zinc-400 font-semibold">Email Address</label>
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl mt-1 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 font-semibold">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 234-5678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl mt-1 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs text-zinc-400 font-semibold">Company Name</label>
                  <input
                    type="text"
                    placeholder="Acme Corp"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl mt-1 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 font-semibold">Estimated Deal Value ($)</label>
                  <input
                    type="number"
                    value={formData.dealValue}
                    onChange={(e) => setFormData({ ...formData, dealValue: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl mt-1 focus:outline-none focus:border-indigo-500 font-mono-num"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-400 font-semibold">Channel</label>
                <select
                  value={formData.channel}
                  onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl mt-1 focus:outline-none focus:border-indigo-500"
                >
                  <option value="WEBSITE" className="bg-[#12141d]">Website Form</option>
                  <option value="WHATSAPP" className="bg-[#12141d]">WhatsApp</option>
                  <option value="FACEBOOK" className="bg-[#12141d]">Facebook / Meta</option>
                  <option value="CUSTOM_FORM" className="bg-[#12141d]">Custom Form</option>
                  <option value="MANUAL" className="bg-[#12141d]">Manual Outbound</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-zinc-400 font-semibold">Project Notes / Brief</label>
                <textarea
                  rows={3}
                  placeholder="Key deliverables and requirements..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl mt-1 focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-500/25 transition"
                >
                  {submitting ? "Saving..." : "Create Deal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
