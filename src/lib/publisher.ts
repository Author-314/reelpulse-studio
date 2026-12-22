import { publishToFacebook, publishToInstagram } from "./meta";
import { readScheduleQueue, updateScheduledPost } from "./store";
import type { PlatformPostResult, ScheduledPost } from "./types";
import { publishToYouTube } from "./youtube";

export async function publishPostNow(post: ScheduledPost): Promise<ScheduledPost> {
  await updateScheduledPost(post.id, (cur) => ({
    ...cur,
    status: "uploading",
    updatedAt: new Date().toISOString(),
  }));

  const results: PlatformPostResult[] = await Promise.all(
    post.platforms.map(async (platform) => {
      if (platform === "youtube") return publishToYouTube(post);
      if (platform === "instagram") return publishToInstagram(post);
      return publishToFacebook(post);
    })
  );

  const allOk = results.every((r) => r.status === "published");
  const anyOk = results.some((r) => r.status === "published");
  const finalStatus = allOk ? "published" : anyOk ? "published" : "failed";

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
  const due = queue.filter(
    (p) =>
      p.status === "scheduled" &&
      new Date(p.scheduledAt).getTime() <= now &&
      Boolean(p.videoUrl)
  );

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
