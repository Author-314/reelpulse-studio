"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ExternalLink, Eye, Heart, MessageCircle, Share2 } from "lucide-react";
import type { ContentItem } from "@/lib/types";
import { formatCompact, formatDuration, relativeTime } from "@/lib/format";
import { PlatformBadge } from "./PlatformBadge";

type SortKey = "views" | "stayedToWatchPct" | "avgViewPct" | "likes" | "shares";

export function VideoTable({ items }: { items: ContentItem[] }) {
  const [sortBy, setSortBy] = useState<SortKey>("views");
  const [desc, setDesc] = useState(true);

  const sorted = useMemo(() => {
    const copy = [...items];
    copy.sort((a, b) => (desc ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy]));
    return copy;
  }, [items, sortBy, desc]);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) setDesc((d) => !d);
    else {
      setSortBy(key);
      setDesc(true);
    }
  };

  return (
    <div className="glass-panel overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
        <div>
          <h3 className="font-display text-base font-semibold text-white">
            Top Reels &amp; Shorts Performance
          </h3>
          <p className="text-xs text-slate-400">
            Click column headers to sort by views, hook rate, retention, likes, or shares
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300 tabular-nums">
          {items.length} videos
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] text-slate-400">
            <tr>
              <th className="px-5 py-3 font-medium">Content</th>
              <th className="px-3 py-3 font-medium">Platform</th>
              <th className="px-3 py-3 font-medium">
                <button type="button" onClick={() => toggleSort("views")} className={`inline-flex items-center gap-1 hover:text-white ${sortBy === "views" ? "text-white" : ""}`}>
                  <Eye className="h-3 w-3" /> Views <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button type="button" onClick={() => toggleSort("stayedToWatchPct")} className={`inline-flex items-center gap-1 hover:text-white ${sortBy === "stayedToWatchPct" ? "text-white" : ""}`}>
                  Stayed % <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button type="button" onClick={() => toggleSort("avgViewPct")} className={`inline-flex items-center gap-1 hover:text-white ${sortBy === "avgViewPct" ? "text-white" : ""}`}>
                  Avg Retention <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button type="button" onClick={() => toggleSort("likes")} className={`inline-flex items-center gap-1 hover:text-white ${sortBy === "likes" ? "text-white" : ""}`}>
                  <Heart className="h-3 w-3" /> Likes <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button type="button" onClick={() => toggleSort("shares")} className={`inline-flex items-center gap-1 hover:text-white ${sortBy === "shares" ? "text-white" : ""}`}>
                  <Share2 className="h-3 w-3" /> Shares <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">Top Source</th>
              <th className="px-4 py-3 font-medium text-right">Open</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-5 py-8 text-center text-xs text-slate-400">
                  No videos found for this platform and date range.
                </td>
              </tr>
            ) : sorted.map((item) => (
              <tr key={item.id} className="transition hover:bg-white/[0.035]">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="relative h-12 w-8 shrink-0 overflow-hidden rounded-lg border border-white/10"
                      style={{
                        background: item.thumbnailUrl
                          ? `url(${item.thumbnailUrl}) center/cover`
                          : `linear-gradient(145deg, ${item.thumbnailGradient[0]}, ${item.thumbnailGradient[1]})`,
                      }}
                    >
                      <span className="absolute bottom-0.5 right-0.5 rounded bg-black/75 px-1 text-[9px] text-white tabular-nums">
                        {formatDuration(item.durationSec)}
                      </span>
                    </div>
                    <div className="min-w-0 max-w-[260px]">
                      <div className="truncate font-medium text-slate-100">{item.title}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                        <span>{relativeTime(item.publishedAt)}</span>
                        <span className="inline-flex items-center gap-1">
                          <MessageCircle className="h-2.5 w-2.5" />
                          {formatCompact(item.comments)}
                        </span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <PlatformBadge platform={item.platform} compact />
                </td>
                <td className="px-3 py-3 tabular-nums">
                  <div className="font-semibold text-white">{formatCompact(item.views)}</div>
                  <div className="text-[10px] text-slate-500">
                    {formatCompact(item.engagedViews)} engaged
                  </div>
                </td>
                <td className="px-3 py-3 tabular-nums">
                  {item.stayedToWatchPct > 0 ? (
                    <div className="w-20">
                      <div className="mb-1 flex justify-between text-[11px]">
                        <span
                          className={
                            item.stayedToWatchPct >= 70
                              ? "font-semibold text-emerald-400"
                              : "font-semibold text-amber-300"
                          }
                        >
                          {item.stayedToWatchPct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{ width: `${Math.min(100, item.stayedToWatchPct)}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </td>
                <td className="px-3 py-3 tabular-nums">
                  {item.avgViewPct > 0 ? (
                    <div>
                      <span className="font-medium text-white">{item.avgViewPct.toFixed(1)}%</span>
                      <div className="text-[10px] text-slate-500">
                        {formatDuration(item.avgViewDurationSec)} avg
                      </div>
                    </div>
                  ) : (
                    <span className="text-slate-500">
                      {item.avgViewDurationSec > 0 ? formatDuration(item.avgViewDurationSec) : "—"}
                    </span>
                  )}
                </td>
                <td className="px-3 py-3 tabular-nums text-slate-200">{formatCompact(item.likes)}</td>
                <td className="px-3 py-3 tabular-nums text-slate-200">
                  {item.shares > 0 ? formatCompact(item.shares) : "—"}
                </td>
                <td className="px-3 py-3 text-slate-300">{item.topTrafficSource}</td>
                <td className="px-4 py-3 text-right">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-white/12 hover:text-white"
                    aria-label="Open video"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
