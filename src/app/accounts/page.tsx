"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  PlugZap,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlatformBadge } from "@/components/PlatformBadge";
import type { StatusResponse } from "@/lib/types";

export default function AccountsPage() {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [metaTest, setMetaTest] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/status", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load connection status (${r.status})`);
        return r.json();
      })
      .then((d) => {
        if (d) setStatus(d);
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to load status"));
  }, []);

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  const runMetaTest = async () => {
    setTesting(true);
    setMetaTest(null);
    try {
      const res = await fetch("/api/oauth/meta/test", { method: "POST" });
      const data = await res.json();
      setMetaTest(JSON.stringify(data, null, 2));
    } catch (err) {
      setMetaTest(
        JSON.stringify(
          { error: err instanceof Error ? err.message : "Network error testing Meta connection" },
          null,
          2
        )
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Accounts &amp; API Connections
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Connect your YouTube channel, Instagram Creator account, and Facebook Page using official free APIs. Add keys inside Vercel → Settings → Environment Variables.
        </p>
      </div>

      {loadError && !status ? (
        <div className="glass-panel rounded-3xl p-8 text-center text-sm text-rose-300">
          {loadError}
        </div>
      ) : !status ? (
        <div className="glass-panel h-64 animate-pulse rounded-3xl" />
      ) : (
        <div className="space-y-6">
          {/* 3 Platform Cards */}
          <div className="grid gap-5 lg:grid-cols-3">
            {/* YouTube */}
            <div className="glass-panel relative flex flex-col overflow-hidden rounded-3xl p-5">
              <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#FF3B5C]/70 to-transparent" />
              <div className="mb-3 flex items-center justify-between">
                <PlatformBadge platform="youtube" />
                <span
                  className={`text-[11px] font-semibold ${
                    status.youtubeConfigured ? "text-emerald-400" : "text-slate-400"
                  }`}
                >
                  {status.youtubeConfigured ? "Configured" : "Pending Keys"}
                </span>
              </div>
              <div className="text-xs text-slate-300 space-y-2 flex-1">
                <p>
                  Pre-linked Channel ID:{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-white">
                    {status.channelId}
                  </code>
                </p>
                <p className="text-slate-400">
                  In Google Cloud Console, enable <strong>YouTube Data API v3</strong> &amp;{" "}
                  <strong>YouTube Analytics API</strong>, then create an OAuth 2.0 Web Client with this redirect URI:
                </p>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070B13] px-2.5 py-2 text-[11px] text-sky-300">
                  <span className="truncate flex-1">{status.redirectUris.youtube}</span>
                  <button
                    type="button"
                    onClick={() => copy(status.redirectUris.youtube, "yt")}
                    className="text-slate-400 hover:text-white"
                    title="Copy URI"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
                {copiedKey === "yt" && (
                  <span className="text-[10px] text-emerald-400">Copied!</span>
                )}
              </div>
              <div className="mt-4 flex gap-2">
                <a
                  href="/api/oauth/youtube/start"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FF3B5C] px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110"
                >
                  <PlugZap className="h-3.5 w-3.5" />
                  Get Refresh Token
                </a>
                <a
                  href={`https://studio.youtube.com/channel/${status.channelId}/analytics/hub_overview`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-xs text-slate-300 hover:text-white"
                  title="Open YouTube Studio"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Instagram */}
            <div className="glass-panel relative flex flex-col overflow-hidden rounded-3xl p-5">
              <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#F97316]/70 to-transparent" />
              <div className="mb-3 flex items-center justify-between">
                <PlatformBadge platform="instagram" />
                <span
                  className={`text-[11px] font-semibold ${
                    status.instagramConfigured ? "text-emerald-400" : "text-slate-400"
                  }`}
                >
                  {status.instagramConfigured ? "Configured" : "Pending Keys"}
                </span>
              </div>
              <div className="text-xs text-slate-400 space-y-2 flex-1">
                <p>
                  Because you have an <strong className="text-white">Instagram Creator account</strong> linked to a Facebook Page, you can use the official Meta Graph API directly.
                </p>
                <p>
                  Add <code className="text-white">META_ACCESS_TOKEN</code> and{" "}
                  <code className="text-white">IG_USER_ID</code> with scopes{" "}
                  <code className="text-sky-300">instagram_basic</code>,{" "}
                  <code className="text-sky-300">instagram_content_publish</code>,{" "}
                  <code className="text-sky-300">instagram_manage_insights</code>.
                </p>
              </div>
              <button
                type="button"
                disabled={testing || (!status.instagramConfigured && !status.facebookConfigured)}
                onClick={runMetaTest}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#F97316]/40 bg-[#F97316]/15 px-3 py-2 text-xs font-semibold text-[#FDBA74] transition hover:bg-[#F97316]/25 disabled:opacity-40"
              >
                {testing ? "Testing…" : "Test Meta Connection"}
              </button>
            </div>

            {/* Facebook */}
            <div className="glass-panel relative flex flex-col overflow-hidden rounded-3xl p-5">
              <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#38BDF8]/70 to-transparent" />
              <div className="mb-3 flex items-center justify-between">
                <PlatformBadge platform="facebook" />
                <span
                  className={`text-[11px] font-semibold ${
                    status.facebookConfigured ? "text-emerald-400" : "text-slate-400"
                  }`}
                >
                  {status.facebookConfigured ? "Configured" : "Pending Keys"}
                </span>
              </div>
              <div className="text-xs text-slate-400 space-y-2 flex-1">
                <p>
                  Your <strong className="text-white">Facebook Page</strong> supports 3-step resumable Reels uploads via{" "}
                  <code className="text-sky-300">/{`{page_id}`}/video_reels</code> (up to 30 Reels/24h).
                </p>
                <p>
                  Add <code className="text-white">FB_PAGE_ID</code> and{" "}
                  <code className="text-white">FB_PAGE_ACCESS_TOKEN</code> (with{" "}
                  <code className="text-sky-300">pages_manage_posts</code> &amp;{" "}
                  <code className="text-sky-300">pages_read_engagement</code>).
                </p>
              </div>
              <a
                href="https://developers.facebook.com/tools/explorer/"
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/12 px-3 py-2 text-xs font-semibold text-[#7DD3FC] transition hover:bg-[#38BDF8]/20"
              >
                Meta Graph Explorer <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {metaTest && (
            <pre className="glass-panel overflow-x-auto rounded-2xl p-4 text-xs text-sky-300">
              {metaTest}
            </pre>
          )}

          {/* Storage, Scheduler & Security Info */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                Environment Checklist (Secrets Never Exposed)
              </h2>
            </div>

            <div className="grid gap-2.5 md:grid-cols-2">
              {status.envDiagnostics.map((env) => (
                <div
                  key={env.key}
                  className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 text-xs"
                >
                  {env.present ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        env.required ? "text-amber-400" : "text-slate-600"
                      }`}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <code className="font-semibold text-white">{env.key}</code>
                      <span className="text-[10px] text-slate-500 uppercase">
                        {env.required ? "required" : "optional"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">{env.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-[#070B13]/80 p-4 text-xs text-slate-400">
              <strong className="text-white">Scheduler Mode:</strong> {status.scheduleInfo.cadence} ({status.scheduleInfo.timezone}).{" "}
              {status.scheduleInfo.planNote}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
