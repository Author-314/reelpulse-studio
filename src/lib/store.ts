import { list, put, del } from "@vercel/blob";
import { isAllowedBlobUrl, isBlobConfigured } from "./config";
import type { ScheduledPost } from "./types";

// shortcut: single public Blob JSON has no optimistic locking; upgrade to Vercel KV/Postgres if concurrent writes grow
const QUEUE_PATHNAME = "reelpulse-data/schedule-queue.json";

declare global {
  var __reelpulseMemoryQueue: ScheduledPost[] | undefined;
}

function getSeedQueue(): ScheduledPost[] {
  const now = Date.now();
  const h = 3_600_000;
  return [
    {
      id: "demo-sched-1",
      title: "3 Lighting Tricks That Make Any Reel Look Cinema-Grade",
      caption: "Stop filming flat. One practical light + bounce card changes everything.",
      hashtags: "#shorts #filmmaking #reels #contentcreator #lighting",
      platforms: ["youtube", "instagram", "facebook"],
      videoUrl: "",
      videoSizeBytes: 24_800_000,
      videoDurationSec: 41,
      aspectRatio: "9:16",
      scheduledAt: new Date(now + 18 * h).toISOString(),
      timezone: "Asia/Kolkata",
      addShortsTag: true,
      youtubePrivacy: "public",
      status: "scheduled",
      results: [
        { platform: "youtube", status: "scheduled" },
        { platform: "instagram", status: "scheduled" },
        { platform: "facebook", status: "scheduled" },
      ],
      createdAt: new Date(now - 2 * h).toISOString(),
      updatedAt: new Date(now - 2 * h).toISOString(),
    },
    {
      id: "demo-sched-2",
      title: "How I Edit 60-Second Hooks in Under 8 Minutes",
      caption: "Pattern interrupts, J-cuts, and sound risers — my exact timeline workflow.",
      hashtags: "#videoediting #youtubeshorts #reelsediting #creator",
      platforms: ["youtube", "instagram"],
      videoUrl: "",
      videoSizeBytes: 31_200_000,
      videoDurationSec: 54,
      aspectRatio: "9:16",
      scheduledAt: new Date(now + 44 * h).toISOString(),
      timezone: "Asia/Kolkata",
      addShortsTag: true,
      youtubePrivacy: "public",
      status: "scheduled",
      results: [
        { platform: "youtube", status: "scheduled" },
        { platform: "instagram", status: "scheduled" },
      ],
      createdAt: new Date(now - 6 * h).toISOString(),
      updatedAt: new Date(now - 6 * h).toISOString(),
    },
    {
      id: "demo-sched-3",
      title: "Desk Setup Tour — Night Studio Mode (4K Vertical)",
      caption: "Updated my creator cockpit for faster short-form batching.",
      hashtags: "#desksetup #studio #shorts #reels",
      platforms: ["youtube", "instagram", "facebook"],
      videoUrl: "",
      videoSizeBytes: 19_400_000,
      videoDurationSec: 29,
      aspectRatio: "9:16",
      scheduledAt: new Date(now - 26 * h).toISOString(),
      timezone: "Asia/Kolkata",
      addShortsTag: true,
      youtubePrivacy: "public",
      status: "published",
      results: [
        {
          platform: "youtube",
          status: "published",
          publishedAt: new Date(now - 26 * h).toISOString(),
        },
        {
          platform: "instagram",
          status: "published",
          publishedAt: new Date(now - 26 * h).toISOString(),
        },
        {
          platform: "facebook",
          status: "published",
          publishedAt: new Date(now - 26 * h).toISOString(),
        },
      ],
      createdAt: new Date(now - 48 * h).toISOString(),
      updatedAt: new Date(now - 26 * h).toISOString(),
    },
  ];
}

export async function readScheduleQueue(): Promise<ScheduledPost[]> {
  if (!isBlobConfigured()) {
    if (!globalThis.__reelpulseMemoryQueue) {
      globalThis.__reelpulseMemoryQueue = getSeedQueue();
    }
    return [...globalThis.__reelpulseMemoryQueue];
  }

  try {
    const { blobs } = await list({ prefix: QUEUE_PATHNAME, limit: 5 });
    const exact = blobs.find((b) => b.pathname === QUEUE_PATHNAME);
    if (!exact) {
      const seed = getSeedQueue();
      await writeScheduleQueue(seed);
      return seed;
    }
    const res = await fetch(`${exact.url}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = (await res.json()) as { posts?: ScheduledPost[] };
    return Array.isArray(data.posts) ? data.posts : [];
  } catch (err) {
    console.error("readScheduleQueue error:", err);
    return globalThis.__reelpulseMemoryQueue ?? getSeedQueue();
  }
}

export async function writeScheduleQueue(posts: ScheduledPost[]): Promise<void> {
  if (!isBlobConfigured()) {
    globalThis.__reelpulseMemoryQueue = [...posts];
    return;
  }

  await put(
    QUEUE_PATHNAME,
    JSON.stringify({ updatedAt: new Date().toISOString(), posts }, null, 2),
    {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0,
    }
  );
}

export async function addScheduledPost(post: ScheduledPost): Promise<ScheduledPost[]> {
  const queue = await readScheduleQueue();
  const next = [post, ...queue];
  await writeScheduleQueue(next);
  return next;
}

export async function updateScheduledPost(
  id: string,
  updater: (existing: ScheduledPost) => ScheduledPost
): Promise<ScheduledPost | null> {
  const queue = await readScheduleQueue();
  let updated: ScheduledPost | null = null;
  const next = queue.map((item) => {
    if (item.id === id) {
      updated = updater(item);
      return updated;
    }
    return item;
  });
  if (!updated) return null;
  await writeScheduleQueue(next);
  return updated;
}

export async function deleteScheduledPost(id: string): Promise<{ deleted: boolean; videoUrl?: string }> {
  const queue = await readScheduleQueue();
  const target = queue.find((p) => p.id === id);
  if (!target) return { deleted: false };
  const next = queue.filter((p) => p.id !== id);
  await writeScheduleQueue(next);
  return { deleted: true, videoUrl: target.videoUrl };
}

export async function deleteMediaBlob(url: string): Promise<void> {
  if (!isBlobConfigured() || !url) return;
  if (!isAllowedBlobUrl(url)) return;
  try {
    await del(url);
  } catch (err) {
    console.error("deleteMediaBlob error:", err);
  }
}
