"use client";

import { useState } from "react";
import { Activity, ExternalLink } from "lucide-react";
import type { ContentItem, RealtimeBucket } from "@/lib/types";
import { formatCompact, PLATFORM_META } from "@/lib/format";

export function RealtimePulse({
  buckets48h,
  buckets60m,
  topContent,
}: {
  buckets48h: RealtimeBucket[];
  buckets60m: RealtimeBucket[];
  topContent: ContentItem[];
}) {
  const [windowMode, setWindowMode] = useState<"48h" | "60m">("48h");
  const buckets = windowMode === "48h" ? buckets48h : buckets60m;
  const total = buckets.reduce((a, b) => a + b.views, 0);
  const max = Math.max(1, ...buckets.map((b) => b.views));

  return (
    <div className="glass-panel flex h-full flex-col rounded-3xl p-5">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <h3 className="font-display text-base font-semibold text-white">Realtime</h3>
          </div>
          <p className="text-[11px] text-slate-400">Updating live pulse · All platforms</p>
        </div>

        <div className="flex rounded-lg border border-white/10 bg-[#070B13] p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setWindowMode("48h")}
            className={`rounded-md px-2 py-1 font-medium transition ${
              windowMode === "48h" ? "bg-white/12 text-white" : "text-slate-400"
            }`}
          >
            48h
          </button>
          <button
            type="button"
            onClick={() => setWindowMode("60m")}
            className={`rounded-md px-2 py-1 font-medium transition ${
              windowMode === "60m" ? "bg-white/12 text-white" : "text-slate-400"
            }`}
          >
            60m
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="font-display tabular-nums text-3xl font-bold tracking-tight text-white">
          {formatCompact(total)}
        </div>
        <div className="text-xs text-slate-400">
          Views · Last {windowMode === "48h" ? "48 hours" : "60 minutes"}
        </div>
      </div>

      {/* Animated histogram */}
      <div className="mb-5 flex h-24 items-end gap-[3px] rounded-xl border border-white/[0.06] bg-[#070B13]/65 px-2 pb-2 pt-3">
        {buckets.map((b, i) => {
          const pct = Math.max(8, (b.views / max) * 100);
          return (
            <div
              key={`${b.label}-${i}`}
              title={`${b.label}: ${b.views.toLocaleString()} views`}
              className="group relative flex h-full flex-1 items-end"
            >
              <div
                className="w-full rounded-t-sm bg-gradient-to-t from-[#38BDF8]/70 via-[#FF3B5C]/85 to-[#F97316] transition-all duration-300 group-hover:brightness-125"
                style={{ height: `${pct}%` }}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-auto">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-300">
          <Activity className="h-3.5 w-3.5 text-[#38BDF8]" />
          Top active content
        </div>
        <div className="space-y-2">
          {topContent.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-slate-400">
              No active videos for this filter.
            </div>
          ) : topContent.slice(0, 3).map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-2 transition hover:border-white/15 hover:bg-white/[0.06]"
            >
              <div
                className="h-10 w-7 shrink-0 rounded-md"
                style={{
                  background: item.thumbnailUrl
                    ? `url(${item.thumbnailUrl}) center/cover`
                    : `linear-gradient(135deg, ${item.thumbnailGradient[0]}, ${item.thumbnailGradient[1]})`,
                }}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium text-slate-100 group-hover:text-white">
                  {item.title}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span style={{ color: PLATFORM_META[item.platform].color }}>
                    {PLATFORM_META[item.platform].shortLabel}
                  </span>
                  <span className="tabular-nums">{formatCompact(item.views)} views</span>
                </div>
              </div>
              <ExternalLink className="h-3 w-3 shrink-0 text-slate-500 group-hover:text-white" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
