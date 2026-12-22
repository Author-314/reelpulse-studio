"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  Home,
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
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/upload", label: "Upload & Schedule", icon: UploadCloud },
  { href: "/calendar", label: "Calendar & Queue", icon: CalendarClock },
  { href: "/accounts", label: "Accounts & APIs", icon: PlugZap },
  { href: "/guide", label: "Setup & Guides", icon: BookOpen },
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
      <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] p-4">
        <div className="grid w-full max-w-3xl gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#151515] p-6">
            <div>
              <Link href="/" className="mb-5 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[#181818]">
                  <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#f0f0f0]" />
                </span>
                <span className="font-display text-base font-bold text-[#f0f0f0]">ReelPulse</span>
              </Link>
              <p className="text-sm leading-relaxed text-[#a3a3a3]">
                Unified analytics and multi-platform scheduling for YouTube Shorts, Instagram
                Reels, and Facebook Pages.
              </p>
              <ul className="mt-5 space-y-2 text-xs text-[#a3a3a3]">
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
            <p className="mt-6 text-[11px] text-[#6f6f6f]">
              After signing in, open <strong className="text-[#a3a3a3]">Setup &amp; Guides</strong>{" "}
              for Upload, Google Cloud, and Meta Graph API walkthroughs.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="flex flex-col justify-center space-y-4 rounded-2xl border border-white/[0.12] bg-[#181818] p-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0f0f0f]">
                <Lock className="h-4 w-4 text-[#38bdf8]" />
              </div>
              <div>
                <h1 className="font-display text-base font-bold text-[#f0f0f0]">Sign in</h1>
                <p className="text-xs text-[#a3a3a3]">Enter your dashboard password to continue</p>
              </div>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Dashboard password"
              autoFocus
              required
              className="w-full rounded-xl border border-white/10 bg-[#0f0f0f] px-3.5 py-2.5 text-sm text-[#f0f0f0] placeholder-[#6f6f6f] outline-none focus:border-[#38bdf8]"
            />
            {authError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/12 px-3 py-2 text-xs text-rose-300">
                {authError}
              </div>
            )}
            <button
              type="submit"
              disabled={signingIn}
              className="w-full rounded-full bg-[#f0f0f0] py-2.5 text-sm font-semibold text-[#0f0f0f] transition hover:bg-white disabled:opacity-60"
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
          cls: "border-[#10B981]/30 bg-[#10B981]/10 text-[#34D399]",
          dot: "bg-[#10B981]",
        }
      : mode === "partial"
      ? {
          text: "Partial Live · Demo Fallback",
          cls: "border-[#F97316]/30 bg-[#F97316]/10 text-[#FB923C]",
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
        <div className="mb-7 flex items-center justify-between px-2">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[#181818]">
              <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#f0f0f0]" />
            </span>
            <span className="font-display text-[15px] font-bold tracking-tight text-[#f0f0f0]">
              ReelPulse
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-lg p-1.5 text-[#6f6f6f] transition hover:bg-white/[0.06] hover:text-[#f0f0f0]"
            title="Home"
            aria-label="Home"
          >
            <Home className="h-3.5 w-3.5" />
          </Link>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "border border-white/10 bg-[#1a1a1a] text-[#f0f0f0]"
                    : "border border-transparent text-[#a3a3a3] hover:bg-white/[0.04] hover:text-[#f0f0f0]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    active ? "text-[#38bdf8]" : "text-[#6f6f6f] group-hover:text-[#f0f0f0]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-7 rounded-2xl border border-white/[0.08] bg-[#151515] p-3.5">
          <div className="mb-2.5 flex items-center justify-between text-xs text-[#a3a3a3]">
            <span>Channels</span>
            <Link href="/accounts" className="text-[#38bdf8] hover:underline">
              Manage
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#d4d4d4]">
                <span className="h-2 w-2 rounded-full bg-[#FF3B5C]" /> YouTube Shorts
              </span>
              <span className="font-mono text-[11px] text-[#6f6f6f]">YT</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#d4d4d4]">
                <span className="h-2 w-2 rounded-full bg-[#F97316]" /> Instagram Reels
              </span>
              <span className="font-mono text-[11px] text-[#6f6f6f]">IG</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#d4d4d4]">
                <span className="h-2 w-2 rounded-full bg-[#38BDF8]" /> Facebook Reels
              </span>
              <span className="font-mono text-[11px] text-[#6f6f6f]">FB</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <Link
          href="/upload"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#f0f0f0] px-4 py-2.5 text-sm font-semibold text-[#0f0f0f] transition hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          New Reel
        </Link>
        {authInfo?.authEnabled ? (
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#151515] py-1.5 text-[11px] text-[#a3a3a3] transition hover:bg-[#1a1a1a] hover:text-[#f0f0f0]"
          >
            <LogOut className="h-3 w-3" />
            <span>Lock Studio</span>
          </button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6f6f6f]">
            <Lock className="h-3 w-3" />
            <span>Self-Hosted Studio</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0f0f0f]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/[0.08] bg-[#121212] lg:block">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-white/10 bg-[#121212]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-[#a3a3a3] hover:bg-white/10 hover:text-white"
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
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0f0f0f]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-white/10 bg-[#181818] p-2 text-[#f0f0f0] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            {mode && (
              <Link
                href="/accounts"
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition hover:brightness-110 ${modeBadge.cls}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${modeBadge.dot}`} />
                {modeBadge.text}
              </Link>
            )}
            {lastSynced && (
              <span className="hidden font-mono text-[11px] text-[#6f6f6f] sm:inline">
                Synced{" "}
                {new Date(lastSynced).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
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
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#181818] px-3.5 py-1.5 text-xs font-medium text-[#f0f0f0] transition hover:bg-[#222222] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                Sync
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
