import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthenticated } from "@/lib/auth";
import {
  DEFAULT_TIMEZONE,
  isAllowedBlobUrl,
  isYouTubeOAuthConfigured,
} from "@/lib/config";
import { publishPostNow } from "@/lib/publisher";
import { addScheduledPost, readScheduleQueue, updateScheduledPost } from "@/lib/store";
import type { ScheduledPost } from "@/lib/types";
import { publishToYouTube } from "@/lib/youtube";

export const maxDuration = 60;

const CreateScheduleSchema = z.object({
  title: z.string().min(1).max(120),
  caption: z.string().max(2200).default(""),
  hashtags: z.string().max(500).default(""),
  perPlatformCaption: z
    .object({
      youtube: z.string().optional(),
      instagram: z.string().optional(),
      facebook: z.string().optional(),
    })
    .optional(),
  platforms: z.array(z.enum(["youtube", "instagram", "facebook"])).min(1),
  videoUrl: z
    .string()
    .default("")
    .refine((u) => !u || isAllowedBlobUrl(u), "videoUrl must be a valid Vercel Blob HTTPS URL"),
  videoPathname: z.string().optional(),
  videoSizeBytes: z.number().nonnegative().default(0),
  videoDurationSec: z.number().nonnegative().optional(),
  aspectRatio: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  scheduledAt: z.string().refine((s) => !Number.isNaN(Date.parse(s)), "Invalid scheduledAt date"),
  timezone: z.string().default(DEFAULT_TIMEZONE),
  addShortsTag: z.boolean().default(true),
  youtubePrivacy: z.enum(["public", "unlisted", "private"]).default("public"),
  publishNow: z.boolean().default(false),
});

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const posts = await readScheduleQueue();
  posts.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  return NextResponse.json({ posts }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const raw = await request.json();
    const parsed = CreateScheduleSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid schedule payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const nowIso = new Date().toISOString();
    const scheduledIso = input.publishNow ? nowIso : new Date(input.scheduledAt).toISOString();

    const post: ScheduledPost = {
      id: `reel_${crypto.randomBytes(6).toString("hex")}`,
      title: input.title,
      caption: input.caption,
      hashtags: input.hashtags,
      perPlatformCaption: input.perPlatformCaption,
      platforms: input.platforms,
      videoUrl: input.videoUrl,
      videoPathname: input.videoPathname,
      videoSizeBytes: input.videoSizeBytes,
      videoDurationSec: input.videoDurationSec,
      aspectRatio: input.aspectRatio,
      thumbnailUrl: input.thumbnailUrl,
      scheduledAt: scheduledIso,
      timezone: input.timezone,
      addShortsTag: input.addShortsTag,
      youtubePrivacy: input.youtubePrivacy,
      status: input.videoUrl ? (input.publishNow ? "uploading" : "scheduled") : "draft",
      results: input.platforms.map((platform) => ({
        platform,
        status: input.videoUrl ? (input.publishNow ? "uploading" : "scheduled") : "draft",
      })),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await addScheduledPost(post);

    if (input.publishNow && post.videoUrl) {
      const finished = await publishPostNow(post);
      return NextResponse.json({ post: finished }, { status: 201 });
    }

    // Schedule YouTube natively via Google publishAt when scheduling in the future
    const isFuture = new Date(scheduledIso).getTime() > Date.now() + 60_000;
    if (isFuture && post.videoUrl && post.platforms.includes("youtube") && isYouTubeOAuthConfigured()) {
      const ytResult = await publishToYouTube(post);
      const nextResults = post.results.map((r) => (r.platform === "youtube" ? ytResult : r));
      const onlyYoutube = post.platforms.length === 1;
      const nextStatus = onlyYoutube
        ? ytResult.status === "published"
          ? "published"
          : "failed"
        : "scheduled";
      const updated = await updateScheduledPost(post.id, (cur) => ({
        ...cur,
        status: nextStatus,
        results: nextResults,
        updatedAt: new Date().toISOString(),
      }));
      return NextResponse.json({ post: updated || { ...post, status: nextStatus, results: nextResults } }, { status: 201 });
    }

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save scheduled post" },
      { status: 500 }
    );
  }
}
