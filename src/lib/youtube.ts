import { format, subDays } from "date-fns";
import {
  getAppConfig,
  isAllowedBlobUrl,
  isYouTubeOAuthConfigured,
  isYouTubePublicConfigured,
} from "./config";
import type {
  ContentItem,
  DateRangeKey,
  DemographicBucket,
  DeviceItem,
  GeographyItem,
  PlatformPostResult,
  ScheduledPost,
  TrafficSourceItem,
} from "./types";

const YT_DATA_BASE = "https://www.googleapis.com/youtube/v3";
const YT_ANALYTICS_BASE = "https://youtubeanalytics.googleapis.com/v2";
const YT_UPLOAD_BASE = "https://www.googleapis.com/upload/youtube/v3/videos";

export const YOUTUBE_OAUTH_SCOPES = [
  "https://www.googleapis.com/auth/youtube.readonly",
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/yt-analytics.readonly",
];

function parseIsoDuration(iso: string | undefined): number {
  if (!iso) return 0;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  return (
    Number(match[1] || 0) * 3600 +
    Number(match[2] || 0) * 60 +
    Number(match[3] || 0)
  );
}

const TRAFFIC_LABEL_MAP: Record<string, { label: string; color: string; desc: string }> = {
  SHORTS: {
    label: "Shorts Feed",
    color: "#FF3B5C",
    desc: "Viewers scrolling the YouTube Shorts feed",
  },
  YT_SEARCH: {
    label: "YouTube Search",
    color: "#FB7185",
    desc: "Discovery from YouTube search queries",
  },
  SUBSCRIBER: {
    label: "Browse / Subs",
    color: "#F43F5E",
    desc: "Home feed, subscriptions & notifications",
  },
  RELATED_VIDEO: {
    label: "Suggested Videos",
    color: "#FDA4AF",
    desc: "Recommendations beside videos & Shorts",
  },
  EXT_URL: {
    label: "External Links",
    color: "#E11D48",
    desc: "Traffic from outside YouTube (WhatsApp, Google, etc.)",
  },
  YT_CHANNEL: {
    label: "Channel Page",
    color: "#BE123C",
    desc: "Direct visits from your channel profile",
  },
  SHORTS_CONTENT_LINKS: {
    label: "Related Short Link",
    color: "#FF6B85",
    desc: "Taps on the linked video chip in Shorts player",
  },
  PLAYLIST: {
    label: "Playlists",
    color: "#9F1239",
    desc: "Views originating from playlists",
  },
};

export function getYouTubeAuthUrl(redirectUri: string, state?: string): string {
  const { youtubeClientId } = getAppConfig();
  const params = new URLSearchParams({
    client_id: youtubeClientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: YOUTUBE_OAUTH_SCOPES.join(" "),
  });
  if (state) params.set("state", state);
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeYouTubeCode(code: string, redirectUri: string): Promise<{
  refreshToken?: string;
  accessToken?: string;
  error?: string;
}> {
  const { youtubeClientId, youtubeClientSecret } = getAppConfig();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: youtubeClientId,
      client_secret: youtubeClientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const data = await res.json();
  if (!res.ok) return { error: data.error_description || data.error || "OAuth exchange failed" };
  return { refreshToken: data.refresh_token, accessToken: data.access_token };
}

export async function getYouTubeAccessToken(): Promise<string> {
  const { youtubeClientId, youtubeClientSecret, youtubeRefreshToken } = getAppConfig();
  if (!youtubeClientId || !youtubeClientSecret || !youtubeRefreshToken) {
    throw new Error("YouTube OAuth environment variables are missing.");
  }
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: youtubeClientId,
      client_secret: youtubeClientSecret,
      refresh_token: youtubeRefreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || "Failed to refresh YouTube access token");
  }
  return data.access_token as string;
}

export interface YouTubeLiveBundle {
  accountName: string;
  channelId: string;
  followers: number;
  totalChannelViews: number;
  videoCount: number;
  dailyRows: Array<{
    date: string;
    views: number;
    engagedViews: number;
    watchHours: number;
    likes: number;
    comments: number;
    shares: number;
    followersDelta: number;
    avgDurationSec: number;
  }>;
  trafficSources: TrafficSourceItem[];
  geographies: GeographyItem[];
  devices: DeviceItem[];
  demographics: DemographicBucket[];
  content: ContentItem[];
  analyticsAvailable: boolean;
  error?: string;
}

function daysForRange(range: DateRangeKey): number {
  if (range === "7d") return 7;
  if (range === "28d") return 28;
  if (range === "90d") return 90;
  return 365;
}

export async function fetchYouTubeLiveBundle(range: DateRangeKey): Promise<YouTubeLiveBundle | null> {
  if (!isYouTubeOAuthConfigured() && !isYouTubePublicConfigured()) return null;

  const cfg = getAppConfig();
  const useOAuth = isYouTubeOAuthConfigured();
  const accessToken = useOAuth ? await getYouTubeAccessToken() : null;
  const authHeaders: Record<string, string> = accessToken
    ? { Authorization: `Bearer ${accessToken}` }
    : {};
  const keyParam = !accessToken && cfg.youtubeApiKey ? `&key=${encodeURIComponent(cfg.youtubeApiKey)}` : "";

  const chUrl = useOAuth
    ? `${YT_DATA_BASE}/channels?part=snippet,statistics,contentDetails&mine=true`
    : `${YT_DATA_BASE}/channels?part=snippet,statistics,contentDetails&id=${encodeURIComponent(cfg.youtubeChannelId)}${keyParam}`;

  const chRes = await fetch(chUrl, { headers: authHeaders, cache: "no-store" });
  const chData = await chRes.json();
  const ch = chData?.items?.[0];
  if (!ch) {
    throw new Error(chData?.error?.message || "YouTube channel not found.");
  }

  const uploadsPlaylistId = ch.contentDetails?.relatedPlaylists?.uploads;
  const content: ContentItem[] = [];

  if (uploadsPlaylistId) {
    const plUrl = `${YT_DATA_BASE}/playlistItems?part=contentDetails&maxResults=15&playlistId=${encodeURIComponent(
      uploadsPlaylistId
    )}${keyParam}`;
    const plRes = await fetch(plUrl, { headers: authHeaders, cache: "no-store" });
    const plData = await plRes.json();
    const ids: string[] = (plData?.items || [])
      .map((i: { contentDetails?: { videoId?: string } }) => i.contentDetails?.videoId)
      .filter(Boolean);

    if (ids.length > 0) {
      const vUrl = `${YT_DATA_BASE}/videos?part=snippet,statistics,contentDetails&id=${ids.join(",")}${keyParam}`;
      const vRes = await fetch(vUrl, { headers: authHeaders, cache: "no-store" });
      const vData = await vRes.json();
      for (const v of vData?.items || []) {
        const views = Number(v.statistics?.viewCount || 0);
        const likes = Number(v.statistics?.likeCount || 0);
        const comments = Number(v.statistics?.commentCount || 0);
        const dur = parseIsoDuration(v.contentDetails?.duration);
        content.push({
          id: v.id,
          platform: "youtube",
          title: v.snippet?.title || "Untitled",
          publishedAt: v.snippet?.publishedAt || new Date().toISOString(),
          durationSec: dur,
          thumbnailGradient: ["#4C0519", "#FF3B5C"],
          thumbnailUrl:
            v.snippet?.thumbnails?.maxres?.url ||
            v.snippet?.thumbnails?.high?.url ||
            v.snippet?.thumbnails?.medium?.url,
          url: dur <= 180 ? `https://youtube.com/shorts/${v.id}` : `https://youtube.com/watch?v=${v.id}`,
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
          topTrafficSource: "Shorts Feed",
        });
      }
    }
  }

  const bundle: YouTubeLiveBundle = {
    accountName: ch.snippet?.title || "YouTube Channel",
    channelId: ch.id || cfg.youtubeChannelId,
    followers: Number(ch.statistics?.subscriberCount || 0),
    totalChannelViews: Number(ch.statistics?.viewCount || 0),
    videoCount: Number(ch.statistics?.videoCount || 0),
    dailyRows: [],
    trafficSources: [],
    geographies: [],
    devices: [],
    demographics: [],
    content,
    analyticsAvailable: false,
  };

  if (!accessToken) return bundle;

  // Offset endDate by 2 days because YT Analytics API lags 48-72h
  const endDate = format(subDays(new Date(), 2), "yyyy-MM-dd");
  const startDate = format(subDays(new Date(), daysForRange(range) + 2), "yyyy-MM-dd");

  const queryAnalytics = async (params: Record<string, string>) => {
    const qs = new URLSearchParams({
      ids: "channel==MINE",
      startDate,
      endDate,
      ...params,
    });
    const r = await fetch(`${YT_ANALYTICS_BASE}/reports?${qs.toString()}`, {
      headers: authHeaders,
      cache: "no-store",
    });
    if (!r.ok) return null;
    return r.json();
  };

  try {
    const [daily, traffic, geo, device, demo] = await Promise.all([
      queryAnalytics({
        dimensions: "day",
        metrics:
          "views,estimatedMinutesWatched,averageViewDuration,likes,comments,shares,subscribersGained,subscribersLost",
        sort: "day",
      }),
      queryAnalytics({
        dimensions: "insightTrafficSourceType",
        metrics: "views,estimatedMinutesWatched,averageViewDuration",
        sort: "-views",
      }),
      queryAnalytics({
        dimensions: "country",
        metrics: "views,averageViewDuration",
        sort: "-views",
        maxResults: "6",
      }),
      queryAnalytics({
        dimensions: "deviceType",
        metrics: "views",
        sort: "-views",
      }),
      queryAnalytics({
        dimensions: "ageGroup,gender",
        metrics: "viewerPercentage",
      }),
    ]);

    if (daily?.rows?.length) {
      bundle.analyticsAvailable = true;
      bundle.dailyRows = daily.rows.map((r: (string | number)[]) => ({
        date: String(r[0]),
        views: Number(r[1] || 0),
        engagedViews: Number(r[1] || 0),
        watchHours: Number((Number(r[2] || 0) / 60).toFixed(2)),
        avgDurationSec: Number(r[3] || 0),
        likes: Number(r[4] || 0),
        comments: Number(r[5] || 0),
        shares: Number(r[6] || 0),
        followersDelta: Number(r[7] || 0) - Number(r[8] || 0),
      }));
    }

    if (traffic?.rows?.length) {
      const total = traffic.rows.reduce((a: number, r: (string | number)[]) => a + Number(r[1] || 0), 0) || 1;
      bundle.trafficSources = traffic.rows.slice(0, 7).map((r: (string | number)[]) => {
        const key = String(r[0]);
        const meta = TRAFFIC_LABEL_MAP[key] || {
          label: key.replaceAll("_", " "),
          color: "#FF3B5C",
          desc: "YouTube Analytics traffic source",
        };
        const views = Number(r[1] || 0);
        return {
          key,
          label: meta.label,
          views,
          sharePct: Number(((views / total) * 100).toFixed(1)),
          avgDurationSec: Math.round(Number(r[3] || 0)),
          color: meta.color,
          platform: "youtube",
          description: meta.desc,
        };
      });
    }

    if (geo?.rows?.length) {
      const total = geo.rows.reduce((a: number, r: (string | number)[]) => a + Number(r[1] || 0), 0) || 1;
      bundle.geographies = geo.rows.map((r: (string | number)[]) => {
        const code = String(r[0]);
        const views = Number(r[1] || 0);
        return {
          country: code,
          code,
          views,
          sharePct: Number(((views / total) * 100).toFixed(1)),
          avgDurationSec: Math.round(Number(r[2] || 0)),
        };
      });
    }

    if (device?.rows?.length) {
      const colors = ["#FF3B5C", "#38BDF8", "#F97316", "#10B981"];
      const total = device.rows.reduce((a: number, r: (string | number)[]) => a + Number(r[1] || 0), 0) || 1;
      bundle.devices = device.rows.slice(0, 4).map((r: (string | number)[], idx: number) => ({
        device: String(r[0]).replaceAll("_", " "),
        views: Number(r[1] || 0),
        sharePct: Number(((Number(r[1] || 0) / total) * 100).toFixed(1)),
        color: colors[idx % colors.length],
      }));
    }

    if (demo?.rows?.length) {
      const map = new Map<string, DemographicBucket>();
      for (const r of demo.rows as (string | number)[][]) {
        const age = String(r[0]).replace("age", "");
        const gender = String(r[1]).toLowerCase();
        const pct = Number(r[2] || 0);
        if (!map.has(age)) map.set(age, { ageGroup: age, male: 0, female: 0, other: 0 });
        const bucket = map.get(age)!;
        if (gender === "male") bucket.male += pct;
        else if (gender === "female") bucket.female += pct;
        else bucket.other += pct;
      }
      bundle.demographics = Array.from(map.values());
    }
  } catch (err) {
    bundle.error = err instanceof Error ? err.message : "Analytics fetch failed";
  }

  return bundle;
}

export async function publishToYouTube(post: ScheduledPost): Promise<PlatformPostResult> {
  if (!isYouTubeOAuthConfigured()) {
    return {
      platform: "youtube",
      status: "failed",
      error: "YouTube OAuth not configured (missing client ID, secret, or refresh token).",
    };
  }
  if (!post.videoUrl || !isAllowedBlobUrl(post.videoUrl)) {
    return {
      platform: "youtube",
      status: "failed",
      error: "Video URL must be a valid Vercel Blob HTTPS URL.",
    };
  }

  try {
    const accessToken = await getYouTubeAccessToken();
    const videoRes = await fetch(post.videoUrl);
    if (!videoRes.ok) throw new Error(`Failed to fetch video from Blob storage (${videoRes.status})`);

    const contentType = videoRes.headers.get("content-type") || "video/mp4";
    const headerLength = Number(videoRes.headers.get("content-length") || 0);
    const contentLength = headerLength > 0 ? headerLength : post.videoSizeBytes;

    const baseCaption = post.perPlatformCaption?.youtube || post.caption || "";
    const titleBase = post.title || baseCaption.slice(0, 80) || "New Short";
    const finalTitle =
      post.addShortsTag && !titleBase.toLowerCase().includes("#shorts")
        ? `${titleBase.slice(0, 91)} #shorts`
        : titleBase.slice(0, 100);
    const description = [baseCaption, post.hashtags, post.addShortsTag ? "#shorts" : ""]
      .filter(Boolean)
      .join("\n\n");

    const scheduleFuture = new Date(post.scheduledAt).getTime() > Date.now() + 60_000;
    const statusPayload: Record<string, string | boolean> = {
      privacyStatus: scheduleFuture ? "private" : post.youtubePrivacy || "public",
      selfDeclaredMadeForKids: false,
    };
    if (scheduleFuture) {
      statusPayload.publishAt = new Date(post.scheduledAt).toISOString();
    }

    const initHeaders: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": contentType,
    };
    if (contentLength > 0) {
      initHeaders["X-Upload-Content-Length"] = String(contentLength);
    }

    const initRes = await fetch(`${YT_UPLOAD_BASE}?uploadType=resumable&part=snippet,status`, {
      method: "POST",
      headers: initHeaders,
      body: JSON.stringify({
        snippet: {
          title: finalTitle,
          description,
          categoryId: "22",
        },
        status: statusPayload,
      }),
    });

    if (!initRes.ok) {
      const errText = await initRes.text();
      throw new Error(`YouTube upload init failed (${initRes.status}): ${errText.slice(0, 200)}`);
    }

    const uploadUrl = initRes.headers.get("location");
    if (!uploadUrl) throw new Error("YouTube did not return a resumable upload Location URL.");

    // Stream directly from Blob to YouTube to avoid buffering 300MB videos in serverless RAM
    const putHeaders: Record<string, string> = { "Content-Type": contentType };
    if (contentLength > 0) putHeaders["Content-Length"] = String(contentLength);

    const putInit: RequestInit & { duplex?: "half" } = videoRes.body
      ? { method: "PUT", headers: putHeaders, body: videoRes.body, duplex: "half" }
      : { method: "PUT", headers: putHeaders, body: await videoRes.arrayBuffer() };

    const putRes = await fetch(uploadUrl, putInit);
    const putData = await putRes.json();
    if (!putRes.ok || !putData.id) {
      throw new Error(putData?.error?.message || `YouTube video transfer failed (${putRes.status})`);
    }

    return {
      platform: "youtube",
      status: "published",
      externalId: putData.id,
      externalUrl: `https://youtube.com/shorts/${putData.id}`,
      publishedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      platform: "youtube",
      status: "failed",
      error: err instanceof Error ? err.message : "Unknown YouTube upload error",
    };
  }
}
