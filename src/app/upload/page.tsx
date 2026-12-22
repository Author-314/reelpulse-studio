"use client";

import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Rocket,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PhonePreview3D } from "@/components/PhonePreview3D";
import { PlatformIcon } from "@/components/PlatformBadge";
import { formatBytes } from "@/lib/format";
import type { Platform } from "@/lib/types";

interface VideoMeta {
  width: number;
  height: number;
  durationSec: number;
  aspectRatio: string;
  isVertical: boolean;
}

function zonedLocalToIso(localDateTime: string, timeZone: string): string {
  const [datePart, timePart] = localDateTime.split("T");
  if (!datePart || !timePart) return new Date(localDateTime).toISOString();
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);
  const utcGuess = Date.UTC(y, m - 1, d, hh, mm, 0);
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(utcGuess));
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
    const asUtc = Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      get("hour"),
      get("minute"),
      get("second")
    );
    const offsetMs = asUtc - utcGuess;
    return new Date(utcGuess - offsetMs).toISOString();
  } catch {
    return new Date(localDateTime).toISOString();
  }
}

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [meta, setMeta] = useState<VideoMeta | null>(null);

  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("#shorts #reels #creator");
  const [platforms, setPlatforms] = useState<Platform[]>(["youtube", "instagram", "facebook"]);
  const [previewPlatform, setPreviewPlatform] = useState<Platform>("youtube");
  const [addShortsTag, setAddShortsTag] = useState(true);
  const [youtubePrivacy, setYoutubePrivacy] = useState<"public" | "unlisted" | "private">("public");
  const [bestSlotLabel, setBestSlotLabel] = useState("Sunday · 8:00 PM IST");

  const defaultWhen = () => {
    const dt = new Date(Date.now() + 2 * 3_600_000);
    dt.setMinutes(0, 0, 0);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  };
  const [scheduledLocal, setScheduledLocal] = useState(defaultWhen);
  const [timezone, setTimezone] = useState("Asia/Kolkata");

  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/overview?range=28d&platform=all", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.audience?.bestSlot?.dayLabel && d?.audience?.bestSlot?.hourLabel) {
          setBestSlotLabel(`${d.audience.bestSlot.dayLabel} · ${d.audience.bestSlot.hourLabel}`);
        }
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const handleFile = (picked: File | null) => {
    if (!picked) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    const url = URL.createObjectURL(picked);
    setFile(picked);
    setObjectUrl(url);
    setFeedback(null);

    const v = document.createElement("video");
    v.preload = "metadata";
    v.src = url;
    v.onloadedmetadata = () => {
      const ratio = v.videoWidth / Math.max(1, v.videoHeight);
      const isVertical = ratio <= 0.8;
      setMeta({
        width: v.videoWidth,
        height: v.videoHeight,
        durationSec: Math.round(v.duration),
        aspectRatio: isVertical ? "9:16" : `${v.videoWidth}:${v.videoHeight}`,
        isVertical,
      });
    };
  };

  const togglePlatform = (p: Platform) => {
    setPlatforms((cur) =>
      cur.includes(p) ? (cur.length > 1 ? cur.filter((x) => x !== p) : cur) : [...cur, p]
    );
  };

  const handleSubmit = async (publishNow: boolean) => {
    if (!title.trim()) {
      setFeedback({ type: "err", text: "Add a short title / hook before scheduling." });
      return;
    }
    if (!publishNow && !scheduledLocal) {
      setFeedback({ type: "err", text: "Pick a valid schedule date and time." });
      return;
    }
    setBusy(true);
    setProgress(0);
    setFeedback(null);

    try {
      let videoUrl = "";
      let videoPathname = "";
      let videoSizeBytes = file?.size || 0;

      if (file) {
        const blob = await upload(`reels/${Date.now()}-${file.name.replace(/\s+/g, "-")}`, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
          onUploadProgress: (evt) => setProgress(Math.round(evt.percentage)),
        });
        videoUrl = blob.url;
        videoPathname = blob.pathname;
        videoSizeBytes = file.size;
      }

      const scheduledIso = publishNow
        ? new Date().toISOString()
        : zonedLocalToIso(scheduledLocal, timezone);

      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          caption: caption.trim(),
          hashtags: hashtags.trim(),
          platforms,
          videoUrl,
          videoPathname,
          videoSizeBytes,
          videoDurationSec: meta?.durationSec,
          aspectRatio: meta?.aspectRatio,
          scheduledAt: scheduledIso,
          timezone,
          addShortsTag,
          youtubePrivacy,
          publishNow,
        }),
      });

      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Failed to save schedule");

      setFeedback({
        type: "ok",
        text: file
          ? publishNow
            ? "Publish triggered! Check Calendar & Queue for per-platform status."
            : "Reel uploaded to Vercel Blob & scheduled across selected platforms!"
          : "Saved as draft in queue (attach an MP4 later to auto-publish).",
      });
      setTimeout(() => router.push("/calendar"), 1400);
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Upload &amp; Multi-Platform Scheduler
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Direct browser upload to Vercel Blob (up to 300 MB, bypassing 4.5 MB limit) → publish to YouTube Shorts, Instagram Reels &amp; Facebook Page Reels.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Form */}
        <div className="space-y-5 xl:col-span-7">
          {/* Dropzone */}
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const dropped = e.dataTransfer.files?.[0] || null;
              if (dropped) handleFile(dropped);
            }}
            className={`glass-panel-elevated group flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition ${
              dragging
                ? "border-[#38BDF8] bg-[#38BDF8]/10"
                : "border-white/15 hover:border-[#38BDF8]/50"
            }`}
          >
            <input
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              className="sr-only"
              onChange={(e) => handleFile(e.target.files?.[0] || null)}
            />
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF3B5C]/25 to-[#38BDF8]/25 text-[#38BDF8] transition group-hover:scale-105">
              <UploadCloud className="h-6 w-6" />
            </div>
            {file ? (
              <>
                <div className="font-display text-sm font-semibold text-white">{file.name}</div>
                <div className="mt-1 text-xs text-slate-400">
                  {formatBytes(file.size)}
                  {meta ? ` · ${meta.width}×${meta.height} · ${meta.durationSec}s` : ""}
                </div>
              </>
            ) : (
              <>
                <div className="font-display text-sm font-semibold text-white">
                  Drop your vertical 9:16 MP4 / MOV here
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  H.264 / AAC recommended · Max 300 MB for Instagram &amp; Facebook Reels
                </div>
              </>
            )}
          </label>

          {/* Auto video validation */}
          {meta && (
            <div
              className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs ${
                meta.isVertical
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-200"
              }`}
            >
              {meta.isVertical ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <div>
                <strong>
                  {meta.isVertical
                    ? "Ready for Reels & Shorts!"
                    : "Warning: Video does not look vertical (9:16)."}
                </strong>{" "}
                Detected {meta.width}×{meta.height}, {meta.durationSec}s.
                {meta.durationSec > 90 &&
                  " Note: Facebook Reels API prefers ≤ 90s; YouTube Shorts supports up to 3m."}
              </div>
            </div>
          )}

          {/* Metadata card */}
          <div className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Target platforms
              </label>
              <div className="flex flex-wrap gap-2">
                {(["youtube", "instagram", "facebook"] as const).map((p) => {
                  const active = platforms.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePlatform(p)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold capitalize transition ${
                        active
                          ? "border-white/25 bg-white/12 text-white"
                          : "border-white/[0.08] bg-white/[0.02] text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <PlatformIcon platform={p} className="h-3.5 w-3.5" />
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Hook / Title (YouTube Shorts title)
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                placeholder="e.g. 3 Lighting Tricks That Make Any Reel Look Cinema-Grade"
                className="w-full rounded-xl border border-white/10 bg-[#070B13] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Caption / Description
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={4}
                placeholder="Write a scroll-stopping caption for YouTube, Instagram & Facebook..."
                className="w-full rounded-xl border border-white/10 bg-[#070B13] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Hashtags
                </label>
                <input
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#070B13] px-3.5 py-2 text-xs text-sky-300 outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  YouTube Visibility
                </label>
                <select
                  value={youtubePrivacy}
                  onChange={(e) =>
                    setYoutubePrivacy(e.target.value as "public" | "unlisted" | "private")
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#070B13] px-3 py-2 text-xs text-white outline-none focus:border-[#38BDF8]"
                >
                  <option value="public">Public</option>
                  <option value="unlisted">Unlisted</option>
                  <option value="private">Private</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <CalendarClock className="h-3.5 w-3.5 text-[#F97316]" />
                  Schedule date &amp; time
                </label>
                <input
                  type="datetime-local"
                  value={scheduledLocal}
                  onChange={(e) => setScheduledLocal(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#070B13] px-3 py-2 text-xs text-white outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Timezone
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#070B13] px-3 py-2 text-xs text-white outline-none focus:border-[#38BDF8]"
                >
                  <option value="Asia/Kolkata">IST (Asia/Kolkata · +05:30)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">EST (America/New_York)</option>
                  <option value="Europe/London">GMT (Europe/London)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#10B981]/25 bg-[#10B981]/10 px-3.5 py-2.5 text-xs text-emerald-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Best audience window from heatmap: <strong>{bestSlotLabel}</strong>
              </span>
              <label className="flex cursor-pointer items-center gap-2 text-slate-200">
                <input
                  type="checkbox"
                  checked={addShortsTag}
                  onChange={(e) => setAddShortsTag(e.target.checked)}
                  className="accent-[#FF3B5C]"
                />
                Auto-add #shorts
              </label>
            </div>

            {busy && progress > 0 && progress < 100 && (
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Uploading to Vercel Blob…</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-[#FF3B5C] to-[#38BDF8] transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {feedback && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                  feedback.type === "ok"
                    ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
                    : "border-rose-500/30 bg-rose-500/12 text-rose-300"
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleSubmit(false)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3B5C] to-[#F97316] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(255,59,92,0.55)] transition hover:brightness-110 disabled:opacity-60"
              >
                <CalendarClock className="h-4 w-4" />
                {file ? "Upload & Schedule" : "Save Draft to Queue"}
              </button>
              <button
                type="button"
                disabled={busy || !file}
                onClick={() => handleSubmit(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/12 disabled:opacity-40"
              >
                <Rocket className="h-4 w-4 text-[#38BDF8]" />
                Publish Now
              </button>
            </div>
          </div>
        </div>

        {/* 3D Phone Frame Preview */}
        <div className="glass-panel flex flex-col items-center justify-center rounded-3xl p-6 xl:col-span-5">
          <PhonePreview3D
            videoObjectUrl={objectUrl}
            title={title}
            caption={caption}
            hashtags={hashtags}
            activePlatform={previewPlatform}
            onSelectPlatform={setPreviewPlatform}
          />
        </div>
      </div>
    </AppShell>
  );
}
