"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  Clock,
  Eye,
  Flame,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlatformBadge } from "@/components/PlatformBadge";
import { RealtimePulse } from "@/components/RealtimePulse";
import { TiltCard } from "@/components/TiltCard";
import { VideoTable } from "@/components/VideoTable";
import {
  formatCompact,
  formatDateTimeInTz,
  formatHours,
  formatPct,
  formatSignedPct,
  PLATFORM_META,
} from "@/lib/format";
import type {
  DateRangeKey,
  PlatformFilter,
  ScheduledPost,
  UnifiedAnalyticsResponse,
} from "@/lib/types";

const ThreeDTimelineChart = dynamic(
  () => import("@/components/ThreeDTimelineChart").then((m) => m.ThreeDTimelineChart),
  {
    ssr: false,
    loading: () => (
      <div className="glass-panel-elevated flex h-[430px] items-center justify-center rounded-3xl text-sm text-slate-400">
        Initializing 3D WebGL stage...
      </div>
    ),
  }
);

const ThreeDTrafficRing = dynamic(
  () => import("@/components/ThreeDTrafficRing").then((m) => m.ThreeDTrafficRing),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[280px] items-center justify-center text-sm text-slate-400">
        Loading 3D traffic ring...
      </div>
    ),
  }
);

function DeltaPill({ value, hideZero }: { value: number; hideZero?: boolean }) {
  if (hideZero && value === 0) return null;
  const positive = value >= 0;
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums ${
        positive ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"
      }`}
    >
      {formatSignedPct(value)}
    </span>
  );
}

export default function OverviewPage() {
  const [range, setRange] = useState<DateRangeKey>("28d");
  const [platform, setPlatform] = useState<PlatformFilter>("all");
  const [data, setData] = useState<UnifiedAnalyticsResponse | null>(null);
  const [queue, setQueue] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOverviewAndQueue = useCallback(async (r: DateRangeKey, p: PlatformFilter) => {
    const [ovRes, qRes] = await Promise.all([
      fetch(`/api/overview?range=${r}&platform=${p}`, { cache: "no-store" }),
      fetch("/api/schedule", { cache: "no-store" }),
    ]);
    if (!ovRes.ok) throw new Error(`Failed to load analytics (${ovRes.status})`);
    const ovJson: UnifiedAnalyticsResponse = await ovRes.json();
    const qJson = qRes.ok ? await qRes.json() : { posts: [] };
    return { ovJson, posts: (qJson.posts || []) as ScheduledPost[] };
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const { ovJson, posts } = await fetchOverviewAndQueue(range, platform);
      setData(ovJson);
      setQueue(posts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load studio data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchOverviewAndQueue, range, platform]);

  useEffect(() => {
    let cancelled = false;
    fetchOverviewAndQueue(range, platform)
      .then(({ ovJson, posts }) => {
        if (cancelled) return;
        setData(ovJson);
        setQueue(posts);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load studio data");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [range, platform, fetchOverviewAndQueue]);

  const upcoming = queue
    .filter((q) => q.status === "scheduled" || q.status === "draft")
    .slice(0, 4);

  const headerControls = (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center rounded-xl border border-white/10 bg-[#070B13]/85 p-1 text-xs">
        {(["all", "youtube", "instagram", "facebook"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPlatform(p)}
            className={`rounded-lg px-2.5 py-1 font-medium capitalize transition ${
              platform === p
                ? "bg-white/14 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="flex items-center rounded-xl border border-white/10 bg-[#070B13]/85 p-1 text-xs">
        {(["7d", "28d", "90d", "365d"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRange(r)}
            className={`rounded-lg px-2.5 py-1 font-medium uppercase transition ${
              range === r
                ? "bg-[#FF3B5C]/25 text-[#FF889C] border border-[#FF3B5C]/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {r}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <AppShell
      mode={data?.mode}
      lastSynced={data?.generatedAt}
      onRefresh={handleRefresh}
      refreshing={refreshing}
      headerExtra={headerControls}
    >
      {/* Hero Headline */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Creator Command Center
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Unified YouTube Studio, Instagram Reels &amp; Facebook Page insights in one 3D cockpit.
          </p>
        </div>
        {data?.mode === "demo" && (
          <Link
            href="/accounts"
            className="inline-flex items-center gap-2 rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3.5 py-2 text-xs font-medium text-[#7DD3FC] transition hover:bg-[#38BDF8]/18"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Showing demo preview — Connect YouTube &amp; Meta
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {error && !data ? (
        <div className="glass-panel flex flex-col items-center justify-center gap-3 rounded-3xl p-10 text-center">
          <p className="text-sm text-rose-300">{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/12"
          >
            Retry
          </button>
        </div>
      ) : loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-panel h-32 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4 Core KPI 3D Tilt Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <TiltCard glowColor="rgba(255,59,92,0.22)">
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Total views</span>
                  <Eye className="h-4 w-4 text-[#FF3B5C]" />
                </div>
                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="font-display tabular-nums text-3xl font-bold text-white">
                    {formatCompact(data.kpis.totalViews)}
                  </span>
                  <DeltaPill value={data.kpis.totalViewsDelta} hideZero={data.mode !== "demo"} />
                </div>
                <div className="mt-2 text-xs text-slate-400 tabular-nums">
                  {formatCompact(data.kpis.engagedViews)} engaged views
                </div>
              </div>
            </TiltCard>

            <TiltCard glowColor="rgba(56,189,248,0.22)">
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Watch time</span>
                  <Clock className="h-4 w-4 text-[#38BDF8]" />
                </div>
                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="font-display tabular-nums text-3xl font-bold text-white">
                    {formatHours(data.kpis.watchTimeHours)}
                  </span>
                  <DeltaPill value={data.kpis.watchTimeHoursDelta} hideZero={data.mode !== "demo"} />
                </div>
                <div className="mt-2 text-xs text-slate-400 tabular-nums">
                  Avg duration {data.kpis.avgViewDurationSec}s
                  {data.kpis.avgViewPct > 0 ? ` · ${formatPct(data.kpis.avgViewPct)} retained` : ""}
                </div>
              </div>
            </TiltCard>

            <TiltCard glowColor="rgba(249,115,22,0.22)">
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Stayed to watch (Hook)</span>
                  <Flame className="h-4 w-4 text-[#F97316]" />
                </div>
                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="font-display tabular-nums text-3xl font-bold text-white">
                    {data.kpis.stayedToWatchPct > 0 ? formatPct(data.kpis.stayedToWatchPct) : "—"}
                  </span>
                  <DeltaPill value={data.kpis.stayedToWatchDelta} hideZero={data.mode !== "demo"} />
                </div>
                <div className="mt-2 text-xs text-slate-400 tabular-nums">
                  Engagement rate {formatPct(data.kpis.engagementRatePct, 2)}
                </div>
              </div>
            </TiltCard>

            <TiltCard glowColor="rgba(16,185,129,0.22)">
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Followers / Subs</span>
                  <Users className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="font-display tabular-nums text-3xl font-bold text-white">
                    {formatCompact(data.kpis.followersTotal)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                      data.kpis.followersNet >= 0
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-rose-500/15 text-rose-400"
                    }`}
                  >
                    {data.kpis.followersNet >= 0 ? "+" : ""}
                    {formatCompact(data.kpis.followersNet)}
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-400 tabular-nums">
                  Net gained in last {range}
                </div>
              </div>
            </TiltCard>
          </div>

          {/* 3D Skyline Hero + Realtime Pulse Right Rail (YT Studio layout) */}
          <div className="grid gap-6 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <ThreeDTimelineChart data={data.timeline} platformFilter={platform} />
            </div>
            <div className="xl:col-span-4">
              <RealtimePulse
                buckets48h={data.realtime48h}
                buckets60m={data.realtime60m}
                topContent={data.content}
              />
            </div>
          </div>

          {/* Per-Platform Scorecards */}
          <div className="grid gap-4 md:grid-cols-3">
            {(["youtube", "instagram", "facebook"] as const).map((plat) => {
              const info = data.platformTotals[plat];
              const conn = data.connections[plat];
              const meta = PLATFORM_META[plat];
              return (
                <div
                  key={plat}
                  className="glass-panel relative overflow-hidden rounded-2xl p-5"
                >
                  <div
                    className="pointer-events-none absolute inset-x-5 top-0 h-px"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${meta.color}B3, transparent)`,
                    }}
                  />
                  <div className="mb-3 flex items-center justify-between">
                    <PlatformBadge platform={plat} />
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        conn.connected
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-slate-700/40 text-slate-400"
                      }`}
                    >
                      {conn.connected ? "LIVE" : "DEMO"}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 tabular-nums">
                    <div>
                      <div className="text-[11px] text-slate-400">Views</div>
                      <div className="font-display text-lg font-bold text-white">
                        {formatCompact(info.views)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Eng. Rate</div>
                      <div className="font-display text-lg font-bold text-white">
                        {info.engagementRate.toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Audience</div>
                      <div className="font-display text-lg font-bold text-white">
                        {formatCompact(info.followers)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-400">
                    {conn.delayNotice}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Traffic Sources 3D Ring + Upcoming Queue */}
          <div className="grid gap-6 xl:grid-cols-12">
            <div className="glass-panel rounded-3xl p-5 sm:p-6 xl:col-span-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display flex items-center gap-2 text-lg font-semibold text-white">
                    <TrendingUp className="h-4 w-4 text-[#FF3B5C]" />
                    Where Your Views Come From (3D Traffic Ring)
                  </h2>
                  <p className="text-xs text-slate-400">
                    YouTube Shorts Feed, Search, Browse, Suggested &amp; Meta discovery sources
                  </p>
                </div>
                <Link
                  href="/analytics"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:underline"
                >
                  Full breakdown <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <ThreeDTrafficRing sources={data.trafficSources.slice(0, 6)} />
            </div>

            <div className="glass-panel flex flex-col rounded-3xl p-5 xl:col-span-4">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
                  <CalendarClock className="h-4 w-4 text-[#F97316]" />
                  Upcoming Queue
                </h2>
                <Link href="/calendar" className="text-xs text-[#38BDF8] hover:underline">
                  View all
                </Link>
              </div>

              <div className="flex-1 space-y-2.5">
                {upcoming.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/12 p-6 text-center text-xs text-slate-400">
                    No Reels scheduled yet.
                  </div>
                ) : (
                  upcoming.map((post) => (
                    <div
                      key={post.id}
                      className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5"
                    >
                      <div className="line-clamp-1 text-sm font-medium text-white">
                        {post.title}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">
                        {formatDateTimeInTz(post.scheduledAt, post.timezone)}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {post.platforms.map((pl) => (
                          <PlatformBadge key={pl} platform={pl} compact />
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <Link
                href="/upload"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.06] py-2.5 text-xs font-semibold text-white transition hover:bg-white/12"
              >
                Schedule New Reel <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Top Content Table */}
          <VideoTable items={data.content} />
        </div>
      )}
    </AppShell>
  );
}
