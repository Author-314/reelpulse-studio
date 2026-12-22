export type Platform = "youtube" | "instagram" | "facebook";
export type PlatformFilter = "all" | Platform;
export type DateRangeKey = "7d" | "28d" | "90d" | "365d";

export type PublishStatus =
  | "scheduled"
  | "uploading"
  | "processing"
  | "published"
  | "partial"
  | "failed"
  | "draft";

export interface DailyMetricPoint {
  date: string; // YYYY-MM-DD
  label: string; // e.g. "Dec 12"
  youtube: number;
  instagram: number;
  facebook: number;
  total: number;
  watchHours: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  followersDelta: number;
  engagedViews: number;
}

export interface KpiSummary {
  totalViews: number;
  totalViewsDelta: number; // percent vs previous period
  engagedViews: number;
  engagedViewsDelta: number;
  watchTimeHours: number;
  watchTimeHoursDelta: number;
  followersNet: number;
  followersTotal: number;
  followersDelta: number;
  stayedToWatchPct: number; // YT Shorts "Viewed vs Swiped away"
  stayedToWatchDelta: number;
  avgViewDurationSec: number;
  avgViewPct: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  engagementRatePct: number;
  estimatedRevenueUsd: number | null;
}

export interface TrafficSourceItem {
  key: string;
  label: string;
  views: number;
  sharePct: number;
  avgDurationSec: number;
  color: string;
  platform: Platform;
  description: string;
}

export interface SearchTermItem {
  term: string;
  views: number;
  sharePct: number;
  trend: number;
  platform: Platform;
}

export interface RetentionPoint {
  secondPct: number; // 0..100
  label: string; // "0s", "5s", etc.
  retentionPct: number; // 0..120 (loops can exceed 100%)
  benchmarkPct: number;
}

export interface ContentItem {
  id: string;
  platform: Platform;
  title: string;
  publishedAt: string; // ISO
  durationSec: number;
  thumbnailGradient: [string, string];
  thumbnailUrl?: string;
  url: string;
  views: number;
  engagedViews: number;
  impressions: number; // "Shown in feed" for Shorts
  stayedToWatchPct: number; // hook rate
  swipedAwayPct: number;
  avgViewDurationSec: number;
  avgViewPct: number;
  watchTimeHours: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  replays: number;
  subscribersGained: number;
  topTrafficSource: string;
}

export interface RealtimeBucket {
  label: string;
  views: number;
  youtube: number;
  instagram: number;
  facebook: number;
}

export interface DemographicBucket {
  ageGroup: string;
  male: number;
  female: number;
  other: number;
}

export interface GeographyItem {
  country: string;
  code: string;
  views: number;
  sharePct: number;
  avgDurationSec: number;
}

export interface DeviceItem {
  device: string;
  sharePct: number;
  views: number;
  color: string;
}

export interface ActiveHourCell {
  day: number; // 0=Mon..6=Sun
  hour: number; // 0..23
  score: number; // 0..100
}

export interface PlatformConnectionInfo {
  platform: Platform;
  connected: boolean;
  mode: "live" | "demo";
  accountName: string;
  accountId: string;
  followers: number;
  totalViews: number;
  mediaCount: number;
  lastSyncedAt: string;
  notes?: string;
  error?: string;
  missingEnv: string[];
  delayNotice: string;
}

export interface UnifiedAnalyticsResponse {
  mode: "live" | "partial" | "demo";
  range: DateRangeKey;
  platform: PlatformFilter;
  generatedAt: string;
  channelId: string;
  connections: Record<Platform, PlatformConnectionInfo>;
  kpis: KpiSummary;
  platformTotals: Record<
    Platform,
    {
      views: number;
      engagedViews: number;
      watchHours: number;
      followers: number;
      followersNet: number;
      likes: number;
      comments: number;
      shares: number;
      saves: number;
      avgStayPct: number;
      avgDurationSec: number;
      engagementRate: number;
      uploadsCount: number;
    }
  >;
  timeline: DailyMetricPoint[];
  realtime48h: RealtimeBucket[];
  realtime60m: RealtimeBucket[];
  trafficSources: TrafficSourceItem[];
  searchTerms: SearchTermItem[];
  externalSources: SearchTermItem[];
  retentionCurve: RetentionPoint[];
  content: ContentItem[];
  audience: {
    newViewersPct: number;
    returningViewersPct: number;
    subscribedPct: number;
    unsubscribedPct: number;
    demographics: DemographicBucket[];
    geographies: GeographyItem[];
    devices: DeviceItem[];
    activeHours: ActiveHourCell[]; // 7*24
    bestSlot: { dayLabel: string; hourLabel: string; score: number };
  };
}

export interface PlatformPostResult {
  platform: Platform;
  status: PublishStatus;
  externalId?: string;
  externalUrl?: string;
  igCreationId?: string;
  error?: string;
  publishedAt?: string;
}

export interface ScheduledPost {
  id: string;
  title: string;
  caption: string;
  hashtags: string;
  perPlatformCaption?: Partial<Record<Platform, string>>;
  platforms: Platform[];
  videoUrl: string;
  videoPathname?: string;
  videoSizeBytes: number;
  videoDurationSec?: number;
  aspectRatio?: string;
  thumbnailUrl?: string;
  scheduledAt: string; // ISO UTC
  timezone: string; // e.g. "Asia/Kolkata"
  addShortsTag: boolean;
  youtubePrivacy: "public" | "unlisted" | "private";
  status: PublishStatus;
  results: PlatformPostResult[];
  createdAt: string;
  updatedAt: string;
}

export interface EnvDiagnostic {
  key: string;
  group: "youtube" | "meta" | "storage" | "security" | "cron";
  present: boolean;
  required: boolean;
  description: string;
}

export interface StatusResponse {
  channelId: string;
  blobConfigured: boolean;
  authEnabled: boolean;
  cronSecretConfigured: boolean;
  youtubeConfigured: boolean;
  instagramConfigured: boolean;
  facebookConfigured: boolean;
  envDiagnostics: EnvDiagnostic[];
  redirectUris: {
    youtube: string;
    meta: string;
  };
  scheduleInfo: {
    cadence: string;
    timezone: string;
    planNote: string;
  };
}
