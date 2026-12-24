"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Sparkles,
  Lock,
  Mail,
  Building2,
  User,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Zap,
} from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPlan = searchParams.get("plan") === "pro" ? "PRO" : "STARTER";

  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState<"STARTER" | "PRO">(initialPlan);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, companyName, email, password, plan }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create organization");
      }

      // Registration success -> Cockpit
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to register. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-[#08090d]">
      {/* Ambient background glow circles */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-tr from-indigo-600/15 via-purple-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-[450px] h-[450px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg relative z-10 space-y-6">
        {/* Brand header */}
        <div className="text-center space-y-2">
          <Link href="/landing" className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-xl shadow-indigo-500/25 mb-2 hover:scale-105 transition-transform duration-300">
            <Sparkles className="w-7 h-7 text-white" />
          </Link>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            Start Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">14-Day Free Trial</span>
          </h1>
          <p className="text-xs md:text-sm text-zinc-400 max-w-md mx-auto">
            Supercharge your agency with speed-to-lead gamification, 2-way omnichannel inbox, and win-win commission tracking.
          </p>
        </div>

        {/* Register Card */}
        <div className="glass-panel rounded-3xl p-8 border border-white/[0.08] shadow-2xl relative bg-[#0c0d14]/90 backdrop-blur-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            {/* Plan selection selector */}
            <div className="grid grid-cols-2 gap-3 pb-2">
              <button
                type="button"
                onClick={() => setPlan("STARTER")}
                className={`p-3 rounded-2xl border text-left transition relative ${
                  plan === "STARTER"
                    ? "bg-indigo-500/15 border-indigo-500 text-white"
                    : "bg-white/[0.02] border-white/[0.06] text-zinc-400 hover:border-white/[0.12]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Starter Plan</span>
                  <span className="text-[10px] font-mono-num font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">$29/mo</span>
                </div>
                <p className="text-[10px] text-zinc-400 mt-1">Up to 3 Reps & SLA Matrix</p>
              </button>

              <button
                type="button"
                onClick={() => setPlan("PRO")}
                className={`p-3 rounded-2xl border text-left transition relative ${
                  plan === "PRO"
                    ? "bg-purple-500/15 border-purple-500 text-white"
                    : "bg-white/[0.02] border-white/[0.06] text-zinc-400 hover:border-white/[0.12]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Growth Pro</span>
                  <span className="text-[10px] font-mono-num font-bold text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded">$79/mo</span>
                </div>
                <p className="text-[10px] text-zinc-400 mt-1">Unlimited Reps & 2-Way Inbox</p>
              </button>
            </div>

            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">
                Your Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/50 text-white placeholder-zinc-500 text-xs transition outline-none"
                />
              </div>
            </div>

            {/* Company / Agency Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">
                Agency / Company Name
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Apex Marketing Agency"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/50 text-white placeholder-zinc-500 text-xs transition outline-none"
                />
              </div>
            </div>

            {/* Work Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@yourcompany.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/50 text-white placeholder-zinc-500 text-xs transition outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">
                Create Secure Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/50 text-white placeholder-zinc-500 text-xs transition outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-2.5 text-zinc-500 hover:text-zinc-300 transition"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:to-purple-500 transition-all duration-200 shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 group disabled:opacity-50 mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Provisioning Your CRM Workspace...</span>
                </>
              ) : (
                <>
                  <span>Create Workspace & Start 14-Day Free Trial</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Trust Guarantees */}
          <div className="mt-5 pt-4 border-t border-white/[0.06] grid grid-cols-2 gap-2 text-[11px] text-zinc-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Full Pro features unlocked</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Instant lead tracker key</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Cancel or export anytime</span>
            </div>
          </div>
        </div>

        {/* Link to Login */}
        <div className="text-center text-xs text-zinc-400">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-2">
            Sign in to Cockpit
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#08090d]">
          <div className="flex flex-col items-center gap-3 text-zinc-400">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-medium tracking-wide">Loading Registration...</span>
          </div>
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}

