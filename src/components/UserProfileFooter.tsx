"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, LogOut, User as UserIcon, LogIn } from "lucide-react";

export function UserProfileFooter() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05] animate-pulse h-12" />
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="p-2.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-between text-xs text-indigo-300 transition group"
      >
        <div className="flex items-center gap-2">
          <LogIn className="w-4 h-4 text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
          <span className="font-semibold">Sign In to Cockpit</span>
        </div>
        <span className="text-[10px] font-mono-num bg-indigo-500/20 px-1.5 py-0.5 rounded">
          Auth
        </span>
      </Link>
    );
  }

  return (
    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-between group">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 border border-white/20 flex items-center justify-center font-bold text-xs text-white shadow-sm shrink-0">
          {user.name?.charAt(0) || "D"}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-zinc-200 truncate">
              {user.name}
            </span>
            <span
              className={`text-[9px] font-mono-num font-bold px-1.5 py-0.2 rounded border ${
                user.role === "ADMIN"
                  ? "bg-amber-500/10 text-amber-300 border-amber-500/20"
                  : "bg-blue-500/10 text-blue-300 border-blue-500/20"
              }`}
            >
              {user.role === "ADMIN" ? "ADMIN" : "REP"}
            </span>
          </div>
          <div className="text-[10px] text-zinc-400 truncate font-mono">
            {user.organization?.name || user.email}
          </div>
        </div>
      </div>

      <button
        onClick={handleLogout}
        title="Sign Out"
        className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition shrink-0"
      >
        <LogOut className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
