"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  isSameMonth,
  isSameDay,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlatformBadge } from "@/components/PlatformBadge";
import { formatBytes, formatDateTimeInTz } from "@/lib/format";
import type { ScheduledPost } from "@/lib/types";

const STATUS_STYLE: Record<string, string> = {
  scheduled: "border-sky-500/35 bg-sky-500/12 text-sky-300",
  published: "border-emerald-500/35 bg-emerald-500/12 text-emerald-300",
  partial: "border-amber-500/35 bg-amber-500/12 text-amber-300",
  uploading: "border-amber-500/35 bg-amber-500/12 text-amber-300",
  processing: "border-amber-500/35 bg-amber-500/12 text-amber-300",
  failed: "border-rose-500/35 bg-rose-500/12 text-rose-300",
  draft: "border-white/15 bg-white/[0.05] text-slate-300",
};

export default function CalendarPage() {
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningQueue, setRunningQueue] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()));

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/schedule", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setPosts(d.posts || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/schedule", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (!cancelled && d) setPosts(d.posts || []);
      })
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 1 });
    const days: Date[] = [];
    let cur = start;
    while (cur <= end) {
      days.push(cur);
      cur = addDays(cur, 1);
    }
    return days;
  }, [viewMonth]);

  const runDueNow = async () => {
    setRunningQueue(true);
    setMsg(null);
    try {
      const res = await fetch("/api/publish/due", { method: "POST" });
      const data = await res.json();
      setMsg(
        res.ok
          ? `Queue checked (${data.checked} total, ${data.processed} due processed).`
          : data.error || "Queue run failed"
      );
      await load();
    } catch {
      setMsg("Network error while running due queue.");
    } finally {
      setRunningQueue(false);
    }
  };

  const publishOne = async (id: string) => {
    setBusyId(id);
    setMsg(null);
    try {
      const res = await fetch(`/api/schedule/${id}`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) setMsg(data.error || "Publish failed");
      await load();
    } catch {
      setMsg("Network error while publishing post.");
    } finally {
      setBusyId(null);
    }
  };

  const removeOne = async (id: string) => {
    setBusyId(id);
    setMsg(null);
    try {
      const res = await fetch(`/api/schedule/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMsg(data.error || "Failed to delete post");
      }
      await load();
    } catch {
      setMsg("Network error while deleting post.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell
      headerExtra={
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={runningQueue}
            onClick={runDueNow}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/12 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${runningQueue ? "animate-spin" : ""}`} />
            Run Due Queue
          </button>
          <Link
            href="/upload"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF3B5C] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" /> Schedule Reel
          </Link>
        </div>
      }
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Content Calendar &amp; Queue
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Vercel Schedules checks due Reels every 15 minutes (Asia/Kolkata). YouTube uses native publishAt.
          </p>
        </div>
        {msg && (
          <div className="rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3.5 py-2 text-xs text-sky-200">
            {msg}
          </div>
        )}
      </div>

      {/* Month Calendar Grid */}
      <div className="glass-panel mb-6 overflow-hidden rounded-3xl p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-semibold text-white">
              {format(viewMonth, "MMMM yyyy")}
            </h2>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#070B13] p-0.5">
              <button
                type="button"
                onClick={() => setViewMonth((m) => addMonths(m, -1))}
                className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMonth(startOfMonth(new Date()))}
                className="rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setViewMonth((m) => addMonths(m, 1))}
                className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Next month"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> Scheduled
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Published
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> Partial
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Failed
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-slate-400 mb-1.5">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((day) => {
            const inMonth = isSameMonth(day, viewMonth);
            const isToday = isSameDay(day, new Date());
            const dayPosts = posts.filter((p) => isSameDay(new Date(p.scheduledAt), day));
            return (
              <div
                key={day.toISOString()}
                className={`min-h-[82px] rounded-xl border p-1.5 text-left transition ${
                  isToday
                    ? "border-[#FF3B5C]/50 bg-[#FF3B5C]/10"
                    : inMonth
                    ? "border-white/[0.06] bg-white/[0.02]"
                    : "border-transparent bg-transparent opacity-40"
                }`}
              >
                <div className={`text-[11px] font-semibold mb-1 ${isToday ? "text-[#FF6B85]" : "text-slate-300"}`}>
                  {format(day, "d")}
                </div>
                <div className="space-y-1">
                  {dayPosts.map((dp) => (
                    <div
                      key={dp.id}
                      className={`truncate rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                        STATUS_STYLE[dp.status] || STATUS_STYLE.draft
                      }`}
                      title={dp.title}
                    >
                      {dp.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Queue List */}
      <div className="glass-panel overflow-hidden rounded-3xl">
        <div className="border-b border-white/[0.07] px-5 py-4">
          <h2 className="font-display text-base font-semibold text-white">
            All Scheduled &amp; Published Reels ({posts.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading queue…</div>
        ) : posts.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            Your queue is empty. Upload a Reel to schedule it across YouTube, Instagram &amp; Facebook.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {posts.map((post) => (
              <div
                key={post.id}
                className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 transition hover:bg-white/[0.025]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        STATUS_STYLE[post.status] || STATUS_STYLE.draft
                      }`}
                    >
                      {post.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatDateTimeInTz(post.scheduledAt, post.timezone)}
                    </span>
                    {post.videoSizeBytes > 0 && (
                      <span className="text-[11px] text-slate-500">
                        · {formatBytes(post.videoSizeBytes)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-display text-sm font-semibold text-white">
                    {post.title}
                  </h3>
                  {post.caption && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">{post.caption}</p>
                  )}

                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {post.platforms.map((pl) => {
                      const res = post.results.find((r) => r.platform === pl);
                      return (
                        <div key={pl} className="inline-flex items-center gap-1.5">
                          <PlatformBadge platform={pl} compact />
                          {res?.externalUrl && (
                            <a
                              href={res.externalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-400 hover:text-white"
                              title="View live post"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          {res?.error && (
                            <span className="max-w-[220px] truncate text-[10px] text-rose-400" title={res.error}>
                              {res.error}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {post.status !== "published" && post.videoUrl && (
                    <button
                      type="button"
                      disabled={busyId === post.id}
                      onClick={() => publishOne(post.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/12 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
                    >
                      <Play className="h-3 w-3" />
                      {post.status === "partial"
                        ? "Retry Failed"
                        : post.status === "processing"
                        ? "Check Status"
                        : "Publish Now"}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === post.id}
                    onClick={() => removeOne(post.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
                    aria-label="Delete post"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
