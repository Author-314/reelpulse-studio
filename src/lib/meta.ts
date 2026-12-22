import {
  getAppConfig,
  isAllowedBlobUrl,
  isFacebookConfigured,
  isInstagramConfigured,
} from "./config";
import type { ContentItem, PlatformPostResult, ScheduledPost } from "./types";

function graphBase(): string {
  return `https://graph.facebook.com/${getAppConfig().metaGraphVersion}`;
}

export interface InstagramLiveBundle {
  accountName: string;
  accountId: string;
  followers: number;
  mediaCount: number;
  totalViews: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  avgWatchSec: number;
  content: ContentItem[];
  error?: string;
}

export interface FacebookLiveBundle {
  accountName: string;
  accountId: string;
  followers: number;
  mediaCount: number;
  totalViews: number;
  likes: number;
  comments: number;
  shares: number;
  content: ContentItem[];
  error?: string;
}

export async function fetchInstagramLiveBundle(): Promise<InstagramLiveBundle | null> {
  if (!isInstagramConfigured()) return null;
  const { metaAccessToken, igUserId } = getAppConfig();
  const base = graphBase();

  const profileRes = await fetch(
    `${base}/${igUserId}?fields=username,name,followers_count,media_count&access_token=${encodeURIComponent(
      metaAccessToken
    )}`,
    { cache: "no-store" }
  );
  const profile = await profileRes.json();
  if (!profileRes.ok || profile.error) {
    throw new Error(profile?.error?.message || "Instagram profile fetch failed");
  }

  const mediaRes = await fetch(
    `${base}/${igUserId}/media?fields=id,caption,media_type,media_product_type,permalink,thumbnail_url,timestamp,like_count,comments_count&limit=15&access_token=${encodeURIComponent(
      metaAccessToken
    )}`,
    { cache: "no-store" }
  );
  const mediaData = await mediaRes.json();
  const items = Array.isArray(mediaData?.data) ? mediaData.data : [];

  let totalViews = 0;
  let totalLikes = 0;
  let totalComments = 0;
  let totalShares = 0;
  let totalSaves = 0;
  let watchSum = 0;
  let watchCount = 0;

  const content: ContentItem[] = await Promise.all(
    items.map(async (m: Record<string, unknown>) => {
      const id = String(m.id);
      const likes = Number(m.like_count || 0);
      const comments = Number(m.comments_count || 0);
      let views = 0;
      let reach = 0;
      let shares = 0;
      let saves = 0;
      let avgWatchMs = 0;

      try {
        const insRes = await fetch(
          `${base}/${id}/insights?metric=views,reach,shares,saved,ig_reels_avg_watch_time&access_token=${encodeURIComponent(
            metaAccessToken
          )}`,
          { cache: "no-store" }
        );
        const insData = await insRes.json();
        for (const metric of insData?.data || []) {
          const val = Number(metric?.values?.[0]?.value || 0);
          if (metric.name === "views") views = val;
          if (metric.name === "reach") reach = val;
          if (metric.name === "shares") shares = val;
          if (metric.name === "saved") saves = val;
          if (metric.name === "ig_reels_avg_watch_time") avgWatchMs = val;
        }
      } catch {
        // Skip insight error for older media types
      }

      totalViews += views;
      totalLikes += likes;
      totalComments += comments;
      totalShares += shares;
      totalSaves += saves;
      if (avgWatchMs > 0) {
        watchSum += avgWatchMs / 1000;
        watchCount++;
      }

      return {
        id,
        platform: "instagram",
        title: String(m.caption || "Instagram Reel").slice(0, 72),
        publishedAt: String(m.timestamp || new Date().toISOString()),
        durationSec: 30,
        thumbnailGradient: ["#431407", "#F97316"],
        thumbnailUrl: m.thumbnail_url ? String(m.thumbnail_url) : undefined,
        url: String(m.permalink || "https://instagram.com"),
        views,
        engagedViews: reach || views,
        impressions: reach || views,
        stayedToWatchPct: 0,
        swipedAwayPct: 0,
        avgViewDurationSec: Math.round(avgWatchMs / 1000),
        avgViewPct: 0,
        watchTimeHours: Number(((views * (avgWatchMs / 1000)) / 3600).toFixed(1)),
        likes,
        comments,
        shares,
        saves,
        replays: 0,
        subscribersGained: 0,
        topTrafficSource: "IG Reels Tab",
      };
    })
  );

  return {
    accountName: profile.username ? `@${profile.username}` : profile.name || "Instagram Creator",
    accountId: String(profile.id || igUserId),
    followers: Number(profile.followers_count || 0),
    mediaCount: Number(profile.media_count || content.length),
    totalViews,
    likes: totalLikes,
    comments: totalComments,
    shares: totalShares,
    saves: totalSaves,
    avgWatchSec: watchCount > 0 ? Math.round(watchSum / watchCount) : 0,
    content,
  };
}

export async function fetchFacebookLiveBundle(): Promise<FacebookLiveBundle | null> {
  if (!isFacebookConfigured()) return null;
  const { fbPageAccessToken, fbPageId } = getAppConfig();
  const base = graphBase();

  const pageRes = await fetch(
    `${base}/${fbPageId}?fields=name,followers_count,fan_count&access_token=${encodeURIComponent(
      fbPageAccessToken
    )}`,
    { cache: "no-store" }
  );
  const page = await pageRes.json();
  if (!pageRes.ok || page.error) {
    throw new Error(page?.error?.message || "Facebook Page fetch failed");
  }

  const reelsRes = await fetch(
    `${base}/${fbPageId}/video_reels?fields=id,description,created_time,permalink_url,length,likes.summary(true),comments.summary(true),views&limit=15&access_token=${encodeURIComponent(
      fbPageAccessToken
    )}`,
    { cache: "no-store" }
  );
  const reelsData = await reelsRes.json();
  const items = Array.isArray(reelsData?.data) ? reelsData.data : [];

  let totalViews = 0;
  let totalLikes = 0;
  let totalComments = 0;
  const content: ContentItem[] = items.map((r: Record<string, unknown>) => {
    const views = Number(r.views || 0);
    const likesObj = r.likes as { summary?: { total_count?: number } } | undefined;
    const commentsObj = r.comments as { summary?: { total_count?: number } } | undefined;
    const likes = Number(likesObj?.summary?.total_count || 0);
    const comments = Number(commentsObj?.summary?.total_count || 0);
    totalViews += views;
    totalLikes += likes;
    totalComments += comments;
    const permalink = r.permalink_url ? String(r.permalink_url) : "";
    return {
      id: String(r.id),
      platform: "facebook",
      title: String(r.description || "Facebook Reel").slice(0, 72),
      publishedAt: String(r.created_time || new Date().toISOString()),
      durationSec: Math.round(Number(r.length || 30)),
      thumbnailGradient: ["#082F49", "#38BDF8"],
      url: permalink.startsWith("http") ? permalink : `https://facebook.com${permalink}`,
      views,
      engagedViews: views,
      impressions: views,
      stayedToWatchPct: 0,
      swipedAwayPct: 0,
      avgViewDurationSec: 0,
      avgViewPct: 0,
      watchTimeHours: 0,
      likes,
      comments,
      shares: 0,
      saves: 0,
      replays: 0,
      subscribersGained: 0,
      topTrafficSource: "FB Reels Feed",
    };
  });

  return {
    accountName: page.name || "Facebook Page",
    accountId: String(page.id || fbPageId),
    followers: Number(page.followers_count || page.fan_count || 0),
    mediaCount: content.length,
    totalViews,
    likes: totalLikes,
    comments: totalComments,
    shares: 0,
    content,
  };
}

export async function publishToInstagram(
  post: ScheduledPost,
  existingCreationId?: string
): Promise<PlatformPostResult> {
  if (!isInstagramConfigured()) {
    return {
      platform: "instagram",
      status: "failed",
      error: "Instagram Graph API not configured (missing META_ACCESS_TOKEN or IG_USER_ID).",
    };
  }
  if (!post.videoUrl || !isAllowedBlobUrl(post.videoUrl)) {
    return {
      platform: "instagram",
      status: "failed",
      error: "Instagram requires a valid Vercel Blob HTTPS video URL.",
    };
  }

  try {
    const { metaAccessToken, igUserId } = getAppConfig();
    const base = graphBase();
    let creationId = existingCreationId;

    if (!creationId) {
      const caption = [post.perPlatformCaption?.instagram || post.caption, post.hashtags]
        .filter(Boolean)
        .join("\n\n");

      // Step 1: Create media container
      const createRes = await fetch(`${base}/${igUserId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          media_type: "REELS",
          video_url: post.videoUrl,
          caption,
          access_token: metaAccessToken,
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok || !createData.id) {
        throw new Error(createData?.error?.message || "Instagram container creation failed");
      }
      creationId = String(createData.id);
    }

    // Step 2: Bounded poll (~12s max) so serverless functions never time out;
    // if still processing, persist igCreationId and resume on the next cron tick.
    let ready = false;
    for (let attempt = 0; attempt < 4; attempt++) {
      if (attempt > 0 || !existingCreationId) {
        await new Promise((r) => setTimeout(r, 3000));
      }
      const statusRes = await fetch(
        `${base}/${creationId}?fields=status_code,status&access_token=${encodeURIComponent(
          metaAccessToken
        )}`,
        { cache: "no-store" }
      );
      const statusData = await statusRes.json();
      if (statusData.status_code === "FINISHED") {
        ready = true;
        break;
      }
      if (statusData.status_code === "ERROR" || statusData.status_code === "EXPIRED") {
        throw new Error(
          statusData.status || "Instagram video encoding error (check H.264/AAC MP4 faststart)."
        );
      }
    }

    if (!ready) {
      return {
        platform: "instagram",
        status: "processing",
        externalId: creationId,
        igCreationId: creationId,
      };
    }

    // Step 3: Publish container
    const pubRes = await fetch(`${base}/${igUserId}/media_publish`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        creation_id: creationId,
        access_token: metaAccessToken,
      }),
    });
    const pubData = await pubRes.json();
    if (!pubRes.ok || !pubData.id) {
      throw new Error(pubData?.error?.message || "Instagram media_publish failed");
    }

    return {
      platform: "instagram",
      status: "published",
      externalId: String(pubData.id),
      externalUrl: "https://www.instagram.com/",
      publishedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      platform: "instagram",
      status: "failed",
      error: err instanceof Error ? err.message : "Unknown Instagram publish error",
    };
  }
}

export async function publishToFacebook(post: ScheduledPost): Promise<PlatformPostResult> {
  if (!isFacebookConfigured()) {
    return {
      platform: "facebook",
      status: "failed",
      error: "Facebook Graph API not configured (missing FB_PAGE_ID or Page token).",
    };
  }
  if (!post.videoUrl || !isAllowedBlobUrl(post.videoUrl)) {
    return {
      platform: "facebook",
      status: "failed",
      error: "Facebook requires a valid Vercel Blob HTTPS video URL.",
    };
  }

  try {
    const { fbPageAccessToken, fbPageId } = getAppConfig();
    const base = graphBase();
    const description = [post.perPlatformCaption?.facebook || post.caption, post.hashtags]
      .filter(Boolean)
      .join("\n\n");

    // Phase 1: Start resumable Reels session
    const startRes = await fetch(`${base}/${fbPageId}/video_reels`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        upload_phase: "start",
        access_token: fbPageAccessToken,
      }),
    });
    const startData = await startRes.json();
    if (!startRes.ok || !startData.video_id || !startData.upload_url) {
      throw new Error(startData?.error?.message || "Facebook Reels upload session init failed");
    }

    // Phase 2: Upload via file_url header to rupload.facebook.com
    const uploadRes = await fetch(String(startData.upload_url), {
      method: "POST",
      headers: {
        Authorization: `OAuth ${fbPageAccessToken}`,
        file_url: post.videoUrl,
      },
    });
    const uploadData = await uploadRes.json();
    if (!uploadRes.ok || uploadData?.success === false) {
      throw new Error(uploadData?.error?.message || "Facebook rupload transfer failed");
    }

    // Phase 3: Finish & Publish
    const finishRes = await fetch(`${base}/${fbPageId}/video_reels`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        upload_phase: "finish",
        video_id: String(startData.video_id),
        video_state: "PUBLISHED",
        description,
        access_token: fbPageAccessToken,
      }),
    });
    const finishData = await finishRes.json();
    if (!finishRes.ok || finishData?.success === false) {
      throw new Error(finishData?.error?.message || "Facebook Reels finish/publish failed");
    }

    return {
      platform: "facebook",
      status: "published",
      externalId: String(startData.video_id),
      externalUrl: `https://www.facebook.com/reel/${startData.video_id}`,
      publishedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      platform: "facebook",
      status: "failed",
      error: err instanceof Error ? err.message : "Unknown Facebook publish error",
    };
  }
}

async function pingGraph(id: string, fields: string, token: string) {
  const res = await fetch(
    `${graphBase()}/${id}?fields=${fields}&access_token=${encodeURIComponent(token)}`,
    { cache: "no-store" }
  );
  const data = await res.json();
  if (!res.ok || data?.error) throw new Error(data?.error?.message || `Graph API error (${res.status})`);
  return data as { id?: string; username?: string; name?: string };
}

export async function testMetaConnection(): Promise<{
  instagram?: { ok: boolean; name?: string; id?: string; error?: string };
  facebook?: { ok: boolean; name?: string; id?: string; error?: string };
}> {
  const { metaAccessToken, igUserId, fbPageAccessToken, fbPageId } = getAppConfig();
  const out: {
    instagram?: { ok: boolean; name?: string; id?: string; error?: string };
    facebook?: { ok: boolean; name?: string; id?: string; error?: string };
  } = {};

  if (isInstagramConfigured()) {
    try {
      const d = await pingGraph(igUserId, "username,name", metaAccessToken);
      out.instagram = { ok: true, name: d.username ? `@${d.username}` : d.name, id: String(d.id || igUserId) };
    } catch (e) {
      out.instagram = { ok: false, error: e instanceof Error ? e.message : "Failed" };
    }
  }
  if (isFacebookConfigured()) {
    try {
      const d = await pingGraph(fbPageId, "name", fbPageAccessToken);
      out.facebook = { ok: true, name: d.name, id: String(d.id || fbPageId) };
    } catch (e) {
      out.facebook = { ok: false, error: e instanceof Error ? e.message : "Failed" };
    }
  }
  return out;
}
