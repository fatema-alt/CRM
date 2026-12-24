"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  Timer,
  Play,
  Square,
  Camera,
  Download,
  Monitor,
  Apple,
  Users,
  Clock,
  DollarSign,
  Activity,
  Trash2,
  Plus,
  Copy,
  Check,
  KeyRound,
  Upload,
  X,
  FileBarChart2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = String(Math.floor(s / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return `${h}:${m}:${sec}`;
}

function formatHours(totalSec: number): string {
  const h = totalSec / 3600;
  return `${h.toFixed(2)}h`;
}

const STATUS_BADGE: Record<string, { label: string; dot: string; style: string }> = {
  active: { label: "Active", dot: "bg-emerald-400 animate-pulse", style: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25" },
  idle: { label: "Idle", dot: "bg-amber-400", style: "bg-amber-500/10 text-amber-300 border-amber-500/25" },
  on_break: { label: "Break", dot: "bg-cyan-400", style: "bg-cyan-500/10 text-cyan-300 border-cyan-500/25" },
  offline: { label: "Offline", dot: "bg-zinc-500", style: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
};

export default function TimeTrackerPage() {
  const [tab, setTab] = useState<"live" | "screenshots" | "reports" | "desktop">("live");
  const [range, setRange] = useState<"today" | "week" | "month">("week");
  const [selectedUserId, setSelectedUserId] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const [data, setData] = useState<any>(null);
  const [screenshots, setScreenshots] = useState<any[]>([]);
  const [tokens, setTokens] = useState<any[]>([]);

  // Live timer form & stopwatch
  const [taskId, setTaskId] = useState("");
  const [leadId, setLeadId] = useState("");
  const [note, setNote] = useState("");
  const [billable, setBillable] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [starting, setStarting] = useState(false);

  // Screen capture (live browser screenshot via getDisplayMedia)
  const [capturing, setCapturing] = useState(false);
  const [autoSnap, setAutoSnap] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "ok" | "err" } | null>(null);
  const autoSnapRef = useRef<NodeJS.Timeout | null>(null);

  // Lightbox preview
  const [lightboxShot, setLightboxShot] = useState<any | null>(null);

  // Manual entry modal
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualForm, setManualForm] = useState({
    taskId: "",
    leadId: "",
    note: "",
    startedAt: "",
    endedAt: "",
    billable: true,
  });

  // Device token creation
  const [tokenLabel, setTokenLabel] = useState("Windows / Mac Work Laptop");
  const [tokenTargetUserId, setTokenTargetUserId] = useState("");
  const [newRawToken, setNewRawToken] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const showToast = useCallback((msg: string, type: "ok" | "err" = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  }, []);

  const fetchOverview = useCallback(async () => {
    let url = `/api/time-tracker?range=${encodeURIComponent(range)}`;
    if (selectedUserId !== "ALL") url += `&userId=${encodeURIComponent(selectedUserId)}`;
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      setData(json);
      if (json.activeEntry) {
        setElapsedSec(json.activeEntry.effectiveDurationSec || 0);
      } else {
        setElapsedSec(0);
      }
    }
    setLoading(false);
  }, [range, selectedUserId]);

  const fetchScreenshots = useCallback(async () => {
    let url = `/api/time-tracker/screenshots?range=${encodeURIComponent(range)}`;
    if (selectedUserId !== "ALL") url += `&userId=${encodeURIComponent(selectedUserId)}`;
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      setScreenshots(json.screenshots || []);
    }
  }, [range, selectedUserId]);

  const fetchTokens = useCallback(async () => {
    const res = await fetch("/api/time-tracker/tokens");
    if (res.ok) {
      const json = await res.json();
      setTokens(json.tokens || []);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
    fetchScreenshots();
    fetchTokens();
  }, [fetchOverview, fetchScreenshots, fetchTokens]);

  // Tick local stopwatch every second when timer is active
  useEffect(() => {
    if (!data?.activeEntry) return;
    const id = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [data?.activeEntry]);

  // Heartbeat ping every 30s while running
  useEffect(() => {
    const activeId = data?.activeEntry?.id;
    if (!activeId) return;
    const ping = setInterval(() => {
      fetch("/api/time-tracker", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: activeId, action: "PING", appName: "CRM Web Tracker" }),
      }).catch(() => {});
    }, 30000);
    return () => clearInterval(ping);
  }, [data?.activeEntry?.id]);

  // Browser screenshot capture using getDisplayMedia
  const captureBrowserScreenshot = useCallback(async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      showToast("Screen capture is not supported on this browser. Use Upload or Desktop App.", "err");
      return;
    }
    setCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      const video = document.createElement("video");
      video.srcObject = stream;
      await video.play();

      const canvas = document.createElement("canvas");
      const maxW = 1280;
      const scale = video.videoWidth > maxW ? maxW / video.videoWidth : 1;
      canvas.width = Math.round((video.videoWidth || 1280) * scale);
      canvas.height = Math.round((video.videoHeight || 720) * scale);
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Stop screen share immediately after snapshot
      stream.getTracks().forEach((t) => t.stop());

      const dataUrl = canvas.toDataURL("image/webp", 0.78);
      const res = await fetch("/api/time-tracker/screenshots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl: dataUrl,
          timeEntryId: data?.activeEntry?.id || null,
          appName: "CRM Web Capture",
          activityPct: 95,
          source: "web",
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }
      showToast("Screenshot captured & saved privately to TimeSlash gallery!");
      fetchScreenshots();
      fetchOverview();
    } catch (err: any) {
      if (err?.name !== "AbortError" && err?.name !== "NotAllowedError") {
        showToast(err.message || "Screenshot cancelled", "err");
      }
    } finally {
      setCapturing(false);
    }
  }, [data?.activeEntry?.id, fetchOverview, fetchScreenshots, showToast]);

  // Optional auto-reminder capture every 10 minutes
  useEffect(() => {
    if (autoSnap && data?.activeEntry) {
      autoSnapRef.current = setInterval(() => {
        showToast("10-min TimeSlash interval reached — click Capture Screen to save proof.");
      }, 10 * 60 * 1000);
    }
    return () => {
      if (autoSnapRef.current) clearInterval(autoSnapRef.current);
    };
  }, [autoSnap, data?.activeEntry, showToast]);

  const handleStartTimer = async (e: React.FormEvent) => {
    e.preventDefault();
    setStarting(true);
    try {
      const res = await fetch("/api/time-tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: taskId || null,
          leadId: leadId || null,
          note: note.trim() || null,
          billable,
        }),
      });
      if (!res.ok) throw new Error("Failed to start timer");
      showToast("Live timer started! Synced with your TimeSlash presence.");
      setNote("");
      await fetchOverview();
    } catch (err: any) {
      showToast(err.message, "err");
    } finally {
      setStarting(false);
    }
  };

  const handleStopTimer = async () => {
    if (!data?.activeEntry?.id) return;
    const res = await fetch("/api/time-tracker", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: data.activeEntry.id, action: "STOP" }),
    });
    if (res.ok) {
      showToast("Session stopped & saved to Timesheets + Commissions!");
      setAutoSnap(false);
      await fetchOverview();
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/time-tracker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "manual", ...manualForm }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "Failed to save manual entry", "err");
      return;
    }
    setShowManualModal(false);
    setManualForm({ taskId: "", leadId: "", note: "", startedAt: "", endedAt: "", billable: true });
    showToast("Manual time log added to Timesheets!");
    fetchOverview();
  };

  const handleDeleteEntry = async (id: string) => {
    if (!confirm("Delete this time entry?")) return;
    const res = await fetch(`/api/time-tracker?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Time entry removed.");
      fetchOverview();
    }
  };

  const handleUploadScreenshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    form.append("appName", "Manual Upload");
    form.append("source", "upload");
    if (data?.activeEntry?.id) form.append("timeEntryId", data.activeEntry.id);

    const res = await fetch("/api/time-tracker/screenshots", { method: "POST", body: form });
    const json = await res.json();
    e.target.value = "";
    if (!res.ok) {
      showToast(json.error || "Upload failed", "err");
      return;
    }
    showToast("Screenshot uploaded!");
    fetchScreenshots();
    fetchOverview();
  };

  const handleDeleteScreenshot = async (id: string) => {
    if (!confirm("Permanently delete this screenshot?")) return;
    const res = await fetch(`/api/time-tracker/screenshots?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setLightboxShot(null);
      showToast("Screenshot deleted.");
      fetchScreenshots();
      fetchOverview();
    }
  };

  const handleCreateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/time-tracker/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: tokenLabel || "Desktop Device",
        userId: tokenTargetUserId || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "Failed to create token", "err");
      return;
    }
    setNewRawToken(json.rawToken);
    fetchTokens();
    showToast("Device token generated! Copy it now — it won't be shown again.");
  };

  const handleRevokeToken = async (id: string) => {
    if (!confirm("Revoke this desktop device token?")) return;
    const res = await fetch(`/api/time-tracker/tokens?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Device token revoked.");
      fetchTokens();
    }
  };

  const copyText = (txt: string, key: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3 text-zinc-400">
          <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium tracking-wide">Loading TimeSlash Engine...</span>
        </div>
      </div>
    );
  }

  const activeEntry = data?.activeEntry;
  const isAdminOrMgr = data?.currentUser?.role === "ADMIN" || data?.currentUser?.role === "MANAGER";

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-4 sm:right-8 z-50 p-3.5 rounded-2xl text-xs font-semibold shadow-2xl flex items-center gap-2.5 backdrop-blur-xl border ${
            toast.type === "err"
              ? "bg-red-950/90 border-red-500/40 text-red-200"
              : "bg-emerald-950/90 border-emerald-500/40 text-emerald-200"
          }`}
        >
          {toast.type === "err" ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-5 sm:p-7 border border-cyan-500/20 shadow-2xl bg-gradient-to-r from-cyan-950/30 via-indigo-950/20 to-transparent">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-semibold text-cyan-300">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>TimeSlash × Conversion CRM</span>
              <span className="text-zinc-600">•</span>
              <span className="text-emerald-400">Zero Keylogging</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Team Time Tracker, Screenshots & Reports
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Track live hours per task & lead, capture work-proof screenshots, monitor team presence, export CSV timesheets, and pair Windows / macOS desktop agents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setShowManualModal(true)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition"
            >
              <Plus className="w-4 h-4" />
              <span>Log Manual</span>
            </button>
            <a
              href={`/api/time-tracker/export?range=${range}${selectedUserId !== "ALL" ? `&userId=${selectedUserId}` : ""}`}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-cyan-500/20 transition"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </a>
          </div>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-emerald-500/20">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
            <span>Active Now</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono-num mt-2">
            {data?.stats?.onlineCount || 0} / {data?.stats?.totalMembers || 0}
          </div>
          <span className="text-[11px] text-zinc-500 mt-1 block">Live team members</span>
        </div>

        <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-cyan-500/20">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
            <span>Today Tracked</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono-num mt-2">
            {formatHours(data?.stats?.todaySeconds || 0)}
          </div>
          <span className="text-[11px] text-zinc-500 mt-1 block">
            {range.toUpperCase()} total: {formatHours(data?.stats?.totalSeconds || 0)}
          </span>
        </div>

        <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-indigo-500/20">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
            <span>Billable Earned</span>
            <DollarSign className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-indigo-300 font-mono-num mt-2">
            {formatCurrency(data?.stats?.totalBillableUsd || 0)}
          </div>
          <span className="text-[11px] text-zinc-500 mt-1 block">Synced to /commissions</span>
        </div>

        <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-amber-500/20">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
            <span>Screenshots / Activity</span>
            <Camera className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono-num mt-2">
            {data?.stats?.screenshotCount || 0}
          </div>
          <span className="text-[11px] text-zinc-500 mt-1 block">
            Avg Activity: {data?.stats?.avgActivityPct || 0}%
          </span>
        </div>
      </div>

      {/* Tabs + Range Filter */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
        <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap text-xs">
          {[
            { id: "live", label: "Live Timer & Team", icon: Timer },
            { id: "screenshots", label: `Screenshots (${screenshots.length})`, icon: Camera },
            { id: "reports", label: "Reports & Timesheets", icon: FileBarChart2 },
            { id: "desktop", label: "Windows & Mac App", icon: Monitor },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition shrink-0 ${
                  tab === t.id
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs shrink-0">
          {(["today", "week", "month"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition ${
                range === r
                  ? "bg-indigo-600 text-white"
                  : "bg-white/[0.03] text-zinc-400 hover:text-white border border-white/[0.06]"
              }`}
            >
              {r}
            </button>
          ))}

          {isAdminOrMgr && (
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="bg-[#12141d] border border-white/[0.08] text-xs text-zinc-200 px-3 py-1.5 rounded-lg focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Members</option>
              {(data?.users || []).map((u: any) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={() => {
              fetchOverview();
              fetchScreenshots();
            }}
            className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* TAB 1: LIVE TIMER & TEAM PRESENCE */}
      {tab === "live" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Stopwatch Control */}
          <div className="lg:col-span-2 glass-panel rounded-3xl p-5 sm:p-7 border border-white/[0.08] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${activeEntry ? "bg-emerald-400 animate-pulse" : "bg-zinc-600"}`} />
                  <span>{activeEntry ? "Live Session Running" : "Start New Work Session"}</span>
                </h2>
                {activeEntry && (
                  <p className="text-xs text-cyan-300 mt-1">
                    {activeEntry.task?.title || activeEntry.note || "Working on CRM tasks"}
                    {activeEntry.lead ? ` • ${activeEntry.lead.name}` : ""}
                  </p>
                )}
              </div>

              <div className="text-4xl sm:text-5xl font-black font-mono-num text-white tracking-tight">
                {formatClock(elapsedSec)}
              </div>
            </div>

            {activeEntry ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleStopTimer}
                    className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold text-xs px-6 py-3 rounded-2xl shadow-lg shadow-red-500/20 transition"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>Stop & Save Session</span>
                  </button>

                  <button
                    onClick={captureBrowserScreenshot}
                    disabled={capturing}
                    className="flex items-center gap-2 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 font-bold text-xs px-5 py-3 rounded-2xl transition disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{capturing ? "Capturing..." : "Capture Screenshot Now"}</span>
                  </button>

                  <label className="flex items-center gap-2 text-xs text-zinc-300 bg-white/[0.03] border border-white/[0.06] px-3.5 py-2.5 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoSnap}
                      onChange={(e) => setAutoSnap(e.target.checked)}
                      className="rounded accent-cyan-500"
                    />
                    <span>10m capture reminder</span>
                  </label>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-xs text-zinc-400">
                  Started at <strong className="text-zinc-200 font-mono-num">{new Date(activeEntry.startedAt).toLocaleTimeString()}</strong> • Source: <strong className="text-cyan-300 uppercase">{activeEntry.source}</strong> • Billable: <strong className={activeEntry.billable ? "text-emerald-400" : "text-zinc-400"}>{activeEntry.billable ? "YES" : "NO"}</strong>
                </div>
              </div>
            ) : (
              <form onSubmit={handleStartTimer} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-zinc-300 font-semibold block mb-1">Link to CRM Task (Optional)</label>
                    <select
                      value={taskId}
                      onChange={(e) => setTaskId(e.target.value)}
                      className="w-full bg-[#12141d] border border-white/[0.08] text-zinc-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-cyan-500"
                    >
                      <option value="">-- General / No Task --</option>
                      {(data?.tasks || []).map((t: any) => (
                        <option key={t.id} value={t.id}>
                          [{t.priority}] {t.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-zinc-300 font-semibold block mb-1">Link to Lead / Client (Optional)</label>
                    <select
                      value={leadId}
                      onChange={(e) => setLeadId(e.target.value)}
                      className="w-full bg-[#12141d] border border-white/[0.08] text-zinc-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-cyan-500"
                    >
                      <option value="">-- No Lead Linked --</option>
                      {(data?.leads || []).map((l: any) => (
                        <option key={l.id} value={l.id}>
                          {l.name} {l.company ? `(${l.company})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-zinc-300 font-semibold block mb-1">What are you working on?</label>
                  <input
                    type="text"
                    placeholder="e.g. Client funnel setup, proposal follow-up, Meta ads optimization..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={billable}
                      onChange={(e) => setBillable(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    <span>Billable time (counts toward hourly payout)</span>
                  </label>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={captureBrowserScreenshot}
                      disabled={capturing}
                      className="flex items-center gap-1.5 bg-white/[0.04] hover:bg-white/[0.08] text-cyan-300 border border-cyan-500/20 px-4 py-2.5 rounded-xl font-semibold transition"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Capture Screen</span>
                    </button>

                    <button
                      type="submit"
                      disabled={starting}
                      className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{starting ? "Starting..." : "Start Timer"}</span>
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Recent quick sessions */}
            <div className="pt-4 border-t border-white/[0.06]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Recent Work Sessions</h3>
                <button onClick={() => setTab("reports")} className="text-xs text-cyan-400 hover:underline">
                  Full Report →
                </button>
              </div>
              <div className="space-y-2">
                {(data?.entries || []).slice(0, 5).map((e: any) => (
                  <div
                    key={e.id}
                    className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">
                        {e.task?.title || e.note || "Tracked Session"}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 truncate">
                        {e.user.name} • {e.source.toUpperCase()} • {new Date(e.startedAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono-num">
                      <div className="font-bold text-cyan-300">
                        {e.endedAt ? formatHours(e.effectiveDurationSec) : "LIVE"}
                      </div>
                      <div className="text-[10px] text-emerald-400">{formatCurrency(e.earnedUsd)}</div>
                    </div>
                  </div>
                ))}
                {(data?.entries || []).length === 0 && (
                  <div className="text-center py-6 text-xs text-zinc-500 border border-dashed border-white/[0.06] rounded-xl">
                    No tracked sessions yet. Click <strong>Start Timer</strong> above or start a timer from <Link href="/tasks" className="text-cyan-400 underline">Tasks</Link>!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Live Team Presence */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6 border border-white/[0.08] space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Live Team Presence</span>
            </h3>
            <div className="space-y-3">
              {(data?.teamReport || []).map((rep: any) => {
                const badge = STATUS_BADGE[rep.liveStatus] || STATUS_BADGE.offline;
                return (
                  <div
                    key={rep.id}
                    className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{rep.name}</div>
                        <div className="text-[10px] text-zinc-500 truncate">{rep.lastApp || rep.role}</div>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${badge.style}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono-num text-zinc-400 pt-1.5 border-t border-white/[0.05]">
                      <span>Today: <strong className="text-white">{formatHours(rep.todaySec)}</strong></span>
                      <span>Rate: <strong className="text-emerald-400">${rep.hourlyRateUsd}/hr</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCREENSHOTS GALLERY */}
      {tab === "screenshots" && (
        <div className="space-y-5">
          <div className="glass-panel p-4 rounded-2xl border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">Screenshot Proof Gallery</h3>
              <p className="text-xs text-zinc-400">
                Private per-organization storage. Capture directly from browser, upload an image, or sync automatically from the Windows / Mac Desktop Agent.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={captureBrowserScreenshot}
                disabled={capturing}
                className="flex items-center gap-1.5 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold px-3.5 py-2 rounded-xl transition"
              >
                <Camera className="w-4 h-4" />
                <span>{capturing ? "Capturing..." : "Capture Screen"}</span>
              </button>
              <label className="flex items-center gap-1.5 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-white text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer transition">
                <Upload className="w-4 h-4" />
                <span>Upload Image</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleUploadScreenshot} />
              </label>
            </div>
          </div>

          {screenshots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {screenshots.map((shot) => (
                <div
                  key={shot.id}
                  onClick={() => setLightboxShot(shot)}
                  className="glass-panel rounded-2xl overflow-hidden border border-white/[0.08] hover:border-cyan-500/40 transition cursor-pointer group"
                >
                  <div className="aspect-video bg-black/60 overflow-hidden relative">
                    <img
                      src={shot.imageUrl}
                      alt={shot.appName || "Screenshot"}
                      className={`w-full h-full object-cover group-hover:scale-105 transition duration-300 ${shot.blurred ? "blur-sm" : ""}`}
                    />
                    <span className="absolute top-2 right-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-black/70 text-cyan-300 border border-white/10">
                      {shot.source}
                    </span>
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{shot.user?.name || "Member"}</div>
                      <div className="text-[11px] text-zinc-400 truncate">
                        {shot.appName || "Capture"} • {new Date(shot.capturedAt).toLocaleString()}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono-num font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded shrink-0">
                      {shot.activityPct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel p-14 rounded-3xl border border-dashed border-white/[0.1] text-center space-y-3">
              <Camera className="w-10 h-10 text-zinc-600 mx-auto" />
              <div className="text-sm font-bold text-zinc-300">No screenshots captured in this range yet</div>
              <p className="text-xs text-zinc-500 max-w-md mx-auto">
                Click <strong>Capture Screen</strong> to snap a live proof screenshot right now, upload an image, or connect the TimeSlash Windows / Mac Desktop App.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REPORTS & TIMESHEETS */}
      {tab === "reports" && (
        <div className="space-y-6">
          {/* Per-Member Summary Table */}
          <div className="glass-panel rounded-2xl overflow-x-auto border border-white/[0.08]">
            <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Team Productivity & Payout Summary ({range})
              </h3>
              <Link href="/commissions" className="text-xs text-emerald-400 hover:underline flex items-center gap-1">
                <span>View Commission Payouts</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] border-b border-white/[0.06] text-zinc-400 uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Today</th>
                  <th className="px-5 py-3.5">Total ({range})</th>
                  <th className="px-5 py-3.5">Sessions</th>
                  <th className="px-5 py-3.5">Avg Activity</th>
                  <th className="px-5 py-3.5">Hourly Rate</th>
                  <th className="px-5 py-3.5">Billable USD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-zinc-300">
                {(data?.teamReport || []).map((r: any) => {
                  const badge = STATUS_BADGE[r.liveStatus] || STATUS_BADGE.offline;
                  return (
                    <tr key={r.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-white">{r.name}</div>
                        <div className="text-[11px] text-zinc-500">{r.email}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.style}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono-num">{formatHours(r.todaySec)}</td>
                      <td className="px-5 py-3.5 font-mono-num font-bold text-cyan-300">{formatHours(r.totalSec)}</td>
                      <td className="px-5 py-3.5 font-mono-num">{r.sessions}</td>
                      <td className="px-5 py-3.5 font-mono-num text-amber-400">{r.avgActivityPct}%</td>
                      <td className="px-5 py-3.5 font-mono-num">${r.hourlyRateUsd}/hr</td>
                      <td className="px-5 py-3.5 font-mono-num font-bold text-emerald-400">{formatCurrency(r.billableUsd)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Detailed Session Logs */}
          <div className="glass-panel rounded-2xl overflow-x-auto border border-white/[0.08]">
            <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Detailed Timesheet Entries ({(data?.entries || []).length})
              </h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] border-b border-white/[0.06] text-zinc-400 uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Task / Note</th>
                  <th className="px-5 py-3.5">Source</th>
                  <th className="px-5 py-3.5">Started</th>
                  <th className="px-5 py-3.5">Duration</th>
                  <th className="px-5 py-3.5">Activity</th>
                  <th className="px-5 py-3.5">Shots</th>
                  <th className="px-5 py-3.5">Earned</th>
                  <th className="px-5 py-3.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-zinc-300">
                {(data?.entries || []).map((e: any) => (
                  <tr key={e.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-semibold text-white">{e.user.name}</td>
                    <td className="px-5 py-3.5 max-w-[260px]">
                      <div className="truncate text-zinc-200">{e.task?.title || e.note || "—"}</div>
                      {e.lead && <div className="text-[10px] text-indigo-400 truncate">Lead: {e.lead.name}</div>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-cyan-300">
                        {e.source}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono-num text-[11px] text-zinc-400">
                      {new Date(e.startedAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 font-mono-num font-bold text-white">
                      {e.endedAt ? formatClock(e.effectiveDurationSec) : <span className="text-emerald-400">RUNNING</span>}
                    </td>
                    <td className="px-5 py-3.5 font-mono-num text-amber-400">{e.activityPct}%</td>
                    <td className="px-5 py-3.5 font-mono-num">{e._count?.screenshots || 0}</td>
                    <td className="px-5 py-3.5 font-mono-num text-emerald-400 font-bold">{formatCurrency(e.earnedUsd)}</td>
                    <td className="px-5 py-3.5 text-right">
                      {(isAdminOrMgr || e.userId === data?.currentUser?.id) && (
                        <button
                          onClick={() => handleDeleteEntry(e.id)}
                          className="p-1.5 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-red-500/10"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {(data?.entries || []).length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-5 py-12 text-center text-zinc-500">
                      No timesheet entries recorded in this range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: DESKTOP APPS (WINDOWS & MAC) */}
      {tab === "desktop" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Generate Device Pairing Token */}
          <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Device Pairing Tokens</h3>
                <p className="text-xs text-zinc-400">Connect Windows & macOS TimeSlash Desktop Agents directly to this CRM</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/[0.08] flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="text-[10px] text-zinc-500 uppercase font-bold block">CRM Server URL</span>
                <span className="font-mono text-cyan-300 truncate block">https://crm.digislashagency.com</span>
              </div>
              <button
                onClick={() => copyText("https://crm.digislashagency.com", "url")}
                className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-white text-[11px] font-semibold shrink-0 flex items-center gap-1"
              >
                {copiedKey === "url" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === "url" ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <form onSubmit={handleCreateToken} className="space-y-3 text-xs">
              <input
                type="text"
                value={tokenLabel}
                onChange={(e) => setTokenLabel(e.target.value)}
                placeholder="Device label (e.g. Sarah MacBook Pro)"
                className="w-full bg-white/[0.03] border border-white/[0.08] text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-cyan-500"
              />
              {isAdminOrMgr && (
                <select
                  value={tokenTargetUserId}
                  onChange={(e) => setTokenTargetUserId(e.target.value)}
                  className="w-full bg-[#12141d] border border-white/[0.08] text-zinc-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-cyan-500"
                >
                  <option value="">Assign to Myself ({data?.currentUser?.name})</option>
                  {(data?.users || []).map((u: any) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              )}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-cyan-500/20 transition"
              >
                + Generate Desktop Pairing Token
              </button>
            </form>

            {newRawToken && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="text-xs font-bold text-amber-300">Copy this token now (shown only once):</div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-[11px] font-mono bg-black/50 text-white px-3 py-2 rounded-lg break-all">
                    {newRawToken}
                  </code>
                  <button
                    onClick={() => copyText(newRawToken, "tok")}
                    className="px-3 py-2 rounded-lg bg-amber-500 text-black font-bold text-xs shrink-0"
                  >
                    {copiedKey === "tok" ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-white/[0.06]">
              <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Active Paired Devices ({tokens.length})</div>
              {tokens.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{t.label}</div>
                    <div className="text-[10px] text-zinc-500 truncate">
                      {t.user?.name} • {t.lastUsedAt ? `Last seen ${new Date(t.lastUsedAt).toLocaleString()}` : "Never connected yet"}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRevokeToken(t.id)}
                    className="text-[11px] font-bold text-red-400 hover:bg-red-500/10 px-2.5 py-1 rounded-lg border border-red-500/20 shrink-0"
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Windows & macOS Installers */}
          <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-5">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">TimeSlash Desktop Agents (Win & Mac)</h3>
              <p className="text-xs text-zinc-400">
                Compact Tauri v2 floating timer (~10 MB) wired directly to <code className="text-cyan-300">/api/agent/heartbeat</code> &amp; <code className="text-cyan-300">/api/agent/screenshot</code>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <Monitor className="w-5 h-5 text-cyan-400" />
                  <span>Windows 10/11</span>
                </div>
                <p className="text-[11px] text-zinc-400">Native `.exe` / `.msi` installer with tray status &amp; offline queue.</p>
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  Build via GitHub Actions
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <Apple className="w-5 h-5 text-zinc-200" />
                  <span>macOS Universal</span>
                </div>
                <p className="text-[11px] text-zinc-400">Apple Silicon &amp; Intel `.dmg` with privacy-first consent toggle.</p>
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  Build via GitHub Actions
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-zinc-300 space-y-2">
              <div className="font-bold text-indigo-300">Ready Today vs. 10-Min Installer Build</div>
              <ul className="space-y-1.5 text-[11px] list-disc pl-4">
                <li><strong>Live Right Now:</strong> Team can track time, capture/upload proof screenshots, view live presence, export CSV reports, and sync billable hours to <code>/commissions</code> directly from this browser tab.</li>
                <li><strong>To download `.exe` &amp; `.dmg` installers:</strong> Push this CRM folder to GitHub → open <strong>Actions</strong> tab → run <strong>Build TimeSlash Desktop (Win &amp; Mac)</strong> (~10 mins, free on GitHub).</li>
                <li><strong>Desktop Pairing:</strong> Open the installed app → Server URL is pre-filled (<code>https://crm.digislashagency.com</code>) → paste your <code>ts_...</code> token from the left panel!</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Screenshot Preview */}
      {lightboxShot && (
        <div
          onClick={() => setLightboxShot(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full glass-panel rounded-3xl overflow-hidden border border-white/10 bg-[#0c0d14]"
          >
            <div className="p-4 border-b border-white/[0.08] flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-white text-sm">{lightboxShot.user?.name} — {lightboxShot.appName}</div>
                <div className="text-zinc-400">
                  {new Date(lightboxShot.capturedAt).toLocaleString()} • Activity: {lightboxShot.activityPct}% • Source: {lightboxShot.source.toUpperCase()}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDeleteScreenshot(lightboxShot.id)}
                  className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
                <button onClick={() => setLightboxShot(null)} className="p-1.5 text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4 bg-black/60 flex items-center justify-center">
              <img src={lightboxShot.imageUrl} alt="Screenshot preview" className="max-h-[75vh] w-auto rounded-xl" />
            </div>
          </div>
        </div>
      )}

      {/* Manual Time Entry Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel rounded-3xl p-6 border border-white/[0.1] bg-[#0d0f1a] space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-base font-bold text-white">Log Manual Time Entry</h3>
              <button onClick={() => setShowManualModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleManualSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="text-zinc-300 font-semibold block mb-1">CRM Task (Optional)</label>
                <select
                  value={manualForm.taskId}
                  onChange={(e) => setManualForm({ ...manualForm, taskId: e.target.value })}
                  className="w-full bg-[#12141d] border border-white/[0.08] text-zinc-200 px-3 py-2.5 rounded-xl"
                >
                  <option value="">-- None --</option>
                  {(data?.tasks || []).map((t: any) => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-semibold block mb-1">Start Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={manualForm.startedAt}
                    onChange={(e) => setManualForm({ ...manualForm, startedAt: e.target.value })}
                    className="w-full bg-[#12141d] border border-white/[0.08] text-zinc-200 px-3 py-2 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-semibold block mb-1">End Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={manualForm.endedAt}
                    onChange={(e) => setManualForm({ ...manualForm, endedAt: e.target.value })}
                    className="w-full bg-[#12141d] border border-white/[0.08] text-zinc-200 px-3 py-2 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="text-zinc-300 font-semibold block mb-1">Work Note</label>
                <input
                  type="text"
                  placeholder="Summary of work completed"
                  value={manualForm.note}
                  onChange={(e) => setManualForm({ ...manualForm, note: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] text-white px-3 py-2.5 rounded-xl"
                />
              </div>
              <label className="flex items-center gap-2 text-zinc-300">
                <input
                  type="checkbox"
                  checked={manualForm.billable}
                  onChange={(e) => setManualForm({ ...manualForm, billable: e.target.checked })}
                  className="accent-emerald-500"
                />
                <span>Billable</span>
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t border-white/[0.08]">
                <button type="button" onClick={() => setShowManualModal(false)} className="px-4 py-2 rounded-xl bg-white/[0.05] text-zinc-300">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold">
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
