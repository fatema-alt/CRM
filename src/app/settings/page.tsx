"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  Shield,
  Users,
  Clock,
  DollarSign,
  Key,
  Check,
  Save,
  Plus,
  Sparkles,
  Copy,
  Building2,
  Mail,
  Lock,
  AlertCircle,
  CheckCircle2,
  Share2,
  Target,
} from "lucide-react";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"general" | "team" | "sla" | "commissions" | "security" | "integrations">("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Settings State
  const [settings, setSettings] = useState<Record<string, string>>({
    agency_name: "DigiSlash Agency",
    admin_email: "digislashagency@gmail.com",
    agency_website: "https://digislashagency.com",
    currency: "USD",
    timezone: "Asia/Dhaka (GMT+6)",
    sla_target_minutes: "5",
    sla_bonus_points: "25",
    won_bonus_points: "100",
    bonus_multiplier: "5",
    tier1_rate: "12",
    tier2_rate: "10",
    tier3_rate: "8",
  });

  const [users, setUsers] = useState<any[]>([]);
  const [apiKey, setApiKey] = useState("live_ds_crm_master_key_99");
  const [copiedKey, setCopiedKey] = useState(false);

  // New Team Member Modal State
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "REP",
    password: "",
  });
  const [addUserLoading, setAddUserLoading] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passChangeSuccess, setPassChangeSuccess] = useState(false);
  const [passChangeError, setPassChangeError] = useState("");
  const [passLoading, setPassLoading] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
        if (data.users) {
          setUsers(data.users);
        }
        if (data.apiKey) {
          setApiKey(data.apiKey);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    setSaveSuccess(false);
    setErrorMsg("");

    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save settings");
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddUserLoading(true);
    try {
      const res = await fetch("/api/settings/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create user");

      setUsers((prev) => [...prev, data.user]);
      setShowAddUserModal(false);
      setNewUser({ name: "", email: "", role: "REP", password: "" });
    } catch (err: any) {
      alert(err.message || "Failed to add user");
    } finally {
      setAddUserLoading(false);
    }
  };

  const handleToggleUserActive = async (userId: string, currentActive: boolean) => {
    try {
      const res = await fetch(`/api/settings/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !currentActive }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, active: !currentActive } : u))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassChangeError("");
    setPassChangeSuccess(false);

    if (newPassword !== confirmPassword) {
      setPassChangeError("New passwords do not match");
      return;
    }

    setPassLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update password");

      setPassChangeSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPassChangeError(err.message || "Failed to update password");
    } finally {
      setPassLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3 text-zinc-400">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-medium tracking-wide">Loading Agency Settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-5 sm:p-8 border border-white/[0.08] shadow-2xl bg-gradient-to-r from-indigo-950/20 via-zinc-950/40 to-transparent">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Agency Control Center</span>
              <span className="text-zinc-600">•</span>
              <span>Super Admin Suite</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              System Settings & Configurations
            </h1>
            <p className="text-xs md:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Manage agency brand identity, team access roles, ClickUp speed-to-lead incentives, commission payout rates, and omnichannel API webhooks.
            </p>
          </div>

          <button
            onClick={handleSaveSettings}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 font-bold text-xs text-white shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : saveSuccess ? (
              <Check className="w-4 h-4 text-white" />
            ) : (
              <Save className="w-4 h-4 text-white" />
            )}
            <span>{saveSuccess ? "Changes Saved!" : saving ? "Saving..." : "Save All Changes"}</span>
          </button>
        </div>

        {saveSuccess && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Settings have been successfully updated and synced across the CRM engine!</span>
          </div>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3 overflow-x-auto text-xs whitespace-nowrap">
        <button
          onClick={() => setActiveTab("general")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition ${
            activeTab === "general"
              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
              : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Agency Profile</span>
        </button>

        <button
          onClick={() => setActiveTab("team")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition ${
            activeTab === "team"
              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
              : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Team & Roles ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("sla")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition ${
            activeTab === "sla"
              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
              : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Speed SLA & Points</span>
        </button>

        <button
          onClick={() => setActiveTab("commissions")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition ${
            activeTab === "commissions"
              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
              : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Commission Tiers</span>
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition ${
            activeTab === "security"
              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
              : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security & Passwords</span>
        </button>

        <button
          onClick={() => setActiveTab("integrations")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition ${
            activeTab === "integrations"
              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
              : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
          }`}
        >
          <Key className="w-4 h-4" />
          <span>API Keys & Tracker</span>
        </button>
      </div>

      {/* Tab 1: General Agency Profile */}
      {activeTab === "general" && (
        <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
            <div>
              <h2 className="text-base font-bold text-white">Agency & Organization Identity</h2>
              <p className="text-xs text-zinc-400">Manage your agency brand, contact email, and regional configurations.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Agency Name</label>
              <input
                type="text"
                value={settings.agency_name || ""}
                onChange={(e) => setSettings({ ...settings, agency_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Super Admin Contact Email</label>
              <input
                type="email"
                value={settings.admin_email || ""}
                onChange={(e) => setSettings({ ...settings, admin_email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Official Website URL</label>
              <input
                type="text"
                value={settings.agency_website || ""}
                onChange={(e) => setSettings({ ...settings, agency_website: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Default Currency</label>
              <select
                value={settings.currency || "USD"}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0d14] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80"
              >
                <option value="USD">USD ($) - US Dollar</option>
                <option value="BDT">BDT (৳) - Bangladeshi Taka</option>
                <option value="EUR">EUR (€) - Euro</option>
                <option value="GBP">GBP (£) - British Pound</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Operating Timezone</label>
              <input
                type="text"
                value={settings.timezone || "Asia/Dhaka (GMT+6)"}
                onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">White-Label Brand Logo URL (PNG/SVG)</label>
              <input
                type="text"
                placeholder="https://youragency.com/logo.png"
                value={settings.agency_logo || ""}
                onChange={(e) => setSettings({ ...settings, agency_logo: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Primary Brand Accent Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={settings.primary_color || "#6366f1"}
                  onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                  className="w-10 h-10 rounded-xl bg-transparent border border-white/[0.08] cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.primary_color || "#6366f1"}
                  onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80 font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Team & Roles */}
      {activeTab === "team" && (
        <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
            <div>
              <h2 className="text-base font-bold text-white">Team Members & Access Control</h2>
              <p className="text-xs text-zinc-400">Add sales reps, assign roles, and manage active cockpit access.</p>
            </div>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Team Member</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] border-b border-white/[0.06] text-zinc-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Win Points</th>
                  <th className="py-3 px-4">Deals Won</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white text-xs">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-white">{u.name}</div>
                          <div className="text-[11px] text-zinc-400 font-mono">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono-num font-bold text-[10px] border ${
                          u.role === "ADMIN"
                            ? "bg-amber-500/10 text-amber-300 border-amber-500/20"
                            : u.role === "MANAGER"
                            ? "bg-purple-500/10 text-purple-300 border-purple-500/20"
                            : "bg-blue-500/10 text-blue-300 border-blue-500/20"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono-num font-bold text-amber-400">
                      {u.points || 0} pts
                    </td>
                    <td className="py-3.5 px-4 font-mono-num text-zinc-300">
                      {u.dealsWonCount || 0}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          u.active
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${u.active ? "bg-emerald-400" : "bg-zinc-400"}`} />
                        {u.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleToggleUserActive(u.id, u.active)}
                        className="text-[11px] text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] transition"
                      >
                        {u.active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Speed-to-Lead SLA & Gamification Points */}
      {activeTab === "sla" && (
        <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
            <div>
              <h2 className="text-base font-bold text-white">Speed-to-Lead SLA & Gamification Engine</h2>
              <p className="text-xs text-zinc-400">Fine-tune ClickUp-style motivation, response timers, and closing points.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Target Speed-to-Lead SLA</span>
                <span className="text-[10px] font-mono-num text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                  21x Conversion Boost
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Maximum response window before SLA breaches.</p>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="number"
                  value={settings.sla_target_minutes || "5"}
                  onChange={(e) => setSettings({ ...settings, sla_target_minutes: e.target.value })}
                  className="w-24 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white text-xs font-mono outline-none"
                />
                <span className="text-xs text-zinc-400">Minutes</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Fast Response Win Points</span>
                <span className="text-[10px] font-mono-num text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                  Rep SLA Incentive
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Points awarded if first contact happens under the SLA target.</p>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="number"
                  value={settings.sla_bonus_points || "25"}
                  onChange={(e) => setSettings({ ...settings, sla_bonus_points: e.target.value })}
                  className="w-24 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white text-xs font-mono outline-none"
                />
                <span className="text-xs text-zinc-400">Points / Ingestion</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Closed WON Deal Points</span>
                <span className="text-[10px] font-mono-num text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                  Closing Trophy
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Points awarded when lead is converted to WON or proposal signed.</p>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="number"
                  value={settings.won_bonus_points || "100"}
                  onChange={(e) => setSettings({ ...settings, won_bonus_points: e.target.value })}
                  className="w-24 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white text-xs font-mono outline-none"
                />
                <span className="text-xs text-zinc-400">Points / Deal</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Bonus Pool Dollar Multiplier</span>
                <span className="text-[10px] font-mono-num text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                  Cash Bonus Pool
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Cash payout earned per accumulated win point in monthly review.</p>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="number"
                  value={settings.bonus_multiplier || "5"}
                  onChange={(e) => setSettings({ ...settings, bonus_multiplier: e.target.value })}
                  className="w-24 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white text-xs font-mono outline-none"
                />
                <span className="text-xs text-zinc-400">$ USD / Point</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Commission Tiers */}
      {activeTab === "commissions" && (
        <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
            <div>
              <h2 className="text-base font-bold text-white">Win-Win Commission Tier Configurations</h2>
              <p className="text-xs text-zinc-400">Configure percentage payouts based on performance tiers.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Tier 1 Elite */}
            <div className="p-5 rounded-2xl bg-amber-500/[0.04] border border-amber-500/20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300 text-sm">Tier 1: Elite</span>
                <span className="text-[10px] font-mono-num text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                  Top Closer
                </span>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400">Commission Rate (%)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={settings.tier1_rate || "12"}
                    onChange={(e) => setSettings({ ...settings, tier1_rate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white text-xs font-mono font-bold"
                  />
                  <span className="text-xs text-zinc-400">%</span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Applies to reps with <strong>≥ 500 points</strong> or <strong>≥ 80% SLA</strong> speed compliance.
              </p>
            </div>

            {/* Tier 2 Pro */}
            <div className="p-5 rounded-2xl bg-indigo-500/[0.04] border border-indigo-500/20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-300 text-sm">Tier 2: Pro</span>
                <span className="text-[10px] font-mono-num text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                  Consistent Rep
                </span>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400">Commission Rate (%)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={settings.tier2_rate || "10"}
                    onChange={(e) => setSettings({ ...settings, tier2_rate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white text-xs font-mono font-bold"
                  />
                  <span className="text-xs text-zinc-400">%</span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Applies to reps with <strong>≥ 300 points</strong> or <strong>≥ 60% SLA</strong> speed compliance.
              </p>
            </div>

            {/* Tier 3 Standard */}
            <div className="p-5 rounded-2xl bg-zinc-500/[0.04] border border-zinc-500/20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-300 text-sm">Tier 3: Standard</span>
                <span className="text-[10px] font-mono-num text-zinc-400 bg-zinc-500/10 px-2 py-0.5 rounded">
                  Base Tier
                </span>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400">Commission Rate (%)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={settings.tier3_rate || "8"}
                    onChange={(e) => setSettings({ ...settings, tier3_rate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white text-xs font-mono font-bold"
                  />
                  <span className="text-xs text-zinc-400">%</span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Base commission rate for all active sales representatives on any closed deal.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Security & Passwords */}
      {activeTab === "security" && (
        <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
            <div>
              <h2 className="text-base font-bold text-white">Super Admin Password & Security Guard</h2>
              <p className="text-xs text-zinc-400">Update your master admin password and maintain encrypted access.</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="max-w-md space-y-4">
            {passChangeError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{passChangeError}</span>
              </div>
            )}

            {passChangeSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Super Admin password updated successfully!</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={passLoading}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs text-white shadow-md transition disabled:opacity-50"
            >
              {passLoading ? "Updating..." : "Update Master Password"}
            </button>
          </form>
        </div>
      )}

      {/* Tab 6: API Keys & Integrations */}
      {activeTab === "integrations" && (
        <div className="glass-panel rounded-3xl p-6 border border-white/[0.08] space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
            <div>
              <h2 className="text-base font-bold text-white">API Keys & Ingestion Credentials</h2>
              <p className="text-xs text-zinc-400">Endpoints and embed scripts for website forms, Meta Ads, and WhatsApp.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Universal Ingestion API Endpoint</span>
                <span className="text-[10px] font-mono-num text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                  POST • CORS Enabled
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/[0.05] font-mono text-xs text-indigo-300">
                <span>https://crm.digislashagency.com/api/v1/leads/ingest</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Master Ingestion API Key</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(apiKey);
                    setCopiedKey(true);
                    setTimeout(() => setCopiedKey(false), 2000);
                  }}
                  className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300"
                >
                  {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey ? "Copied" : "Copy Key"}</span>
                </button>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.05] font-mono text-xs text-amber-300">
                {apiKey}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
              <span className="text-xs font-semibold text-white">Embeddable Website Tracking Script</span>
              <p className="text-[11px] text-zinc-400">Paste inside the &lt;head&gt; tag of digislashagency.com:</p>
              <pre className="p-3 rounded-xl bg-black/40 border border-white/[0.05] font-mono text-[11px] text-emerald-300 overflow-x-auto">
{`<script src="https://crm.digislashagency.com/tracker.js" data-crm-key="${apiKey}" async></script>`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel rounded-3xl p-6 border border-white/[0.1] bg-[#0c0d14] space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" /> Add Team Member
              </h3>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-zinc-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">Full Name</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="e.g. Tanvir Hasan"
                  required
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">Email Address</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="tanvir@digislashagency.com"
                  required
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">Cockpit Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0c0d14] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80"
                >
                  <option value="REP">Sales Rep (Restricted to Assigned Leads)</option>
                  <option value="MANAGER">Sales Manager</option>
                  <option value="ADMIN">Super Admin (Full Agency Access)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">Initial Password</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  required
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-xs outline-none focus:border-indigo-500/80 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addUserLoading}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition disabled:opacity-50"
                >
                  {addUserLoading ? "Creating..." : "Create Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
