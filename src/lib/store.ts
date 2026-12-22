import { list, put, del } from "@vercel/blob";
import { isAllowedBlobUrl, isBlobConfigured } from "./config";
import type { Platform, PublishStatus, ScheduledPost } from "./types";

// shortcut: single public Blob JSON has no optimistic locking; upgrade to Vercel KV/Postgres if concurrent writes grow
const QUEUE_PATHNAME = "reelpulse-data/schedule-queue.json";

declare global {
  var __reelpulseMemoryQueue: ScheduledPost[] | undefined;
}

function getSeedQueue(): ScheduledPost[] {
  const now = Date.now();
  const h = 3_600_000;
  const iso = (offsetH: number) => new Date(now + offsetH * h).toISOString();
  const make = (
    id: string,
    title: string,
    caption: string,
    hashtags: string,
    platforms: Platform[],
    videoSizeBytes: number,
    videoDurationSec: number,
    schedH: number,
    createdH: number,
    status: PublishStatus
  ): ScheduledPost => ({
    id,
    title,
    caption,
    hashtags,
    platforms,
    videoUrl: "",
    videoSizeBytes,
    videoDurationSec,
    aspectRatio: "9:16",
    scheduledAt: iso(schedH),
    timezone: "Asia/Kolkata",
    addShortsTag: true,
    youtubePrivacy: "public",
    status,
    results: platforms.map((platform) => ({
      platform,
      status,
      ...(status === "published" ? { publishedAt: iso(schedH) } : {}),
    })),
    createdAt: iso(createdH),
    updatedAt: iso(status === "published" ? schedH : createdH),
  });

  return [
    make(
      "demo-sched-1",
      "3 Lighting Tricks That Make Any Reel Look Cinema-Grade",
      "Stop filming flat. One practical light + bounce card changes everything.",
      "#shorts #filmmaking #reels #contentcreator #lighting",
      ["youtube", "instagram", "facebook"],
      24_800_000,
      41,
      18,
      -2,
      "scheduled"
    ),
    make(
      "demo-sched-2",
      "How I Edit 60-Second Hooks in Under 8 Minutes",
      "Pattern interrupts, J-cuts, and sound risers — my exact timeline workflow.",
      "#videoediting #youtubeshorts #reelsediting #creator",
      ["youtube", "instagram"],
      31_200_000,
      54,
      44,
      -6,
      "scheduled"
    ),
    make(
      "demo-sched-3",
      "Desk Setup Tour — Night Studio Mode (4K Vertical)",
      "Updated my creator cockpit for faster short-form batching.",
      "#desksetup #studio #shorts #reels",
      ["youtube", "instagram", "facebook"],
      19_400_000,
      29,
      -26,
      -48,
      "published"
    ),
  ];
}

export async function readScheduleQueue(): Promise<ScheduledPost[]> {
  if (!isBlobConfigured()) {
    return [...(globalThis.__reelpulseMemoryQueue ??= getSeedQueue())];
  }
  const { blobs } = await list({ prefix: QUEUE_PATHNAME, limit: 5 });
  const exact = blobs.find((b) => b.pathname === QUEUE_PATHNAME);
  if (!exact) {
    const seed = getSeedQueue();
    await writeScheduleQueue(seed);
    return seed;
  }
  const res = await fetch(`${exact.url}?t=${Date.now()}`, { cache: "no-store" });
  // Throw on transient HTTP failure instead of returning [] so subsequent writes never wipe the queue
  if (!res.ok) throw new Error(`Blob schedule queue read failed (${res.status})`);
  const data = (await res.json()) as { posts?: ScheduledPost[] };
  return Array.isArray(data.posts) ? data.posts : [];
}

export async function writeScheduleQueue(posts: ScheduledPost[]): Promise<void> {
  if (!isBlobConfigured()) {
    globalThis.__reelpulseMemoryQueue = [...posts];
    return;
  }
  await put(QUEUE_PATHNAME, JSON.stringify({ updatedAt: new Date().toISOString(), posts }, null, 2), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 0,
  });
}

export async function addScheduledPost(post: ScheduledPost): Promise<ScheduledPost[]> {
  const next = [post, ...(await readScheduleQueue())];
  await writeScheduleQueue(next);
  return next;
}

export async function updateScheduledPost(
  id: string,
  updater: (existing: ScheduledPost) => ScheduledPost
): Promise<ScheduledPost | null> {
  let updated: ScheduledPost | null = null;
  const next = (await readScheduleQueue()).map((item) =>
    item.id === id ? (updated = updater(item)) : item
  );
  if (!updated) return null;
  await writeScheduleQueue(next);
  return updated;
}

export async function deleteScheduledPost(id: string): Promise<{ deleted: boolean; videoUrl?: string }> {
  const queue = await readScheduleQueue();
  const target = queue.find((p) => p.id === id);
  if (!target) return { deleted: false };
  await writeScheduleQueue(queue.filter((p) => p.id !== id));
  return { deleted: true, videoUrl: target.videoUrl };
}

export async function deleteMediaBlob(url: string): Promise<void> {
  if (!isBlobConfigured() || !url || !isAllowedBlobUrl(url)) return;
  try {
    await del(url);
  } catch (err) {
    console.error("deleteMediaBlob error:", err);
  }
}
