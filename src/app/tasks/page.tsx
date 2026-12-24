"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Square,
  Clock,
  AlertCircle,
  Plus,
  RefreshCw,
  User,
  ExternalLink,
  Flame,
  CheckCircle2,
  Trash2,
  Search,
  LayoutList,
  Kanban,
  Trophy,
  Zap,
  ArrowRight,
  X,
  Sparkles,
  Calendar,
  Layers,
  ChevronRight,
  Timer,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { formatDate, formatCurrency } from "@/lib/utils";
import LeadDrawer from "@/components/LeadDrawer";

const PRIORITY_STYLES: Record<string, { label: string; style: string }> = {
  URGENT: { label: "Urgent", style: "text-red-400 bg-red-500/10 border-red-500/20" },
  HIGH: { label: "High", style: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  NORMAL: { label: "Normal", style: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  LOW: { label: "Low", style: "text-zinc-400 bg-zinc-500/10 border-zinc-500/20" },
};

const STATUS_COLUMNS = [
  { id: "TODO", label: "Action Queue", accent: "from-blue-500/20 to-transparent", border: "border-blue-500/30", badge: "bg-blue-500/10 text-blue-400" },
  { id: "IN_PROGRESS", label: "In Progress", accent: "from-amber-500/20 to-transparent", border: "border-amber-500/30", badge: "bg-amber-500/10 text-amber-400" },
  { id: "COMPLETED", label: "Completed & Rewarded 🏆", accent: "from-emerald-500/20 to-transparent", border: "border-emerald-500/30", badge: "bg-emerald-500/10 text-emerald-400" },
];

export default function TasksPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ totalCount: 0, allOrgCount: 0, myPendingCount: 0, completedCount: 0, urgentCount: 0, pointsAwarded: 0 });
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters & Views
  const [viewMode, setViewMode] = useState<"list" | "board">("list");
  const [scopeMine, setScopeMine] = useState(false);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterPriority, setFilterPriority] = useState("ALL");
  const [filterAssignee, setFilterAssignee] = useState("ALL");
  const [search, setSearch] = useState("");

  // Create Task Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "HIGH",
    status: "TODO",
    assignedToId: "",
    leadId: "",
    dueDate: "",
  });

  // Toast notification for gamified points
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Lead Drawer inspection
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const fetchTasks = async () => {
    let url = `/api/tasks?`;
    if (scopeMine) url += `mine=true&`;
    if (filterStatus !== "ALL") url += `status=${encodeURIComponent(filterStatus)}&`;
    if (filterPriority !== "ALL") url += `priority=${encodeURIComponent(filterPriority)}&`;
    if (!scopeMine && filterAssignee !== "ALL") url += `assignee=${encodeURIComponent(filterAssignee)}&`;
    if (search.trim()) url += `search=${encodeURIComponent(search.trim())}&`;

    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data) {
        if (Array.isArray(data)) {
          setTasks(data);
        } else {
          setTasks(data.tasks || []);
          if (data.users) setUsers(data.users);
          if (data.leads) setLeads(data.leads);
          if (data.stats) setStats(data.stats);
          if (data.currentUser) setCurrentUser(data.currentUser);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [scopeMine, filterStatus, filterPriority, filterAssignee, search]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowCreateModal(false);
        setFormData({
          title: "",
          description: "",
          priority: "HIGH",
          status: "TODO",
          assignedToId: "",
          leadId: "",
          dueDate: "",
        });
        fetchTasks();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const updateTaskStatus = async (id: string, newStatus: string) => {
    const task = tasks.find((t) => t.id === id);
    const prevStatus = task?.status;

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );

    try {
      const res = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();

      if (newStatus === "COMPLETED" && prevStatus !== "COMPLETED") {
        const assignee = task?.assignedTo?.name || "Assigned Rep";
        setToastMsg(`🎉 +15 Win-Win Points credited to ${assignee}! Synced directly with Commission Engine.`);
        setTimeout(() => setToastMsg(null), 5000);
      }
      fetchTasks();
    } catch (err) {
      console.error(err);
      fetchTasks();
    }
  };

  const deleteTask = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm("Are you sure you want to delete this task?")) return;

    setTasks((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/tasks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    fetchTasks();
  };

  const openLead = (lead: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!lead) return;
    setSelectedLead(lead);
    setIsDrawerOpen(true);
  };

  const startTaskTimer = async (task: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const res = await fetch("/api/time-tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          leadId: task.leadId || null,
          note: task.title,
          billable: true,
        }),
      });
      if (res.ok) {
        router.push("/time-tracker");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification for Points Awarded */}
      {toastMsg && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 p-4 rounded-2xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-200 text-xs shadow-2xl flex items-center gap-3 backdrop-blur-xl animate-bounce">
          <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="font-semibold">{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="ml-2 text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Header Banner & Gamification Link */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-5 sm:p-7 border border-indigo-500/20 shadow-2xl bg-gradient-to-r from-indigo-950/30 via-zinc-950/40 to-transparent">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>In-House ClickUp Execution Matrix</span>
              <span className="text-zinc-600">•</span>
              <span className="text-emerald-400 font-mono-num">+15 pts / task</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <span>Task Management & Commission Velocity</span>
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Every completed task directly credits <strong className="text-white">+15 Win-Win Points</strong> to team members, advancing their commission tiers (8% → 10% → 12%) and monthly payouts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-xl shadow-indigo-500/25 transition-all hover:scale-105"
            >
              <Plus className="w-4 h-4" />
              <span>Create Task</span>
            </button>

            <Link
              href="/team"
              className="flex items-center justify-center gap-1.5 bg-white/[0.04] hover:bg-white/[0.08] text-amber-300 border border-amber-500/20 text-xs font-semibold px-4 py-3 rounded-2xl transition"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Scoreboard</span>
            </Link>

            <Link
              href="/commissions"
              className="flex items-center justify-center gap-1.5 bg-white/[0.04] hover:bg-white/[0.08] text-emerald-300 border border-emerald-500/20 text-xs font-semibold px-4 py-3 rounded-2xl transition"
            >
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>Payouts</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-white/[0.08]">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
            <span>Total Tasks</span>
            <CheckSquare className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono-num mt-2">
            {stats.totalCount || tasks.length}
          </div>
          <span className="text-[11px] text-zinc-500 mt-1 block">Active across organization</span>
        </div>

        <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-red-500/20">
          <div className="flex items-center justify-between text-red-300 text-xs font-semibold">
            <span>Urgent Attention</span>
            <Flame className="w-4 h-4 text-red-400 animate-pulse" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-red-400 font-mono-num mt-2">
            {stats.urgentCount}
          </div>
          <span className="text-[11px] text-zinc-500 mt-1 block">High priority or SLA risk</span>
        </div>

        <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-emerald-500/20">
          <div className="flex items-center justify-between text-emerald-300 text-xs font-semibold">
            <span>Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono-num mt-2">
            {stats.completedCount}
          </div>
          <span className="text-[11px] text-zinc-500 mt-1 block">Tasks executed successfully</span>
        </div>

        <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-amber-500/20">
          <div className="flex items-center justify-between text-amber-300 text-xs font-semibold">
            <span>Points Earned</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono-num mt-2">
            +{stats.pointsAwarded || stats.completedCount * 15} pts
          </div>
          <span className="text-[11px] text-zinc-500 mt-1 block">Commission bonus credited</span>
        </div>
      </div>

      {/* 3. Filter & Controls Bar */}
      <div className="glass-panel p-3.5 sm:p-4 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
        {/* Left: Scope toggle + Search & Quick Filters */}
        <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-wrap">
          {/* All Tasks vs My Tasks quick toggle */}
          <div className="flex bg-white/[0.03] border border-white/[0.06] p-1 rounded-xl text-xs shrink-0">
            <button
              type="button"
              onClick={() => setScopeMine(false)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                !scopeMine ? "bg-indigo-600 text-white shadow-sm" : "text-zinc-400 hover:text-white"
              }`}
            >
              All ({stats.allOrgCount ?? tasks.length})
            </button>
            <button
              type="button"
              onClick={() => setScopeMine(true)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                scopeMine ? "bg-emerald-600 text-white shadow-sm" : "text-zinc-400 hover:text-white"
              }`}
            >
              My Tasks ({stats.myPendingCount ?? 0})
            </button>
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search tasks, descriptions, or leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-zinc-200 pl-10 pr-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white/[0.03] border border-white/[0.08] text-xs text-zinc-300 px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
          >
            <option value="ALL" className="bg-[#12141d]">All Statuses</option>
            <option value="TODO" className="bg-[#12141d]">Action Queue (To-Do)</option>
            <option value="IN_PROGRESS" className="bg-[#12141d]">In Progress</option>
            <option value="COMPLETED" className="bg-[#12141d]">Completed & Rewarded</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="bg-white/[0.03] border border-white/[0.08] text-xs text-zinc-300 px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
          >
            <option value="ALL" className="bg-[#12141d]">All Priorities</option>
            <option value="URGENT" className="bg-[#12141d]">🚨 Urgent</option>
            <option value="HIGH" className="bg-[#12141d]">⚡ High</option>
            <option value="NORMAL" className="bg-[#12141d]">Normal</option>
            <option value="LOW" className="bg-[#12141d]">Low</option>
          </select>

          {users.length > 0 && (
            <select
              value={filterAssignee}
              onChange={(e) => setFilterAssignee(e.target.value)}
              className="bg-white/[0.03] border border-white/[0.08] text-xs text-zinc-300 px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition hidden sm:inline-block"
            >
              <option value="ALL" className="bg-[#12141d]">All Assignees</option>
              {users.map((u) => (
                <option key={u.id} value={u.id} className="bg-[#12141d]">
                  {u.name} ({u.points} pts)
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Right: View Switcher (List vs Board) */}
        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <div className="flex bg-white/[0.03] border border-white/[0.06] p-1 rounded-xl text-xs">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition ${
                viewMode === "list" ? "bg-indigo-600 text-white shadow-sm" : "text-zinc-400 hover:text-white"
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode("board")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition ${
                viewMode === "board" ? "bg-indigo-600 text-white shadow-sm" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
          </div>

          <button
            onClick={fetchTasks}
            className="p-2.5 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 rounded-xl border border-white/[0.08] transition"
            title="Refresh tasks"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4. Task Display (List View OR ClickUp Board View) */}
      {viewMode === "list" ? (
        /* ClickUp List View */
        <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
          <div className="divide-y divide-white/[0.05]">
            {tasks.map((task) => {
              const isDone = task.status === "COMPLETED";
              const priorityInfo = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.NORMAL;

              return (
                <div
                  key={task.id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 hover:bg-white/[0.02] transition-colors ${
                    isDone ? "opacity-60 bg-emerald-950/5" : ""
                  }`}
                >
                  {/* Left Section: Checkbox + Title + Description + Meta */}
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => updateTaskStatus(task.id, isDone ? "TODO" : "COMPLETED")}
                      className="mt-0.5 text-zinc-500 hover:text-emerald-400 transition shrink-0"
                      title={isDone ? "Mark as To-Do" : "Mark as Completed (+15 pts)"}
                    >
                      {isDone ? (
                        <CheckSquare className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Square className="w-5 h-5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4
                          className={`text-sm font-bold truncate ${
                            isDone ? "line-through text-zinc-500" : "text-white"
                          }`}
                        >
                          {task.title}
                        </h4>

                        {/* Status Pill */}
                        <span
                          className={`text-[9px] font-mono-num font-bold px-2 py-0.2 rounded border uppercase tracking-wider ${
                            task.status === "COMPLETED"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : task.status === "IN_PROGRESS"
                              ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                              : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                          }`}
                        >
                          {task.status.replace("_", " ")}
                        </span>
                      </div>

                      {task.description && (
                        <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                          {task.description}
                        </p>
                      )}

                      {/* Linked Lead & Meta tags */}
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] text-zinc-500 mt-2.5">
                        {task.lead && (
                          <button
                            type="button"
                            onClick={(e) => openLead(task.lead, e)}
                            className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md hover:bg-indigo-500/20 transition"
                          >
                            <span>Lead: {task.lead.name} {task.lead.company ? `(${task.lead.company})` : ""}</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )}

                        {task.dueDate && (
                          <span className="flex items-center gap-1 text-zinc-400 font-mono-num">
                            <Clock className="w-3.5 h-3.5 text-zinc-500" /> Due {formatDate(task.dueDate)}
                          </span>
                        )}

                        {/* Gamification Badge */}
                        <span className="flex items-center gap-1 text-amber-400/90 font-mono-num font-bold bg-amber-500/10 border border-amber-500/20 px-2 py-0.2 rounded-md">
                          <Trophy className="w-3 h-3 text-amber-400" />
                          <span>+15 pts on completion</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Section: Priority, Assignee & Actions */}
                  <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 self-start sm:self-auto pl-8 sm:pl-0">
                    <span
                      className={`text-[10px] font-mono-num font-bold px-2.5 py-1 rounded-md border uppercase tracking-wider ${priorityInfo.style}`}
                    >
                      {priorityInfo.label}
                    </span>

                    <div className="flex items-center gap-2 text-xs text-zinc-200 bg-white/[0.04] border border-white/[0.08] px-3 py-1.5 rounded-xl font-medium">
                      <User className="w-3.5 h-3.5 text-zinc-500" />
                      <span className="truncate max-w-[120px]">{task.assignedTo?.name || "Unassigned"}</span>
                    </div>

                    {!isDone && (
                      <button
                        type="button"
                        onClick={(e) => startTaskTimer(task, e)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/25 text-[11px] font-bold transition shrink-0"
                        title="Start TimeSlash timer on this task"
                      >
                        <Timer className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Track</span>
                      </button>
                    )}

                    {/* Stage quick switch dropdown */}
                    <select
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                      className="bg-white/[0.04] border border-white/[0.08] text-[11px] text-zinc-300 px-2.5 py-1.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
                    >
                      <option value="TODO" className="bg-[#12141d]">To-Do</option>
                      <option value="IN_PROGRESS" className="bg-[#12141d]">In Progress</option>
                      <option value="COMPLETED" className="bg-[#12141d]">Completed</option>
                    </select>

                    {currentUser?.role !== "REP" && (
                      <button
                        type="button"
                        onClick={(e) => deleteTask(task.id, e)}
                        className="p-1.5 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition"
                        title="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {tasks.length === 0 && !loading && (
              <div className="p-16 text-center text-xs text-zinc-500 space-y-3">
                <CheckSquare className="w-8 h-8 text-zinc-600 mx-auto" />
                <p>No tasks currently found matching this filter criteria.</p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-bold underline underline-offset-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create the first task</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ClickUp Board (Kanban) View */
        <div className="flex gap-4 items-start overflow-x-auto pb-6 snap-x snap-mandatory">
          {STATUS_COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id);

            return (
              <div
                key={col.id}
                className={`rounded-2xl glass-panel p-3.5 sm:p-4 flex flex-col min-h-[580px] w-[85vw] sm:w-[320px] lg:w-[340px] shrink-0 snap-start relative overflow-hidden border ${col.border}`}
              >
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${col.accent}`} />

                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-zinc-200 tracking-tight">{col.label}</h3>
                    <span className={`text-[10px] font-mono-num font-bold px-2 py-0.2 rounded-md border ${col.badge}`}>
                      {colTasks.length}
                    </span>
                  </div>
                  {col.id === "TODO" && (
                    <button
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, status: "TODO" }));
                        setShowCreateModal(true);
                      }}
                      className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition"
                      title="Add task to To-Do"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Cards List */}
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {colTasks.map((task) => {
                    const isDone = task.status === "COMPLETED";
                    const priorityInfo = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.NORMAL;

                    return (
                      <div
                        key={task.id}
                        className="p-4 rounded-xl bg-[#141622]/90 border border-white/[0.07] hover:border-indigo-500/40 shadow-sm hover:shadow-xl transition-all duration-200 space-y-3 group"
                      >
                        {/* Top: Priority & Points Tag */}
                        <div className="flex items-center justify-between text-[10px]">
                          <span
                            className={`font-semibold px-2 py-0.5 rounded border uppercase tracking-wider ${priorityInfo.style}`}
                          >
                            {priorityInfo.label}
                          </span>
                          <span className="font-mono-num font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded flex items-center gap-1">
                            <Trophy className="w-3 h-3" />
                            <span>+15 pts</span>
                          </span>
                        </div>

                        {/* Title & Description */}
                        <div>
                          <h4
                            className={`text-sm font-bold ${
                              isDone ? "line-through text-zinc-500" : "text-white"
                            }`}
                          >
                            {task.title}
                          </h4>
                          {task.description && (
                            <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-snug">
                              {task.description}
                            </p>
                          )}
                        </div>

                        {/* Associated Lead */}
                        {task.lead && (
                          <button
                            type="button"
                            onClick={(e) => openLead(task.lead, e)}
                            className="w-full text-left p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] text-[11px] text-indigo-300 hover:bg-white/[0.04] transition flex items-center justify-between"
                          >
                            <span className="truncate">Lead: {task.lead.name}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </button>
                        )}

                        {/* Card Footer: Assignee & Stage advance */}
                        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                            <User className="w-3.5 h-3.5 text-zinc-500" />
                            <span className="truncate max-w-[100px]">{task.assignedTo?.name || "Unassigned"}</span>
                          </div>

                          <div className="flex items-center gap-1">
                            {col.id !== "COMPLETED" && (
                              <button
                                onClick={(e) => startTaskTimer(task, e)}
                                className="px-2 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/20 text-[10px] font-bold transition flex items-center gap-1"
                                title="Start TimeSlash timer"
                              >
                                <Timer className="w-3 h-3" />
                                <span>Track</span>
                              </button>
                            )}

                            {col.id === "TODO" && (
                              <button
                                onClick={() => updateTaskStatus(task.id, "IN_PROGRESS")}
                                className="px-2 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 text-[10px] font-bold transition"
                              >
                                Start &rarr;
                              </button>
                            )}

                            {col.id === "IN_PROGRESS" && (
                              <button
                                onClick={() => updateTaskStatus(task.id, "COMPLETED")}
                                className="px-2 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 text-[10px] font-bold transition flex items-center gap-1"
                              >
                                <CheckSquare className="w-3 h-3" />
                                <span>Done</span>
                              </button>
                            )}

                            {col.id === "COMPLETED" && (
                              <button
                                onClick={() => updateTaskStatus(task.id, "TODO")}
                                className="px-2 py-1 rounded-lg bg-zinc-500/10 hover:bg-zinc-500/20 text-zinc-400 border border-zinc-500/20 text-[10px] font-semibold transition"
                              >
                                Reopen
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {colTasks.length === 0 && (
                    <div className="p-8 text-center text-xs text-zinc-600 border border-dashed border-white/[0.06] rounded-xl">
                      No tasks in {col.label}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl glass-panel p-6 sm:p-8 border border-white/[0.1] shadow-2xl space-y-5 bg-[#0d0f1a] my-8">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <CheckSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Create ClickUp Task</h3>
                  <span className="text-[11px] text-zinc-400">Add an execution item with performance reward</span>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Gamification Hint */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
              <Trophy className="w-4 h-4 shrink-0 text-amber-400" />
              <span>
                Completing this task awards <strong>+15 Win Points</strong> to the assignee, accelerating their commission tier!
              </span>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div>
                <label className="text-xs text-zinc-300 font-semibold block mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Follow up on custom proposal with Marcus via WhatsApp"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-semibold block mb-1">
                  Brief / Description Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Specific requirements, checklist or deliverable brief..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] text-xs text-white px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs text-zinc-300 font-semibold block mb-1">
                    Priority Level
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full bg-[#12141d] border border-white/[0.08] text-xs text-zinc-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="URGENT">🚨 Urgent (Speed SLA)</option>
                    <option value="HIGH">⚡ High Priority</option>
                    <option value="NORMAL">Normal Priority</option>
                    <option value="LOW">Low Priority</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-zinc-300 font-semibold block mb-1">
                    Initial Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-[#12141d] border border-white/[0.08] text-xs text-zinc-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="TODO">To-Do (Action Queue)</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed (+15 pts)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs text-zinc-300 font-semibold block mb-1">
                    Assign To Team Rep
                  </label>
                  <select
                    value={formData.assignedToId}
                    onChange={(e) => setFormData({ ...formData, assignedToId: e.target.value })}
                    className="w-full bg-[#12141d] border border-white/[0.08] text-xs text-zinc-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="">-- Unassigned --</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.points} pts)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-zinc-300 font-semibold block mb-1">
                    Link to Deal / Lead (Optional)
                  </label>
                  <select
                    value={formData.leadId}
                    onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
                    className="w-full bg-[#12141d] border border-white/[0.08] text-xs text-zinc-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="">-- No Lead Linked --</option>
                    {leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} {l.company ? `(${l.company})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-semibold block mb-1">
                  Due Date & Target Time
                </label>
                <input
                  type="datetime-local"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full bg-[#12141d] border border-white/[0.08] text-xs text-zinc-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 transition font-mono"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2.5 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition disabled:opacity-50"
                >
                  {submitting ? "Creating..." : "Save Task (+15 pts eligible)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Lead Drawer Modal */}
      {selectedLead && (
        <LeadDrawer
          lead={selectedLead}
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          onUpdate={() => {
            fetchTasks();
          }}
        />
      )}
    </div>
  );
}
