"use client";

import { useEffect, useState } from "react";
import {
  MessageSquare,
  Search,
  Send,
  User,
  Phone,
  Mail,
  Building,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ExternalLink,
  ChevronLeft,
} from "lucide-react";
import { formatCurrency, timeAgo, formatDate } from "@/lib/utils";

const CHANNEL_BADGES: Record<string, { label: string; style: string }> = {
  WHATSAPP: { label: "WhatsApp", style: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  WEBSITE: { label: "Website Chat", style: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  FACEBOOK: { label: "Meta / IG", style: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" },
  CUSTOM_FORM: { label: "Web Form", style: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
};

export default function InboxPage() {
  const [threads, setThreads] = useState<any[]>([]);
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchThreads = () => {
    fetch("/api/inbox")
      .then((res) => res.json())
      .then((data) => {
        setThreads(data);
        if (data.length > 0 && !activeLeadId) {
          setActiveLeadId(data[0].id);
        }
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchThreads();
  }, []);

  const activeThread = threads.find((t) => t.id === activeLeadId) || threads[0];

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeLeadId) return;
    setSending(true);

    try {
      const res = await fetch("/api/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: activeLeadId,
          text: replyText,
          channel: activeThread?.channel || "WHATSAPP",
        }),
      });

      if (res.ok) {
        setReplyText("");
        fetchThreads();
      }
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex items-center gap-2.5 text-xs text-zinc-400">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading Omnichannel Inbox...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <MessageSquare className="w-6 h-6 text-emerald-400" />
              <span>Unified 2-Way Omnichannel Inbox</span>
            </h1>
            <span className="text-xs font-mono-num font-semibold text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              Live WhatsApp & Webchat
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Reply to leads across WhatsApp, website forms, and social inquiries from a single command dashboard.
          </p>
        </div>
      </div>

      {/* 2-Pane Chat Dashboard */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/[0.08] shadow-2xl flex-1 flex min-h-0">
        {/* Left Pane: Conversations List */}
        <div className={`w-full md:w-80 border-r border-white/[0.06] bg-[#090b12]/60 flex flex-col shrink-0 ${showMobileChat ? "hidden md:flex" : "flex"}`}>
          <div className="p-4 border-b border-white/[0.06]">
            <div className="text-xs font-bold text-white uppercase tracking-wider mb-1">
              Conversations ({threads.length})
            </div>
            <div className="text-[11px] text-zinc-400">
              Inbound omnichannel touchpoints
            </div>
          </div>

          <div className="divide-y divide-white/[0.04] overflow-y-auto flex-1">
            {threads.map((thread) => {
              const lastMsg = thread.messages?.[thread.messages.length - 1];
              const isSelected = thread.id === activeLeadId;
              const badge = CHANNEL_BADGES[thread.channel] || CHANNEL_BADGES.WEBSITE;

              return (
                <button
                  key={thread.id}
                  onClick={() => {
                    setActiveLeadId(thread.id);
                    setShowMobileChat(true);
                  }}
                  className={`w-full p-4 text-left transition flex items-start gap-3 ${
                    isSelected ? "bg-white/[0.06] border-l-2 border-indigo-500" : "hover:bg-white/[0.02]"
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-xs text-white shrink-0 mt-0.5">
                    {thread.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-white truncate">{thread.name}</span>
                      <span className="text-[10px] text-zinc-500 font-mono-num shrink-0">
                        {timeAgo(lastMsg?.createdAt || thread.createdAt)}
                      </span>
                    </div>

                    <p className="text-[11px] text-zinc-400 truncate">
                      {lastMsg?.text || thread.notes || "New inquiry received"}
                    </p>

                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border uppercase tracking-wider ${badge.style}`}>
                        {badge.label}
                      </span>
                      {thread.dealValue > 0 && (
                        <span className="text-[10px] font-mono-num font-bold text-emerald-400">
                          {formatCurrency(thread.dealValue)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Pane: Active Thread & 2-Way Reply */}
        {activeThread ? (
          <div className={`flex-1 flex flex-col min-w-0 bg-[#0d0f1a]/40 ${!showMobileChat ? "hidden md:flex" : "flex"}`}>
            {/* Conversation Header */}
            <div className="p-3.5 sm:p-4 sm:px-6 border-b border-white/[0.06] bg-white/[0.02] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setShowMobileChat(false)}
                  className="md:hidden p-1.5 -ml-1 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition shrink-0"
                  title="Back to conversations"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-extrabold text-sm shrink-0">
                  {activeThread.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white truncate">{activeThread.name}</h3>
                    {activeThread.company && (
                      <span className="text-xs text-zinc-400 truncate hidden sm:inline">({activeThread.company})</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 text-[11px] text-zinc-400 mt-0.5 truncate">
                    {activeThread.phone && (
                      <span className="font-mono-num text-zinc-300">{activeThread.phone}</span>
                    )}
                    {activeThread.email && (
                      <span className="font-mono-num text-zinc-400 hidden sm:inline">{activeThread.email}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-mono-num font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 sm:px-3 py-1 rounded-xl">
                  {formatCurrency(activeThread.dealValue)}
                </span>
              </div>
            </div>

            {/* Message Bubbles Area */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {/* Initial lead inquiry summary */}
              <div className="text-center my-2">
                <span className="text-[10px] text-zinc-500 font-mono-num px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.06]">
                  Lead captured via {activeThread.channel} • {formatDate(activeThread.createdAt)}
                </span>
              </div>

              {activeThread.notes && (!activeThread.messages || activeThread.messages.length === 0) && (
                <div className="flex justify-start">
                  <div className="max-w-md p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-zinc-200">
                    <div className="text-[10px] uppercase font-bold text-indigo-400 mb-1">
                      Inbound Note / Form Submission:
                    </div>
                    {activeThread.notes}
                  </div>
                </div>
              )}

              {(activeThread.messages || []).map((msg: any) => {
                const isAgent = msg.sender === "AGENT";
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isAgent ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-md p-4 rounded-2xl text-xs space-y-1 ${
                        isAgent
                          ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/20"
                          : "bg-white/[0.05] border border-white/[0.08] text-zinc-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[10px] opacity-75">
                        <span className="font-semibold uppercase tracking-wider">
                          {isAgent ? "DigiSlash Rep (You)" : activeThread.name}
                        </span>
                        <span className="font-mono-num">{timeAgo(msg.createdAt)}</span>
                      </div>
                      <p className="leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reply Input Box */}
            <form
              onSubmit={handleSendReply}
              className="p-4 border-t border-white/[0.06] bg-white/[0.02] flex items-center gap-3 shrink-0"
            >
              <input
                type="text"
                placeholder={`Type message to ${activeThread.name} via ${activeThread.channel}...`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="flex-1 bg-white/[0.03] border border-white/[0.08] text-xs text-white px-4 py-3 rounded-2xl focus:outline-none focus:border-indigo-500 transition"
              />
              <button
                type="submit"
                disabled={sending || !replyText.trim()}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg shadow-emerald-500/25 transition disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? "Sending..." : "Send Reply"}</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-xs text-zinc-500">
            Select a conversation on the left to start messaging.
          </div>
        )}
      </div>
    </div>
  );
}
