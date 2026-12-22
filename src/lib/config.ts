import type { EnvDiagnostic } from "./types";

export const DEFAULT_YOUTUBE_CHANNEL_ID = "UC8N33H8oVinOX8UnCdwYh4A";
export const DEFAULT_TIMEZONE = "Asia/Kolkata";

export function isAllowedBlobUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host.endsWith(".public.blob.vercel-storage.com") ||
      host.endsWith(".blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export function getAppConfig() {
  return {
    youtubeChannelId:
      process.env.YOUTUBE_CHANNEL_ID?.trim() || DEFAULT_YOUTUBE_CHANNEL_ID,
    youtubeClientId: process.env.YOUTUBE_CLIENT_ID?.trim() || "",
    youtubeClientSecret: process.env.YOUTUBE_CLIENT_SECRET?.trim() || "",
    youtubeRefreshToken: process.env.YOUTUBE_REFRESH_TOKEN?.trim() || "",
    youtubeApiKey: process.env.YOUTUBE_API_KEY?.trim() || "",
    metaAccessToken: process.env.META_ACCESS_TOKEN?.trim() || "",
    metaAppId: process.env.META_APP_ID?.trim() || "",
    metaAppSecret: process.env.META_APP_SECRET?.trim() || "",
    igUserId: process.env.IG_USER_ID?.trim() || "",
    fbPageId: process.env.FB_PAGE_ID?.trim() || "",
    fbPageAccessToken:
      process.env.FB_PAGE_ACCESS_TOKEN?.trim() ||
      process.env.META_ACCESS_TOKEN?.trim() ||
      "",
    metaGraphVersion: process.env.META_GRAPH_VERSION?.trim() || "v25.0",
    blobToken: process.env.BLOB_READ_WRITE_TOKEN?.trim() || "",
    dashboardPassword: process.env.DASHBOARD_PASSWORD?.trim() || "",
    sessionSecret:
      process.env.SESSION_SECRET?.trim() ||
      process.env.DASHBOARD_PASSWORD?.trim() ||
      "",
    cronSecret: process.env.CRON_SECRET?.trim() || "",
  };
}

export function isYouTubeOAuthConfigured(): boolean {
  const c = getAppConfig();
  return Boolean(c.youtubeClientId && c.youtubeClientSecret && c.youtubeRefreshToken);
}

export function isYouTubePublicConfigured(): boolean {
  const c = getAppConfig();
  return Boolean(c.youtubeApiKey && c.youtubeChannelId);
}

export function isYouTubeConfigured(): boolean {
  return isYouTubeOAuthConfigured() || isYouTubePublicConfigured();
}

export function isInstagramConfigured(): boolean {
  const c = getAppConfig();
  return Boolean(c.metaAccessToken && c.igUserId);
}

export function isFacebookConfigured(): boolean {
  const c = getAppConfig();
  return Boolean(c.fbPageAccessToken && c.fbPageId);
}

export function isBlobConfigured(): boolean {
  return Boolean(getAppConfig().blobToken);
}

export function getEnvDiagnostics(): EnvDiagnostic[] {
  const c = getAppConfig();
  return [
    {
      key: "YOUTUBE_CHANNEL_ID",
      group: "youtube",
      present: Boolean(process.env.YOUTUBE_CHANNEL_ID?.trim()),
      required: false,
      description: `Defaults to your channel (${DEFAULT_YOUTUBE_CHANNEL_ID})`,
    },
    {
      key: "YOUTUBE_CLIENT_ID",
      group: "youtube",
      present: Boolean(c.youtubeClientId),
      required: true,
      description: "Google Cloud OAuth 2.0 Web Client ID (for Analytics & Uploads)",
    },
    {
      key: "YOUTUBE_CLIENT_SECRET",
      group: "youtube",
      present: Boolean(c.youtubeClientSecret),
      required: true,
      description: "Google Cloud OAuth 2.0 Web Client Secret",
    },
    {
      key: "YOUTUBE_REFRESH_TOKEN",
      group: "youtube",
      present: Boolean(c.youtubeRefreshToken),
      required: true,
      description: "Generated via the Accounts tab OAuth button (offline access)",
    },
    {
      key: "YOUTUBE_API_KEY",
      group: "youtube",
      present: Boolean(c.youtubeApiKey),
      required: false,
      description: "Optional read-only key for instant public Shorts view counts",
    },
    {
      key: "META_ACCESS_TOKEN",
      group: "meta",
      present: Boolean(c.metaAccessToken),
      required: true,
      description: "Long-lived Meta User/System token for Instagram Creator Insights & publishing",
    },
    {
      key: "IG_USER_ID",
      group: "meta",
      present: Boolean(c.igUserId),
      required: true,
      description: "Instagram Professional (Creator/Business) account numeric ID",
    },
    {
      key: "FB_PAGE_ID",
      group: "meta",
      present: Boolean(c.fbPageId),
      required: true,
      description: "Facebook Page numeric ID (personal profiles are blocked by Meta API)",
    },
    {
      key: "FB_PAGE_ACCESS_TOKEN",
      group: "meta",
      present: Boolean(process.env.FB_PAGE_ACCESS_TOKEN?.trim()),
      required: false,
      description: "Page Access Token for Facebook Reels (falls back to META_ACCESS_TOKEN)",
    },
    {
      key: "BLOB_READ_WRITE_TOKEN",
      group: "storage",
      present: Boolean(c.blobToken),
      required: true,
      description: "Auto-connected Vercel Blob store for >4.5MB MP4 uploads & schedule queue",
    },
    {
      key: "DASHBOARD_PASSWORD",
      group: "security",
      present: Boolean(c.dashboardPassword),
      required: false,
      description: "Recommended single-creator login password before connecting live write tokens",
    },
    {
      key: "CRON_SECRET",
      group: "cron",
      present: Boolean(c.cronSecret),
      required: false,
      description: "Protects /api/publish/due when triggered by Vercel Schedules or external cron",
    },
  ];
}
