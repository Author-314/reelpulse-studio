"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  Copy,
  ExternalLink,
  KeyRound,
  Lock,
  Share2,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlatformBadge } from "@/components/PlatformBadge";
import type { StatusResponse } from "@/lib/types";

type GuideTab = "welcome" | "upload" | "youtube" | "meta";

export default function GuidePage() {
  const [tab, setTab] = useState<GuideTab>("welcome");
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setStatus(d);
      })
      .catch(() => null);
  }, []);

  const copyText = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  const ytRedirect =
    status?.redirectUris.youtube || "https://your-domain.vercel.app/api/oauth/youtube/callback";

  return (
    <AppShell>
      {/* Hero Banner */}
      <div className="glass-panel-elevated relative mb-6 overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#FF3B5C]/70 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1 text-[11px] font-medium text-[#7DD3FC]">
              <BookOpen className="h-3.5 w-3.5" />
              Welcome to ReelPulse Studio
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Start Here — Account Setup, Upload &amp; API Guides
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              One 3D cockpit to track YouTube Shorts, Instagram Reels, and Facebook Page Reels — and
              upload once to publish everywhere on schedule.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3B5C] to-[#F97316] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_24px_-8px_rgba(255,59,92,0.6)] transition hover:brightness-110"
            >
              <UploadCloud className="h-4 w-4" />
              Upload First Reel
            </Link>
            <Link
              href="/accounts"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/12"
            >
              <KeyRound className="h-4 w-4 text-[#38BDF8]" />
              Check API Status
            </Link>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
        {(
          [
            { id: "welcome", label: "1. Intro & Sign-In", icon: Sparkles },
            { id: "upload", label: "2. How to Upload", icon: UploadCloud },
            { id: "youtube", label: "3. Google Cloud (YouTube API)", icon: Cloud },
            { id: "meta", label: "4. Meta Graph API (IG & FB)", icon: Share2 },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === id
                ? "border border-white/15 bg-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                : "border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: WELCOME & SIGN-IN */}
      {tab === "welcome" && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="glass-panel rounded-2xl p-5">
              <div className="mb-2 flex items-center justify-between">
                <PlatformBadge platform="youtube" />
                <StatusDot ok={Boolean(status?.youtubeConfigured)} />
              </div>
              <p className="text-xs text-slate-300">
                Pulls channel views, watch hours, traffic sources, and schedules Shorts natively
                with <code className="text-sky-300">publishAt</code>.
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <div className="mb-2 flex items-center justify-between">
                <PlatformBadge platform="instagram" />
                <StatusDot ok={Boolean(status?.instagramConfigured)} />
              </div>
              <p className="text-xs text-slate-300">
                Tracks Creator/Business Reels reach &amp; engagement and publishes via Meta Graph
                API Reels containers.
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <div className="mb-2 flex items-center justify-between">
                <PlatformBadge platform="facebook" />
                <StatusDot ok={Boolean(status?.facebookConfigured)} />
              </div>
              <p className="text-xs text-slate-300">
                Uploads Page Reels through the 3-step resumable API and surfaces cross-platform
                comparisons in 3D.
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                How Studio Login &amp; Private Mode Work
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2 text-xs text-slate-300">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 space-y-2">
                <div className="font-semibold text-white">Protecting your deployment</div>
                <p className="text-slate-400">
                  Set <code className="text-sky-300">DASHBOARD_PASSWORD</code> in Vercel → Project
                  Settings → Environment Variables. When enabled, ReelPulse Studio locks behind an
                  HTTP-only signed cookie login screen so only you can view analytics, trigger OAuth,
                  or publish Reels.
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 space-y-2">
                <div className="font-semibold text-white">Demo Preview vs Live API Sync</div>
                <p className="text-slate-400">
                  Before you add API keys, every chart works in <strong>Demo Preview</strong> mode.
                  As soon as you connect YouTube or Meta, the top badge switches to{" "}
                  <strong className="text-emerald-400">Live API Sync</strong> automatically.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTab("upload")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                Next: How to Upload <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 transition hover:text-white"
              >
                Open Overview Dashboard
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HOW TO UPLOAD */}
      {tab === "upload" && (
        <div className="glass-panel rounded-3xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Upload &amp; Multi-Platform Scheduling Walkthrough
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Videos stream straight from your browser to Vercel Blob (up to 300 MB), bypassing the
              4.5 MB serverless limit.
            </p>
          </div>

          <ol className="space-y-3 text-xs text-slate-300">
            {[
              {
                step: "1",
                title: "Drop a 9:16 vertical MP4 or MOV",
                body: "Open Upload & Schedule and drag-and-drop (or click) your H.264 / AAC video. ReelPulse inspects resolution and duration automatically and warns if aspect ratio isn't 9:16 or exceeds 90s for Facebook Reels.",
              },
              {
                step: "2",
                title: "Check the 3D Phone Safe-Zone Preview",
                body: "Switch between YouTube, Instagram, and Facebook tabs on the right-hand 3D phone frame to verify your hook text and captions won't collide with platform icons.",
              },
              {
                step: "3",
                title: "Pick target platforms, title, caption & hashtags",
                body: "Select any combination of YouTube Shorts, Instagram Reels, and Facebook Reels. Leave Auto-add #shorts enabled so YouTube classifies vertical videos under 3 minutes as Shorts.",
              },
              {
                step: "4",
                title: "Schedule in your timezone or Publish Now",
                body: "Use the Audience Heatmap best-slot hint, pick a date/time and timezone (IST, UTC, EST, GMT), then click Upload & Schedule — or Publish Now to trigger immediate publishing.",
              },
              {
                step: "5",
                title: "Track & retry from Calendar & Queue",
                body: "Vercel Schedules checks due posts every 15 minutes. YouTube schedules natively via publishAt; Instagram and Facebook publish when due. If one platform fails, the post shows Partial so you can click Retry Failed without re-uploading to succeeded platforms.",
              },
            ].map((item) => (
              <li
                key={item.step}
                className="flex gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FF3B5C]/20 font-display text-xs font-bold text-[#FF889C]">
                  {item.step}
                </span>
                <div>
                  <div className="font-semibold text-white">{item.title}</div>
                  <p className="mt-1 text-slate-400">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3B5C] to-[#F97316] px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110"
            >
              Go to Upload &amp; Schedule <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setTab("youtube")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
            >
              Next: Google Cloud YouTube API <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: GOOGLE CLOUD YOUTUBE API */}
      {tab === "youtube" && (
        <div className="glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Google Cloud API Setup for YouTube Shorts &amp; Analytics
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Uses official free Google OAuth 2.0 + YouTube Data API v3 + YouTube Analytics API.
              </p>
            </div>
            <a
              href="https://console.cloud.google.com/apis/dashboard"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-white/10"
            >
              Open Google Cloud Console <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <ol className="space-y-3 text-xs text-slate-300">
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="font-semibold text-white">1. Create a Google Cloud Project &amp; Enable 2 APIs</div>
              <p className="mt-1 text-slate-400">
                In Google Cloud Console → <strong>APIs &amp; Services → Library</strong>, enable both{" "}
                <strong className="text-white">YouTube Data API v3</strong> and{" "}
                <strong className="text-white">YouTube Analytics API</strong>.
              </p>
            </li>
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="font-semibold text-white">2. Configure OAuth Consent Screen</div>
              <p className="mt-1 text-slate-400">
                Go to <strong>Google Auth Platform → Audience</strong>, choose{" "}
                <strong>External</strong> (Testing mode is fine for a single creator), and add your
                Google account email under <strong>Test users</strong>.
              </p>
            </li>
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 space-y-2">
              <div className="font-semibold text-white">3. Create OAuth 2.0 Web Client &amp; Add Redirect URI</div>
              <p className="text-slate-400">
                Under <strong>Clients → Create Client → Web application</strong>, paste this exact
                Authorized Redirect URI:
              </p>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070B13] px-3 py-2 text-[11px] text-sky-300">
                <code className="flex-1 truncate">{ytRedirect}</code>
                <button
                  type="button"
                  onClick={() => copyText(ytRedirect, "yt-redirect")}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10px] text-white hover:bg-white/15"
                >
                  <Copy className="h-3 w-3" />
                  {copied === "yt-redirect" ? "Copied" : "Copy"}
                </button>
              </div>
            </li>
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 space-y-2">
              <div className="font-semibold text-white">4. Add Client ID, Secret &amp; Channel ID to Vercel</div>
              <p className="text-slate-400">
                Add <code className="text-white">YOUTUBE_CLIENT_ID</code>,{" "}
                <code className="text-white">YOUTUBE_CLIENT_SECRET</code>, and{" "}
                <code className="text-white">YOUTUBE_CHANNEL_ID</code> (from YouTube Studio →
                Customization → Channel URL) in Vercel Environment Variables and redeploy.
              </p>
            </li>
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 space-y-2">
              <div className="font-semibold text-white">5. Generate Your Refresh Token</div>
              <p className="text-slate-400">
                Click <strong>Get Refresh Token</strong> below (or on Accounts &amp; APIs), approve
                your YouTube channel, then copy the returned{" "}
                <code className="text-white">YOUTUBE_REFRESH_TOKEN</code> into Vercel and redeploy.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href="/api/oauth/youtube/start"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF3B5C] px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-110"
                >
                  Start YouTube OAuth <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setTab("meta")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  Next: Meta Graph API (IG &amp; FB) <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          </ol>
        </div>
      )}

      {/* TAB 4: META GRAPH API (IG & FB) */}
      {tab === "meta" && (
        <div className="glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Meta Graph API Setup for Instagram Reels &amp; Facebook Page
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Requires a free Instagram Creator or Business account linked to a Facebook Page.
              </p>
            </div>
            <a
              href="https://developers.facebook.com/tools/explorer/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-white/10"
            >
              Open Meta Graph Explorer <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <ol className="space-y-3 text-xs text-slate-300">
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="font-semibold text-white">1. Link Instagram Professional Account to Your Facebook Page</div>
              <p className="mt-1 text-slate-400">
                In the Instagram app: <strong>Settings → Account type and tools → Switch to
                professional account (Creator or Business)</strong>, then link it to your Facebook
                Page under <strong>Linked Accounts / Accounts Center</strong>.
              </p>
            </li>
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="font-semibold text-white">2. Create a Meta Developer App</div>
              <p className="mt-1 text-slate-400">
                Visit <strong className="text-white">developers.facebook.com → My Apps → Create
                App</strong>, choose <strong>Business</strong> type, and add the{" "}
                <strong>Instagram</strong> and <strong>Facebook Login for Business</strong> products.
              </p>
            </li>
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 space-y-2">
              <div className="font-semibold text-white">3. Generate a Token with Required Permissions</div>
              <p className="text-slate-400">
                Open <strong>Graph API Explorer</strong>, select your app, and request these scopes:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "instagram_basic",
                  "instagram_content_publish",
                  "instagram_manage_insights",
                  "pages_show_list",
                  "pages_manage_posts",
                  "pages_read_engagement",
                ].map((scope) => (
                  <code
                    key={scope}
                    className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-300"
                  >
                    {scope}
                  </code>
                ))}
              </div>
              <p className="text-slate-400">
                Exchange the short-lived token for a <strong>60-day Long-Lived User Token</strong>{" "}
                (and a permanent Page Access Token via{" "}
                <code className="text-white">GET /me/accounts</code>) in the{" "}
                <strong className="text-white">Access Token Debugger</strong>.
              </p>
            </li>
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 space-y-2">
              <div className="font-semibold text-white">4. Look Up Your Page ID &amp; Instagram Business Account ID</div>
              <p className="text-slate-400">
                Run this query in Graph API Explorer to copy <code className="text-white">FB_PAGE_ID</code>{" "}
                and <code className="text-white">IG_USER_ID</code>:
              </p>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070B13] px-3 py-2 text-[11px] text-sky-300">
                <code className="flex-1 truncate">
                  me/accounts?fields=id,name,access_token,instagram_business_account
                </code>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      "me/accounts?fields=id,name,access_token,instagram_business_account",
                      "meta-query"
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10px] text-white hover:bg-white/15"
                >
                  <Copy className="h-3 w-3" />
                  {copied === "meta-query" ? "Copied" : "Copy"}
                </button>
              </div>
            </li>
            <li className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 space-y-2">
              <div className="font-semibold text-white">5. Save Env Vars in Vercel &amp; Test Connection</div>
              <p className="text-slate-400">
                Add <code className="text-white">META_ACCESS_TOKEN</code>,{" "}
                <code className="text-white">IG_USER_ID</code>,{" "}
                <code className="text-white">FB_PAGE_ID</code>, and{" "}
                <code className="text-white">FB_PAGE_ACCESS_TOKEN</code> in Vercel, redeploy, then
                verify on the Accounts &amp; APIs page.
              </p>
              <Link
                href="/accounts"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F97316] to-[#38BDF8] px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-110"
              >
                Test Connection on Accounts &amp; APIs <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </li>
          </ol>
        </div>
      )}
    </AppShell>
  );
}

function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
        ok ? "bg-emerald-500/15 text-emerald-400" : "bg-slate-700/40 text-slate-400"
      }`}
    >
      <CheckCircle2 className="h-3 w-3" />
      {ok ? "Connected" : "Setup needed"}
    </span>
  );
}
