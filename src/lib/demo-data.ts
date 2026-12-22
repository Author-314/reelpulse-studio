import { format, subDays } from "date-fns";
import type {
  ActiveHourCell,
  ContentItem,
  DailyMetricPoint,
  DateRangeKey,
  Platform,
  PlatformFilter,
  RealtimeBucket,
  RetentionPoint,
  SearchTermItem,
  TrafficSourceItem,
  UnifiedAnalyticsResponse,
} from "./types";
import { DEFAULT_YOUTUBE_CHANNEL_ID } from "./config";

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function rangeDays(range: DateRangeKey): number {
  switch (range) {
    case "7d":
      return 7;
    case "28d":
      return 28;
    case "90d":
      return 90;
    case "365d":
      return 120; // Aggregated daily bars for clean 3D rendering
  }
}

export function buildDemoTimeline(range: DateRangeKey): DailyMetricPoint[] {
  const days = rangeDays(range);
  const scaleFactor = range === "365d" ? 3.04 : 1;
  const rng = seededRandom(days * 137 + 42);
  const today = new Date();
  const points: DailyMetricPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const dt = subDays(today, range === "365d" ? Math.round(i * 3.04) : i);
    const wave = Math.sin((days - i) * 0.34) * 0.25 + 1;
    const spike = rng() > 0.87 ? 1.55 + rng() * 0.7 : 1;
    const weekendBoost = dt.getDay() === 0 || dt.getDay() === 6 ? 1.18 : 1;

    const yt = Math.round((18500 + rng() * 9800) * wave * spike * weekendBoost * scaleFactor);
    const ig = Math.round((12200 + rng() * 7600) * (wave * 0.96) * (rng() > 0.89 ? 1.65 : 1) * weekendBoost * scaleFactor);
    const fb = Math.round((6400 + rng() * 4400) * wave * (rng() > 0.9 ? 1.8 : 1) * scaleFactor);
    const total = yt + ig + fb;

    points.push({
      date: format(dt, "yyyy-MM-dd"),
      label: format(dt, days > 45 ? "MMM d" : "MMM d"),
      youtube: yt,
      instagram: ig,
      facebook: fb,
      total,
      watchHours: Number((total * (0.0085 + rng() * 0.0022)).toFixed(1)),
      likes: Math.round(total * (0.056 + rng() * 0.02)),
      comments: Math.round(total * (0.0038 + rng() * 0.0024)),
      shares: Math.round(total * (0.011 + rng() * 0.006)),
      saves: Math.round((ig + fb) * (0.017 + rng() * 0.009)),
      followersDelta: Math.round(total * (0.0046 + rng() * 0.002)),
      engagedViews: Math.round(yt * 0.64 + ig * 0.71 + fb * 0.58),
    });
  }

  return points;
}

export function buildDemoTrafficSources(totalViews: number): TrafficSourceItem[] {
  const ytShare = totalViews * 0.51;
  const igShare = totalViews * 0.31;
  const fbShare = totalViews * 0.18;

  const raw: Omit<TrafficSourceItem, "sharePct">[] = [
    {
      key: "SHORTS",
      label: "Shorts Feed",
      views: Math.round(ytShare * 0.68),
      avgDurationSec: 27,
      color: "#FF3B5C",
      platform: "youtube",
      description: "Swiping directly through YouTube Shorts vertical feed",
    },
    {
      key: "YT_SEARCH",
      label: "YouTube Search",
      views: Math.round(ytShare * 0.13),
      avgDurationSec: 34,
      color: "#FB7185",
      platform: "youtube",
      description: "Viewers finding your Shorts from keyword search",
    },
    {
      key: "BROWSE_FEATURES",
      label: "Browse Features",
      views: Math.round(ytShare * 0.09),
      avgDurationSec: 31,
      color: "#F43F5E",
      platform: "youtube",
      description: "Home feed, subscriptions & watch later shelves",
    },
    {
      key: "RELATED_VIDEO",
      label: "Suggested / Related",
      views: Math.round(ytShare * 0.06),
      avgDurationSec: 36,
      color: "#FDA4AF",
      platform: "youtube",
      description: "Recommended next to related videos & Shorts",
    },
    {
      key: "EXT_URL",
      label: "External & Links",
      views: Math.round(ytShare * 0.04),
      avgDurationSec: 29,
      color: "#E11D48",
      platform: "youtube",
      description: "WhatsApp, Telegram, Google Search & websites",
    },
    {
      key: "IG_REELS_TAB",
      label: "IG Reels Tab",
      views: Math.round(igShare * 0.56),
      avgDurationSec: 23,
      color: "#F97316",
      platform: "instagram",
      description: "Discovery inside Instagram's Reels vertical player",
    },
    {
      key: "IG_EXPLORE",
      label: "IG Explore & Feed",
      views: Math.round(igShare * 0.30),
      avgDurationSec: 21,
      color: "#FB923C",
      platform: "instagram",
      description: "Explore grid and follower Home feed distribution",
    },
    {
      key: "IG_PROFILE",
      label: "IG Profile & Shares",
      views: Math.round(igShare * 0.14),
      avgDurationSec: 28,
      color: "#FDBA74",
      platform: "instagram",
      description: "DM reshares and direct profile grid visits",
    },
    {
      key: "FB_REELS_FEED",
      label: "FB Reels Feed",
      views: Math.round(fbShare * 0.64),
      avgDurationSec: 19,
      color: "#38BDF8",
      platform: "facebook",
      description: "Algorithmic Reels discovery on Facebook mobile",
    },
    {
      key: "FB_PAGE_WATCH",
      label: "FB Page & Shares",
      views: Math.round(fbShare * 0.36),
      avgDurationSec: 24,
      color: "#7DD3FC",
      platform: "facebook",
      description: "Facebook Page timeline, Watch & user shares",
    },
  ];

  const sum = raw.reduce((acc, r) => acc + r.views, 0) || 1;
  return raw.map((item) => ({
    ...item,
    sharePct: Number(((item.views / sum) * 100).toFixed(1)),
  }));
}

export function buildDemoRetentionCurve(): RetentionPoint[] {
  const pts: RetentionPoint[] = [];
  for (let p = 0; p <= 100; p += 5) {
    const label = `${Math.round((p / 100) * 42)}s`;
    const retentionPct =
      p === 0
        ? 100
        : p === 5
        ? 91.4
        : p === 10
        ? 82.8
        : p === 15
        ? 78.2
        : p === 20
        ? 74.6
        : Number(
            Math.max(
              38,
              74.6 - (p - 20) * 0.41 + Math.sin(p * 0.28) * 2.2
            ).toFixed(1)
          );
    const benchmarkPct =
      p === 0
        ? 100
        : Number(Math.max(24, 96 * Math.exp(-p * 0.0155)).toFixed(1));
    pts.push({ secondPct: p, label, retentionPct, benchmarkPct });
  }
  return pts;
}

export function buildDemoContent(): ContentItem[] {
  const now = Date.now();
  const d = 86_400_000;
  return [
    {
      id: "demo-yt-1",
      platform: "youtube",
      title: "POV: You Finally Mastered Match-Cut Transitions in 30s",
      publishedAt: new Date(now - 2 * d).toISOString(),
      durationSec: 34,
      thumbnailGradient: ["#4C0519", "#FF3B5C"],
      url: "https://youtube.com/shorts",
      views: 148200,
      engagedViews: 96400,
      impressions: 214000,
      stayedToWatchPct: 78.4,
      swipedAwayPct: 21.6,
      avgViewDurationSec: 31,
      avgViewPct: 91.2,
      watchTimeHours: 1276,
      likes: 11240,
      comments: 428,
      shares: 2190,
      saves: 0,
      replays: 18400,
      subscribersGained: 1120,
      topTrafficSource: "Shorts Feed",
    },
    {
      id: "demo-ig-1",
      platform: "instagram",
      title: "Color Grading Preset That Turns Phone Clips Cinematic",
      publishedAt: new Date(now - 3 * d).toISOString(),
      durationSec: 28,
      thumbnailGradient: ["#431407", "#F97316"],
      url: "https://instagram.com/reels",
      views: 112450,
      engagedViews: 80900,
      impressions: 162000,
      stayedToWatchPct: 74.1,
      swipedAwayPct: 25.9,
      avgViewDurationSec: 25,
      avgViewPct: 89.3,
      watchTimeHours: 781,
      likes: 8940,
      comments: 319,
      shares: 3420,
      saves: 4180,
      replays: 16200,
      subscribersGained: 842,
      topTrafficSource: "IG Reels Tab",
    },
    {
      id: "demo-fb-1",
      platform: "facebook",
      title: "Behind The Scenes: One-Light Setup Under ₹1,500",
      publishedAt: new Date(now - 4 * d).toISOString(),
      durationSec: 46,
      thumbnailGradient: ["#082F49", "#38BDF8"],
      url: "https://facebook.com/reels",
      views: 84300,
      engagedViews: 50100,
      impressions: 129000,
      stayedToWatchPct: 66.8,
      swipedAwayPct: 33.2,
      avgViewDurationSec: 29,
      avgViewPct: 63.0,
      watchTimeHours: 679,
      likes: 5120,
      comments: 294,
      shares: 1840,
      saves: 1290,
      replays: 9200,
      subscribersGained: 430,
      topTrafficSource: "FB Reels Feed",
    },
    {
      id: "demo-yt-2",
      platform: "youtube",
      title: "3 Hook Formulas Getting 80%+ Stayed-to-Watch Right Now",
      publishedAt: new Date(now - 6 * d).toISOString(),
      durationSec: 52,
      thumbnailGradient: ["#3B0764", "#EC4899"],
      url: "https://youtube.com/shorts",
      views: 94600,
      engagedViews: 61800,
      impressions: 138000,
      stayedToWatchPct: 81.2,
      swipedAwayPct: 18.8,
      avgViewDurationSec: 41,
      avgViewPct: 78.8,
      watchTimeHours: 1077,
      likes: 7630,
      comments: 512,
      shares: 1920,
      saves: 0,
      replays: 11200,
      subscribersGained: 890,
      topTrafficSource: "YouTube Search",
    },
    {
      id: "demo-ig-2",
      platform: "instagram",
      title: "Why Your Audio Ruins Great Edits (Quick Fix)",
      publishedAt: new Date(now - 8 * d).toISOString(),
      durationSec: 39,
      thumbnailGradient: ["#7C2D12", "#EC4899"],
      url: "https://instagram.com/reels",
      views: 76800,
      engagedViews: 53400,
      impressions: 110400,
      stayedToWatchPct: 71.5,
      swipedAwayPct: 28.5,
      avgViewDurationSec: 27,
      avgViewPct: 69.2,
      watchTimeHours: 576,
      likes: 5410,
      comments: 205,
      shares: 2150,
      saves: 2940,
      replays: 8600,
      subscribersGained: 520,
      topTrafficSource: "IG Explore & Feed",
    },
    {
      id: "demo-yt-3",
      platform: "youtube",
      title: "Stop Exporting 4K Wrong — Exact Shorts Bitrate Settings",
      publishedAt: new Date(now - 11 * d).toISOString(),
      durationSec: 44,
      thumbnailGradient: ["#1E1B4B", "#FF3B5C"],
      url: "https://youtube.com/shorts",
      views: 68120,
      engagedViews: 44280,
      impressions: 104200,
      stayedToWatchPct: 73.6,
      swipedAwayPct: 26.4,
      avgViewDurationSec: 34,
      avgViewPct: 77.3,
      watchTimeHours: 643,
      likes: 4980,
      comments: 318,
      shares: 1410,
      saves: 0,
      replays: 7400,
      subscribersGained: 615,
      topTrafficSource: "Browse Features",
    },
    {
      id: "demo-fb-2",
      platform: "facebook",
      title: "Weekend Street Timelapse — Shot Handheld at Dusk",
      publishedAt: new Date(now - 13 * d).toISOString(),
      durationSec: 22,
      thumbnailGradient: ["#0C4A6E", "#14B8A6"],
      url: "https://facebook.com/reels",
      views: 52400,
      engagedViews: 33900,
      impressions: 81000,
      stayedToWatchPct: 69.2,
      swipedAwayPct: 30.8,
      avgViewDurationSec: 18,
      avgViewPct: 81.8,
      watchTimeHours: 262,
      likes: 3490,
      comments: 142,
      shares: 980,
      saves: 640,
      replays: 6100,
      subscribersGained: 280,
      topTrafficSource: "FB Page & Shares",
    },
  ];
}

export function buildDemoRealtime(count: number, unit: "h" | "m"): RealtimeBucket[] {
  const rng = seededRandom(unit === "h" ? 4801 : 6007);
  const items: RealtimeBucket[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const wave = Math.sin((count - i) * 0.45) * 0.35 + 1;
    const base = unit === "h" ? 1100 : 38;
    const yt = Math.round(base * (0.9 + rng() * 0.8) * wave);
    const ig = Math.round(base * (0.55 + rng() * 0.5) * wave);
    const fb = Math.round(base * (0.28 + rng() * 0.32) * wave);
    items.push({
      label: i === 0 ? "Now" : `-${i}${unit}`,
      views: yt + ig + fb,
      youtube: yt,
      instagram: ig,
      facebook: fb,
    });
  }
  return items;
}

export function buildDemoActiveHours(): ActiveHourCell[] {
  const cells: ActiveHourCell[] = [];
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      // Peak creator audience in IST: evenings 6pm-11pm + Sunday afternoon
      const evening = Math.exp(-Math.pow(hour - 20.5, 2) / 10);
      const lunch = Math.exp(-Math.pow(hour - 13, 2) / 7) * 0.55;
      const weekend = day >= 5 ? 0.22 : 0;
      const raw = (evening * 0.82 + lunch * 0.45 + weekend + Math.sin(day * 1.4 + hour * 0.6) * 0.08) * 100;
      cells.push({
        day,
        hour,
        score: Math.round(Math.max(6, Math.min(100, raw))),
      });
    }
  }
  return cells;
}

export function buildDemoAnalytics(
  range: DateRangeKey,
  platform: PlatformFilter
): UnifiedAnalyticsResponse {
  const timeline = buildDemoTimeline(range);
  const sum = (fn: (p: DailyMetricPoint) => number) =>
    timeline.reduce((acc, p) => acc + fn(p), 0);

  const ytViews = sum((p) => p.youtube);
  const igViews = sum((p) => p.instagram);
  const fbViews = sum((p) => p.facebook);
  const allViews = ytViews + igViews + fbViews;

  const selectedViews =
    platform === "all"
      ? allViews
      : platform === "youtube"
      ? ytViews
      : platform === "instagram"
      ? igViews
      : fbViews;

  const viewRatio = allViews > 0 ? selectedViews / allViews : 1;
  const totalWatchHours = Number((sum((p) => p.watchHours) * viewRatio).toFixed(1));
  const likes = Math.round(sum((p) => p.likes) * viewRatio);
  const comments = Math.round(sum((p) => p.comments) * viewRatio);
  const shares = Math.round(sum((p) => p.shares) * viewRatio);
  const saves =
    platform === "youtube" ? 0 : Math.round(sum((p) => p.saves) * (platform === "all" ? 1 : 0.62));
  const engagedViews = Math.round(sum((p) => p.engagedViews) * viewRatio);
  const followersNet = Math.round(sum((p) => p.followersDelta) * viewRatio);

  const allTraffic = buildDemoTrafficSources(allViews);
  const trafficSources =
    platform === "all"
      ? allTraffic
      : allTraffic
          .filter((t) => t.platform === platform)
          .map((t, _, arr) => {
            const s = arr.reduce((a, b) => a + b.views, 0) || 1;
            return { ...t, sharePct: Number(((t.views / s) * 100).toFixed(1)) };
          });

  const searchTerms: SearchTermItem[] = [
    { term: "match cut transition tutorial", views: Math.round(selectedViews * 0.042), sharePct: 24.8, trend: 18.4, platform: "youtube" },
    { term: "reel lighting setup cheap", views: Math.round(selectedViews * 0.031), sharePct: 18.2, trend: 11.2, platform: "youtube" },
    { term: "youtube shorts export settings", views: Math.round(selectedViews * 0.025), sharePct: 14.9, trend: 29.6, platform: "youtube" },
    { term: "how to edit viral hooks", views: Math.round(selectedViews * 0.019), sharePct: 11.3, trend: -3.1, platform: "instagram" },
    { term: "phone color grading lut", views: Math.round(selectedViews * 0.015), sharePct: 9.1, trend: 7.8, platform: "instagram" },
  ];

  const externalSources: SearchTermItem[] = [
    { term: "WhatsApp Shares", views: Math.round(selectedViews * 0.022), sharePct: 34.5, trend: 14.2, platform: "youtube" },
    { term: "Google Search", views: Math.round(selectedViews * 0.014), sharePct: 22.1, trend: 8.6, platform: "youtube" },
    { term: "Telegram Channels", views: Math.round(selectedViews * 0.010), sharePct: 16.4, trend: 21.0, platform: "instagram" },
    { term: "Instagram Bio Link", views: Math.round(selectedViews * 0.008), sharePct: 12.8, trend: 4.9, platform: "youtube" },
    { term: "Facebook Groups", views: Math.round(selectedViews * 0.006), sharePct: 9.2, trend: -1.4, platform: "facebook" },
  ];

  const allContent = buildDemoContent();
  const content =
    platform === "all" ? allContent : allContent.filter((c) => c.platform === platform);

  const activeHours = buildDemoActiveHours();
  const nowIso = new Date().toISOString();

  const platformTotals: UnifiedAnalyticsResponse["platformTotals"] = {
    youtube: {
      views: ytViews,
      engagedViews: Math.round(ytViews * 0.65),
      watchHours: Number((sum((p) => p.watchHours) * (ytViews / allViews)).toFixed(1)),
      followers: 42800,
      followersNet: Math.round(ytViews * 0.0052),
      likes: Math.round(ytViews * 0.068),
      comments: Math.round(ytViews * 0.0044),
      shares: Math.round(ytViews * 0.012),
      saves: 0,
      avgStayPct: 76.4,
      avgDurationSec: 32,
      engagementRate: 8.44,
      uploadsCount: range === "7d" ? 4 : range === "28d" ? 16 : range === "90d" ? 48 : 182,
    },
    instagram: {
      views: igViews,
      engagedViews: Math.round(igViews * 0.71),
      watchHours: Number((sum((p) => p.watchHours) * (igViews / allViews)).toFixed(1)),
      followers: 28640,
      followersNet: Math.round(igViews * 0.0046),
      likes: Math.round(igViews * 0.074),
      comments: Math.round(igViews * 0.0031),
      shares: Math.round(igViews * 0.022),
      saves: Math.round(igViews * 0.029),
      avgStayPct: 72.8,
      avgDurationSec: 25,
      engagementRate: 12.81,
      uploadsCount: range === "7d" ? 4 : range === "28d" ? 15 : range === "90d" ? 45 : 168,
    },
    facebook: {
      views: fbViews,
      engagedViews: Math.round(fbViews * 0.59),
      watchHours: Number((sum((p) => p.watchHours) * (fbViews / allViews)).toFixed(1)),
      followers: 15920,
      followersNet: Math.round(fbViews * 0.0032),
      likes: Math.round(fbViews * 0.051),
      comments: Math.round(fbViews * 0.0029),
      shares: Math.round(fbViews * 0.016),
      saves: Math.round(fbViews * 0.011),
      avgStayPct: 67.1,
      avgDurationSec: 21,
      engagementRate: 8.09,
      uploadsCount: range === "7d" ? 3 : range === "28d" ? 12 : range === "90d" ? 36 : 134,
    },
  };

  const followersTotal =
    platform === "all"
      ? 42800 + 28640 + 15920
      : platformTotals[platform].followers;

  const avgStayPct =
    platform === "all" ? 73.4 : platformTotals[platform].avgStayPct;

  const avgDurationSec =
    platform === "all" ? 27 : platformTotals[platform].avgDurationSec;

  const engagements = likes + comments + shares + saves;

  const connections: Record<Platform, UnifiedAnalyticsResponse["connections"][Platform]> = {
    youtube: {
      platform: "youtube",
      connected: false,
      mode: "demo",
      accountName: "Your YouTube Channel (Demo Preview)",
      accountId: DEFAULT_YOUTUBE_CHANNEL_ID,
      followers: platformTotals.youtube.followers,
      totalViews: ytViews,
      mediaCount: platformTotals.youtube.uploadsCount,
      lastSyncedAt: nowIso,
      missingEnv: ["YOUTUBE_CLIENT_ID", "YOUTUBE_CLIENT_SECRET", "YOUTUBE_REFRESH_TOKEN"],
      delayNotice: "Total views near real-time · Traffic sources lag 48–72h (Google API limit)",
    },
    instagram: {
      platform: "instagram",
      connected: false,
      mode: "demo",
      accountName: "@creator.reels (Demo Preview)",
      accountId: "IG_USER_ID",
      followers: platformTotals.instagram.followers,
      totalViews: igViews,
      mediaCount: platformTotals.instagram.uploadsCount,
      lastSyncedAt: nowIso,
      missingEnv: ["META_ACCESS_TOKEN", "IG_USER_ID"],
      delayNotice: "Likes/comments near real-time · Reels watch insights update every 1–3h",
    },
    facebook: {
      platform: "facebook",
      connected: false,
      mode: "demo",
      accountName: "Creator Facebook Page (Demo Preview)",
      accountId: "FB_PAGE_ID",
      followers: platformTotals.facebook.followers,
      totalViews: fbViews,
      mediaCount: platformTotals.facebook.uploadsCount,
      lastSyncedAt: nowIso,
      missingEnv: ["META_ACCESS_TOKEN", "FB_PAGE_ID"],
      delayNotice: "Page Reels insights update periodically · Max 30 API Reels / 24h",
    },
  };

  return {
    mode: "demo",
    range,
    platform,
    generatedAt: nowIso,
    channelId: DEFAULT_YOUTUBE_CHANNEL_ID,
    connections,
    kpis: {
      totalViews: selectedViews,
      totalViewsDelta: 24.6,
      engagedViews,
      engagedViewsDelta: 19.2,
      watchTimeHours: totalWatchHours,
      watchTimeHoursDelta: 16.8,
      followersNet,
      followersTotal,
      followersDelta: 12.4,
      stayedToWatchPct: avgStayPct,
      stayedToWatchDelta: 4.1,
      avgViewDurationSec: avgDurationSec,
      avgViewPct: 79.6,
      likes,
      comments,
      shares,
      saves,
      engagementRatePct: selectedViews > 0 ? Number(((engagements / selectedViews) * 100).toFixed(2)) : 0,
      estimatedRevenueUsd: null,
    },
    platformTotals,
    timeline,
    realtime48h: buildDemoRealtime(24, "h"),
    realtime60m: buildDemoRealtime(20, "m"),
    trafficSources,
    searchTerms,
    externalSources,
    retentionCurve: buildDemoRetentionCurve(),
    content,
    audience: {
      newViewersPct: 68.4,
      returningViewersPct: 31.6,
      subscribedPct: 26.2,
      unsubscribedPct: 73.8,
      demographics: [
        { ageGroup: "13–17", male: 8.2, female: 5.4, other: 0.4 },
        { ageGroup: "18–24", male: 26.4, female: 17.8, other: 0.9 },
        { ageGroup: "25–34", male: 18.6, female: 11.4, other: 0.6 },
        { ageGroup: "35–44", male: 5.1, female: 2.8, other: 0.2 },
        { ageGroup: "45+", male: 1.4, female: 0.8, other: 0.0 },
      ],
      geographies: [
        { country: "India", code: "IN", views: Math.round(selectedViews * 0.58), sharePct: 58.2, avgDurationSec: 28 },
        { country: "United States", code: "US", views: Math.round(selectedViews * 0.14), sharePct: 14.1, avgDurationSec: 31 },
        { country: "United Kingdom", code: "GB", views: Math.round(selectedViews * 0.07), sharePct: 6.8, avgDurationSec: 29 },
        { country: "Canada", code: "CA", views: Math.round(selectedViews * 0.05), sharePct: 5.2, avgDurationSec: 30 },
        { country: "Australia", code: "AU", views: Math.round(selectedViews * 0.04), sharePct: 4.1, avgDurationSec: 27 },
        { country: "Other", code: "WW", views: Math.round(selectedViews * 0.12), sharePct: 11.6, avgDurationSec: 24 },
      ],
      devices: [
        { device: "Mobile", sharePct: 86.4, views: Math.round(selectedViews * 0.864), color: "#FF3B5C" },
        { device: "TV", sharePct: 6.8, views: Math.round(selectedViews * 0.068), color: "#38BDF8" },
        { device: "Desktop", sharePct: 4.9, views: Math.round(selectedViews * 0.049), color: "#F97316" },
        { device: "Tablet", sharePct: 1.9, views: Math.round(selectedViews * 0.019), color: "#10B981" },
      ],
      activeHours,
      bestSlot: { dayLabel: "Sunday", hourLabel: "8:00 PM IST", score: 98 },
    },
  };
}
