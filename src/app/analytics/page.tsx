"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { AudienceCharts } from "@/components/AudienceCharts";
import { PlatformBadge } from "@/components/PlatformBadge";
import { RetentionChart } from "@/components/RetentionChart";
import { VideoTable } from "@/components/VideoTable";
import { formatCompact, formatSignedPct } from "@/lib/format";
import type { DateRangeKey, PlatformFilter, UnifiedAnalyticsResponse } from "@/lib/types";

const ThreeDTrafficRing = dynamic(
  () => import("@/components/ThreeDTrafficRing").then((m) => m.ThreeDTrafficRing),
  { ssr: false }
);

type TabKey = "content" | "reach" | "audience" | "compare";

export default function AnalyticsPage() {
  const [tab, setTab] = useState<TabKey>("reach");
  const [range, setRange] = useState<DateRangeKey>("28d");
  const [platform, setPlatform] = useState<PlatformFilter>("all");
  const [data, setData] = useState<UnifiedAnalyticsResponse | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch(`/api/overview?range=${range}&platform=${platform}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Failed to load analytics (${res.status})`);
      setData(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics");
    } finally {
      setRefreshing(false);
    }
  }, [range, platform]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/overview?range=${range}&platform=${platform}`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load analytics (${res.status})`);
        return res.json();
      })
      .then((json: UnifiedAnalyticsResponse) => {
        if (cancelled) return;
        setData(json);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load analytics");
      });
    return () => {
      cancelled = true;
    };
  }, [range, platform]);

  const compareRows = data
    ? (["youtube", "instagram", "facebook"] as const).map((pl) => ({
        platform: pl.charAt(0).toUpperCase() + pl.slice(1),
        views: data.platformTotals[pl].views,
        engagementRate: data.platformTotals[pl].engagementRate,
        stayPct: data.platformTotals[pl].avgStayPct,
        watchHours: data.platformTotals[pl].watchHours,
      }))
    : [];

  return (
    <AppShell
      mode={data?.mode}
      lastSynced={data?.generatedAt}
      onRefresh={handleRefresh}
      refreshing={refreshing}
      headerExtra={
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-white/10 bg-[#070B13] p-1 text-xs">
            {(["all", "youtube", "instagram", "facebook"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={`rounded-lg px-2.5 py-1 capitalize transition ${
                  platform === p ? "bg-white/12 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="flex rounded-xl border border-white/10 bg-[#070B13] p-1 text-xs">
            {(["7d", "28d", "90d", "365d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-lg px-2.5 py-1 uppercase transition ${
                  range === r ? "bg-[#FF3B5C]/25 text-[#FF889C]" : "text-slate-400 hover:text-white"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      }
    >
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Analytics Studio
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Mirroring YouTube Studio&apos;s full telemetry hub — Content, Reach, Audience &amp; Platform Comparison.
        </p>
      </div>

      {/* Studio Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
        {(
          [
            { id: "reach", label: "Reach & Traffic Sources" },
            { id: "content", label: "Content & Shorts Hook" },
            { id: "audience", label: "Audience & Active Hours" },
            { id: "compare", label: "Platform Comparison" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === t.id
                ? "bg-white/12 text-white border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200 border border-transparent"
            }`}
          >
            {t.label}
          </button>
        ))}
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
      ) : !data ? (
        <div className="glass-panel h-80 animate-pulse rounded-3xl" />
      ) : (
        <div className="space-y-6">
          {tab === "reach" && (
            <>
              <div className="glass-panel-elevated rounded-3xl p-5 sm:p-6">
                <div className="mb-4">
                  <h2 className="font-display text-lg font-semibold text-white">
                    How viewers found your Reels &amp; Shorts
                  </h2>
                  <p className="text-xs text-slate-400">
                    Interactive 3D breakdown of Shorts Feed, YouTube Search, Browse Features, Suggested, External &amp; Meta discovery.
                    Note: YouTube Analytics API traffic source reports lag 48–72 hours.
                  </p>
                </div>
                <ThreeDTrafficRing sources={data.trafficSources} />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="glass-panel rounded-3xl p-5">
                  <h3 className="font-display mb-3 text-base font-semibold text-white">
                    Top Search Terms
                  </h3>
                  <div className="space-y-2.5">
                    {data.searchTerms.map((term) => (
                      <div
                        key={term.term}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-white">{term.term}</div>
                          <div className="mt-1">
                            <PlatformBadge platform={term.platform} compact />
                          </div>
                        </div>
                        <div className="text-right tabular-nums shrink-0">
                          <div className="font-semibold text-white">
                            {formatCompact(term.views)}
                          </div>
                          <div
                            className={`text-[11px] ${
                              term.trend >= 0 ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            {formatSignedPct(term.trend)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel rounded-3xl p-5">
                  <h3 className="font-display mb-3 text-base font-semibold text-white">
                    External Sites &amp; Apps
                  </h3>
                  <div className="space-y-2.5">
                    {data.externalSources.map((src) => (
                      <div
                        key={src.term}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-medium text-white">{src.term}</div>
                          <div className="text-[11px] text-slate-400">{src.sharePct}% of external</div>
                        </div>
                        <div className="text-right tabular-nums">
                          <div className="font-semibold text-white">{formatCompact(src.views)}</div>
                          <div
                            className={`text-[11px] ${
                              src.trend >= 0 ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            {formatSignedPct(src.trend)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === "content" && (
            <>
              <div className="glass-panel-elevated rounded-3xl p-5 sm:p-6">
                <div className="mb-4">
                  <h2 className="font-display text-lg font-semibold text-white">
                    Key Moments for Audience Retention
                  </h2>
                  <p className="text-xs text-slate-400">
                    Measures how long viewers stay past the opening hook vs typical short-form benchmarks.
                  </p>
                </div>
                <RetentionChart
                  data={data.retentionCurve}
                  stayedPct={data.kpis.stayedToWatchPct}
                />
              </div>
              <VideoTable items={data.content} />
            </>
          )}

          {tab === "audience" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="glass-panel rounded-2xl p-4">
                  <div className="text-xs text-slate-400">Returning viewers</div>
                  <div className="font-display tabular-nums mt-1 text-2xl font-bold text-emerald-400">
                    {data.audience.returningViewersPct}%
                  </div>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <div className="text-xs text-slate-400">New viewers</div>
                  <div className="font-display tabular-nums mt-1 text-2xl font-bold text-[#38BDF8]">
                    {data.audience.newViewersPct}%
                  </div>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <div className="text-xs text-slate-400">From subscribers</div>
                  <div className="font-display tabular-nums mt-1 text-2xl font-bold text-white">
                    {data.audience.subscribedPct}%
                  </div>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <div className="text-xs text-slate-400">From non-subscribers</div>
                  <div className="font-display tabular-nums mt-1 text-2xl font-bold text-[#F97316]">
                    {data.audience.unsubscribedPct}%
                  </div>
                </div>
              </div>

              <AudienceCharts
                demographics={data.audience.demographics}
                geographies={data.audience.geographies}
                devices={data.audience.devices}
                activeHours={data.audience.activeHours}
                bestSlot={data.audience.bestSlot}
              />
            </>
          )}

          {tab === "compare" && (
            <div className="space-y-6">
              <div className="glass-panel-elevated rounded-3xl p-5 sm:p-6">
                <h2 className="font-display mb-4 text-lg font-semibold text-white">
                  Daily Views Trend (YouTube vs Instagram vs Facebook)
                </h2>
                <div className="h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.timeline} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                      <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} />
                      <YAxis stroke="#64748B" fontSize={11} tickLine={false} tickFormatter={(v) => formatCompact(v)} />
                      <Tooltip
                        contentStyle={{
                          background: "rgba(8,13,24,0.95)",
                          border: "1px solid rgba(255,255,255,0.14)",
                          borderRadius: 12,
                          fontSize: 12,
                        }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="youtube" name="YouTube Shorts" stroke="#FF3B5C" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="instagram" name="Instagram Reels" stroke="#F97316" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="facebook" name="Facebook Reels" stroke="#38BDF8" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel rounded-3xl p-5">
                <h3 className="font-display mb-4 text-base font-semibold text-white">
                  Cross-Platform Efficiency Scoreboard
                </h3>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={compareRows} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                      <XAxis dataKey="platform" stroke="#94A3B8" fontSize={12} />
                      <YAxis stroke="#64748B" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          background: "rgba(8,13,24,0.95)",
                          border: "1px solid rgba(255,255,255,0.14)",
                          borderRadius: 12,
                          fontSize: 12,
                        }}
                      />
                      <Legend />
                      <Bar dataKey="engagementRate" name="Engagement Rate %" fill="#10B981" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="stayPct" name="Stayed to Watch %" fill="#38BDF8" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
