import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { DEFAULT_TIMEZONE, isAllowedBlobUrl, isYouTubeOAuthConfigured } from "@/lib/config";
import { publishPostNow } from "@/lib/publisher";
import { addScheduledPost, readScheduleQueue, updateScheduledPost } from "@/lib/store";
import type { ScheduledPost } from "@/lib/types";
import { publishToYouTube } from "@/lib/youtube";

export const maxDuration = 60;

const blobUrlField = z
  .string()
  .refine((u) => !u || isAllowedBlobUrl(u), "URL must be a valid Vercel Blob HTTPS URL");

const CreateScheduleSchema = z.object({
  title: z.string().min(1).max(120),
  caption: z.string().max(2200).default(""),
  hashtags: z.string().max(500).default(""),
  perPlatformCaption: z
    .object({ youtube: z.string().optional(), instagram: z.string().optional(), facebook: z.string().optional() })
    .optional(),
  platforms: z.array(z.enum(["youtube", "instagram", "facebook"])).min(1),
  videoUrl: blobUrlField.default(""),
  videoPathname: z.string().optional(),
  videoSizeBytes: z.number().nonnegative().default(0),
  videoDurationSec: z.number().nonnegative().optional(),
  aspectRatio: z.string().optional(),
  thumbnailUrl: blobUrlField.optional(),
  scheduledAt: z.string().refine((s) => !Number.isNaN(Date.parse(s)), "Invalid scheduledAt date"),
  timezone: z.string().default(DEFAULT_TIMEZONE),
  addShortsTag: z.boolean().default(true),
  youtubePrivacy: z.enum(["public", "unlisted", "private"]).default("public"),
  publishNow: z.boolean().default(false),
});

export async function GET() {
  const unauth = await requireAuth();
  if (unauth) return unauth;
  const posts = await readScheduleQueue();
  posts.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  return NextResponse.json({ posts }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  try {
    const parsed = CreateScheduleSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid schedule payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { publishNow, ...postFields } = parsed.data;
    const nowIso = new Date().toISOString();
    const scheduledIso = publishNow ? nowIso : new Date(postFields.scheduledAt).toISOString();
    const initialStatus = postFields.videoUrl ? (publishNow ? "uploading" : "scheduled") : "draft";

    const post: ScheduledPost = {
      id: `reel_${crypto.randomBytes(6).toString("hex")}`,
      ...postFields,
      scheduledAt: scheduledIso,
      status: initialStatus,
      results: postFields.platforms.map((platform) => ({ platform, status: initialStatus })),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await addScheduledPost(post);

    if (publishNow && post.videoUrl) {
      return NextResponse.json({ post: await publishPostNow(post) }, { status: 201 });
    }

    // Schedule YouTube natively via Google publishAt when scheduling in the future
    const isFuture = new Date(scheduledIso).getTime() > Date.now() + 60_000;
    if (isFuture && post.videoUrl && post.platforms.includes("youtube") && isYouTubeOAuthConfigured()) {
      const ytResult = await publishToYouTube(post);
      // Keep status "scheduled" (not "published") when Google accepted future publishAt
      const normalizedYt =
        ytResult.status === "published" ? { ...ytResult, status: "scheduled" as const } : ytResult;
      const nextResults = post.results.map((r) => (r.platform === "youtube" ? normalizedYt : r));
      const nextStatus =
        post.platforms.length === 1 && normalizedYt.status === "failed" ? "failed" : "scheduled";
      const updated = await updateScheduledPost(post.id, (cur) => ({
        ...cur,
        status: nextStatus,
        results: nextResults,
        updatedAt: new Date().toISOString(),
      }));
      return NextResponse.json(
        { post: updated || { ...post, status: nextStatus, results: nextResults } },
        { status: 201 }
      );
    }

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save scheduled post" },
      { status: 500 }
    );
  }
}
