import {
  getAppConfig,
  isFacebookConfigured,
  isInstagramConfigured,
  isYouTubeConfigured,
} from "./config";
import { buildDemoAnalytics } from "./demo-data";
import { fetchFacebookLiveBundle, fetchInstagramLiveBundle } from "./meta";
import type { DateRangeKey, Platform, PlatformFilter, UnifiedAnalyticsResponse } from "./types";
import { fetchYouTubeLiveBundle } from "./youtube";

export async function getUnifiedAnalytics(
  range: DateRangeKey,
  platform: PlatformFilter
): Promise<UnifiedAnalyticsResponse> {
  const base = buildDemoAnalytics(range, platform);
  const cfg = getAppConfig();
  base.channelId = cfg.youtubeChannelId;

  let liveCount = 0;
  const nowIso = new Date().toISOString();

  const [ytRes, igRes, fbRes] = await Promise.allSettled([
    isYouTubeConfigured() ? fetchYouTubeLiveBundle(range) : Promise.resolve(null),
    isInstagramConfigured() ? fetchInstagramLiveBundle() : Promise.resolve(null),
    isFacebookConfigured() ? fetchFacebookLiveBundle() : Promise.resolve(null),
  ]);

  if (ytRes.status === "fulfilled" && ytRes.value) {
    const yt = ytRes.value;
    liveCount++;
    const ytRangeViews = yt.dailyRows.reduce((s, r) => s + r.views, 0) || yt.content.reduce((s, c) => s + c.views, 0);
    const ytWatchHours = yt.dailyRows.reduce((s, r) => s + r.watchHours, 0);
    const ytLikes = yt.dailyRows.reduce((s, r) => s + r.likes, 0) || yt.content.reduce((s, c) => s + c.likes, 0);
    const ytComments = yt.dailyRows.reduce((s, r) => s + r.comments, 0) || yt.content.reduce((s, c) => s + c.comments, 0);
    const ytShares = yt.dailyRows.reduce((s, r) => s + r.shares, 0);
    const ytSubsNet = yt.dailyRows.reduce((s, r) => s + r.followersDelta, 0);

    base.connections.youtube = {
      platform: "youtube",
      connected: true,
      mode: "live",
      accountName: yt.accountName,
      accountId: yt.channelId,
      followers: yt.followers,
      totalViews: yt.totalChannelViews,
      mediaCount: yt.videoCount,
      lastSyncedAt: nowIso,
      missingEnv: yt.analyticsAvailable ? [] : ["YOUTUBE_REFRESH_TOKEN"],
      delayNotice: yt.analyticsAvailable
        ? "Views live from Data API v3 · Traffic sources from Analytics API (48–72h lag)"
        : "Connected via public API key · Connect OAuth for traffic sources & uploads",
    };

    base.platformTotals.youtube = {
      views: ytRangeViews,
      engagedViews: ytRangeViews,
      watchHours: Number(ytWatchHours.toFixed(1)),
      followers: yt.followers,
      followersNet: ytSubsNet,
      likes: ytLikes,
      comments: ytComments,
      shares: ytShares,
      saves: 0,
      avgStayPct: 0,
      avgDurationSec: yt.dailyRows.length
        ? Math.round(yt.dailyRows.reduce((a, b) => a + b.avgDurationSec, 0) / yt.dailyRows.length)
        : 0,
      engagementRate: ytRangeViews > 0 ? Number((((ytLikes + ytComments + ytShares) / ytRangeViews) * 100).toFixed(2)) : 0,
      uploadsCount: yt.videoCount,
    };

    if (yt.dailyRows.length) {
      const byDate = new Map(yt.dailyRows.map((d) => [d.date, d]));
      base.timeline = base.timeline.map((p) => {
        const hit = byDate.get(p.date);
        if (!hit) return p;
        const nextYt = hit.views;
        return {
          ...p,
          youtube: nextYt,
          total: nextYt + p.instagram + p.facebook,
        };
      });
    }

    if (yt.trafficSources.length) {
      base.trafficSources = [
        ...yt.trafficSources,
        ...base.trafficSources.filter((t) => t.platform !== "youtube"),
      ];
    }
    if (yt.geographies.length && (platform === "all" || platform === "youtube")) {
      base.audience.geographies = yt.geographies;
    }
    if (yt.devices.length && (platform === "all" || platform === "youtube")) {
      base.audience.devices = yt.devices;
    }
    if (yt.demographics.length && (platform === "all" || platform === "youtube")) {
      base.audience.demographics = yt.demographics;
    }
    if (yt.content.length) {
      base.content = [
        ...yt.content,
        ...base.content.filter((c) => c.platform !== "youtube"),
      ];
    }
  } else if (ytRes.status === "rejected") {
    base.connections.youtube.error =
      ytRes.reason instanceof Error ? ytRes.reason.message : "YouTube sync error";
  }

  if (igRes.status === "fulfilled" && igRes.value) {
    const ig = igRes.value;
    liveCount++;
    base.connections.instagram = {
      platform: "instagram",
      connected: true,
      mode: "live",
      accountName: ig.accountName,
      accountId: ig.accountId,
      followers: ig.followers,
      totalViews: ig.totalViews,
      mediaCount: ig.mediaCount,
      lastSyncedAt: nowIso,
      missingEnv: [],
      delayNotice: "Live Meta Graph API · Reels insights refresh every 1–3 hours",
    };
    base.platformTotals.instagram = {
      views: ig.totalViews,
      engagedViews: ig.totalViews,
      watchHours: Number(
        ig.content.reduce((a, c) => a + c.watchTimeHours, 0).toFixed(1)
      ),
      followers: ig.followers,
      followersNet: 0,
      likes: ig.likes,
      comments: ig.comments,
      shares: ig.shares,
      saves: ig.saves,
      avgStayPct: 0,
      avgDurationSec: ig.avgWatchSec,
      engagementRate:
        ig.totalViews > 0
          ? Number((((ig.likes + ig.comments + ig.shares + ig.saves) / ig.totalViews) * 100).toFixed(2))
          : 0,
      uploadsCount: ig.mediaCount,
    };
    if (ig.content.length) {
      base.content = [
        ...ig.content,
        ...base.content.filter((c) => c.platform !== "instagram"),
      ];
    }
  } else if (igRes.status === "rejected") {
    base.connections.instagram.error =
      igRes.reason instanceof Error ? igRes.reason.message : "Instagram sync error";
  }

  if (fbRes.status === "fulfilled" && fbRes.value) {
    const fb = fbRes.value;
    liveCount++;
    base.connections.facebook = {
      platform: "facebook",
      connected: true,
      mode: "live",
      accountName: fb.accountName,
      accountId: fb.accountId,
      followers: fb.followers,
      totalViews: fb.totalViews,
      mediaCount: fb.mediaCount,
      lastSyncedAt: nowIso,
      missingEnv: [],
      delayNotice: "Live Facebook Page Graph API · Max 30 API Reels / 24h",
    };
    base.platformTotals.facebook = {
      views: fb.totalViews,
      engagedViews: fb.totalViews,
      watchHours: 0,
      followers: fb.followers,
      followersNet: 0,
      likes: fb.likes,
      comments: fb.comments,
      shares: fb.shares,
      saves: 0,
      avgStayPct: 0,
      avgDurationSec: 0,
      engagementRate:
        fb.totalViews > 0
          ? Number((((fb.likes + fb.comments + fb.shares) / fb.totalViews) * 100).toFixed(2))
          : 0,
      uploadsCount: fb.mediaCount,
    };
    if (fb.content.length) {
      base.content = [
        ...fb.content,
        ...base.content.filter((c) => c.platform !== "facebook"),
      ];
    }
  } else if (fbRes.status === "rejected") {
    base.connections.facebook.error =
      fbRes.reason instanceof Error ? fbRes.reason.message : "Facebook sync error";
  }

  // Recompute headline KPIs if any platform is live
  if (liveCount > 0) {
    const selected: Platform[] =
      platform === "all" ? ["youtube", "instagram", "facebook"] : [platform];
    const views = selected.reduce((a, p) => a + base.platformTotals[p].views, 0);
    const likes = selected.reduce((a, p) => a + base.platformTotals[p].likes, 0);
    const comments = selected.reduce((a, p) => a + base.platformTotals[p].comments, 0);
    const shares = selected.reduce((a, p) => a + base.platformTotals[p].shares, 0);
    const saves = selected.reduce((a, p) => a + base.platformTotals[p].saves, 0);
    const followers = selected.reduce((a, p) => a + base.platformTotals[p].followers, 0);
    const watchHours = selected.reduce((a, p) => a + base.platformTotals[p].watchHours, 0);

    base.kpis.totalViews = views;
    base.kpis.likes = likes;
    base.kpis.comments = comments;
    base.kpis.shares = shares;
    base.kpis.saves = saves;
    base.kpis.followersTotal = followers;
    base.kpis.watchTimeHours = Number(watchHours.toFixed(1));
    base.kpis.engagementRatePct =
      views > 0 ? Number((((likes + comments + shares + saves) / views) * 100).toFixed(2)) : 0;

    if (platform !== "all") {
      base.content = base.content.filter((c) => c.platform === platform);
      base.trafficSources = base.trafficSources.filter((t) => t.platform === platform);
    }
  }

  base.mode = liveCount === 3 ? "live" : liveCount > 0 ? "partial" : "demo";
  base.content.sort((a, b) => b.views - a.views);
  return base;
}
