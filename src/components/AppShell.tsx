"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  PlugZap,
  Plus,
  RefreshCw,
  UploadCloud,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

const NAV_ITEMS = [
  { href: "/guide", label: "Start Here & Guides", icon: BookOpen },
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics Studio", icon: BarChart3 },
  { href: "/upload", label: "Upload & Schedule", icon: UploadCloud },
  { href: "/calendar", label: "Calendar & Queue", icon: CalendarClock },
  { href: "/accounts", label: "Accounts & APIs", icon: PlugZap },
];

export function AppShell({
  children,
  mode,
  lastSynced,
  onRefresh,
  refreshing,
  headerExtra,
}: {
  children: ReactNode;
  mode?: "live" | "partial" | "demo";
  lastSynced?: string;
  onRefresh?: () => void;
  refreshing?: boolean;
  headerExtra?: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authInfo, setAuthInfo] = useState<{ authEnabled: boolean; authenticated: boolean } | null>(
    null
  );
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setAuthInfo(d);
      })
      .catch(() => null);
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Sign in failed");
        return;
      }
      window.location.reload();
    } catch {
      setAuthError("Network error while signing in");
    } finally {
      setSigningIn(false);
    }
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth", { method: "DELETE" });
    } finally {
      window.location.reload();
    }
  };

  if (authInfo?.authEnabled && !authInfo.authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="grid w-full max-w-3xl gap-6 md:grid-cols-2">
          <div className="glass-panel flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3B5C] via-[#F97316] to-[#38BDF8]">
                  <div className="h-3.5 w-3.5 rotate-45 rounded-sm bg-[#080C15]" />
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-white">ReelPulse Studio</div>
                  <div className="text-xs text-slate-400">3D Creator Analytics &amp; Scheduler</div>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                Track YouTube Shorts, Instagram Reels, and Facebook Page Reels in one unified 3D
                cockpit — then upload once and schedule everywhere.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#FF3B5C]" />
                  YouTube Data v3 &amp; Analytics API + native publishAt
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#F97316]" />
                  Instagram Creator Reels publishing &amp; insights
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
                  Facebook Page 3-step resumable Reels uploads
                </li>
              </ul>
            </div>
            <p className="mt-6 text-[11px] text-slate-500">
              After signing in, open <strong className="text-slate-300">Start Here &amp; Guides</strong> for
              step-by-step Upload, Google Cloud, and Meta Graph API tutorials.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="glass-panel-elevated flex flex-col justify-center space-y-4 rounded-3xl p-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3B5C] via-[#F97316] to-[#38BDF8]">
                <Lock className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-white">Sign In to Studio</h1>
                <p className="text-xs text-slate-400">Enter your dashboard password to continue</p>
              </div>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Dashboard password"
              autoFocus
              required
              className="w-full rounded-xl border border-white/10 bg-[#070B13] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#38BDF8]"
            />
            {authError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/12 px-3 py-2 text-xs text-rose-300">
                {authError}
              </div>
            )}
            <button
              type="submit"
              disabled={signingIn}
              className="w-full rounded-xl bg-gradient-to-r from-[#FF3B5C] to-[#F97316] py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {signingIn ? "Unlocking…" : "Unlock Studio"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const modeBadge =
    mode === "live"
      ? {
          text: "Live API Sync",
          cls: "border-[#10B981]/35 bg-[#10B981]/12 text-[#34D399]",
          dot: "bg-[#10B981]",
        }
      : mode === "partial"
      ? {
          text: "Partial Live · Demo Fallback",
          cls: "border-[#F97316]/35 bg-[#F97316]/12 text-[#FB923C]",
          dot: "bg-[#F97316]",
        }
      : {
          text: "Demo Preview · Connect APIs",
          cls: "border-[#38BDF8]/30 bg-[#38BDF8]/10 text-[#7DD3FC]",
          dot: "bg-[#38BDF8]",
        };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link href="/" className="mb-7 flex items-center gap-3 px-2">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3B5C] via-[#F97316] to-[#38BDF8] shadow-[0_0_24px_rgba(255,59,92,0.4)]">
            <div className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-[#080C15]">
              <div className="h-3.5 w-3.5 rounded-sm bg-gradient-to-tr from-[#FF3B5C] to-[#38BDF8] rotate-45" />
            </div>
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">
              ReelPulse
            </div>
            <div className="text-[11px] text-slate-400">3D Creator Studio</div>
          </div>
        </Link>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] border border-white/10"
                    : "text-slate-400 hover:bg-white/[0.045] hover:text-slate-100 border border-transparent"
                }`}
              >
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    active ? "text-[#FF5C78]" : "text-slate-500 group-hover:text-slate-200"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-7 rounded-2xl border border-white/8 bg-white/[0.03] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
            <span>Connected channels</span>
            <Link href="/accounts" className="text-[#38BDF8] hover:underline">
              Manage
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-300">
                <span className="h-2 w-2 rounded-full bg-[#FF3B5C]" /> YouTube Shorts
              </span>
              <span className="text-slate-500">Channel</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-300">
                <span className="h-2 w-2 rounded-full bg-[#F97316]" /> Instagram Reels
              </span>
              <span className="text-slate-500">Creator</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-300">
                <span className="h-2 w-2 rounded-full bg-[#38BDF8]" /> Facebook Reels
              </span>
              <span className="text-slate-500">Page</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <Link
          href="/upload"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3B5C] to-[#F97316] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_28px_-8px_rgba(255,59,92,0.65)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          New Reel
        </Link>
        {authInfo?.authEnabled ? (
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/8 bg-white/[0.03] py-1.5 text-[11px] text-slate-400 transition hover:bg-white/[0.07] hover:text-white"
          >
            <LogOut className="h-3 w-3" />
            <span>Lock Studio</span>
          </button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="h-3 w-3" />
            <span>Single-Creator Private Deck</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/[0.07] bg-[#070B13]/85 backdrop-blur-2xl lg:block">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-white/10 bg-[#070B13]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-[#06090F]/80 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-200 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            {mode && (
              <Link
                href="/accounts"
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition hover:brightness-110 ${modeBadge.cls}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${modeBadge.dot} animate-pulse`} />
                {modeBadge.text}
              </Link>
            )}
            {lastSynced && (
              <span className="hidden text-xs text-slate-500 sm:inline">
                Synced {new Date(lastSynced).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {headerExtra}
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                Sync
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1520px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
