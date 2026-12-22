import { publishToFacebook, publishToInstagram } from "./meta";
import { readScheduleQueue, updateScheduledPost } from "./store";
import type { PlatformPostResult, PublishStatus, ScheduledPost } from "./types";
import { publishToYouTube } from "./youtube";

function computePostStatus(results: PlatformPostResult[]): PublishStatus {
  if (results.every((r) => r.status === "published")) return "published";
  if (results.some((r) => r.status === "processing")) return "processing";
  if (results.some((r) => r.status === "published")) return "partial";
  return "failed";
}

export async function publishPostNow(post: ScheduledPost): Promise<ScheduledPost> {
  await updateScheduledPost(post.id, (cur) => ({
    ...cur,
    status: "uploading",
    updatedAt: new Date().toISOString(),
  }));

  const existingByPlatform = new Map(post.results.map((r) => [r.platform, r]));

  const results: PlatformPostResult[] = await Promise.all(
    post.platforms.map(async (platform) => {
      const prev = existingByPlatform.get(platform);
      // Skip platforms that already succeeded (prevents duplicates on retry or native YT publishAt)
      if (prev?.status === "published") return prev;
      if (platform === "youtube" && prev?.externalId) {
        return { ...prev, status: "published", publishedAt: prev.publishedAt || new Date().toISOString() };
      }
      if (platform === "youtube") return publishToYouTube(post);
      if (platform === "instagram") {
        // Only resume an in-flight container; failed/expired attempts create a fresh container
        const resumeId = prev?.status === "processing" ? prev.igCreationId : undefined;
        return publishToInstagram(post, resumeId);
      }
      return publishToFacebook(post);
    })
  );

  const finalStatus = computePostStatus(results);

  const updated = await updateScheduledPost(post.id, (cur) => ({
    ...cur,
    status: finalStatus,
    results,
    updatedAt: new Date().toISOString(),
  }));

  return updated || { ...post, status: finalStatus, results };
}

export async function processDueScheduledPosts(): Promise<{
  checked: number;
  processed: number;
  results: Array<{ id: string; status: string }>;
}> {
  const queue = await readScheduleQueue();
  const now = Date.now();
  const due = queue.filter((p) => {
    if (!p.videoUrl) return false;
    if (p.status === "processing") return true;
    return p.status === "scheduled" && new Date(p.scheduledAt).getTime() <= now;
  });

  const summary: Array<{ id: string; status: string }> = [];
  for (const post of due) {
    const out = await publishPostNow(post);
    summary.push({ id: out.id, status: out.status });
  }

  return {
    checked: queue.length,
    processed: due.length,
    results: summary,
  };
}
