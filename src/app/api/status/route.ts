import { NextResponse } from "next/server";
import { isAuthEnabled, requireAuth } from "@/lib/auth";
import {
  DEFAULT_TIMEZONE,
  getAppConfig,
  getEnvDiagnostics,
  isBlobConfigured,
  isFacebookConfigured,
  isInstagramConfigured,
  isYouTubeConfigured,
} from "@/lib/config";
import type { StatusResponse } from "@/lib/types";

export async function GET(request: Request) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const cfg = getAppConfig();
  const origin = new URL(request.url).origin;
  const payload: StatusResponse = {
    channelId: cfg.youtubeChannelId,
    blobConfigured: isBlobConfigured(),
    authEnabled: isAuthEnabled(),
    cronSecretConfigured: Boolean(cfg.cronSecret),
    youtubeConfigured: isYouTubeConfigured(),
    instagramConfigured: isInstagramConfigured(),
    facebookConfigured: isFacebookConfigured(),
    envDiagnostics: getEnvDiagnostics(),
    redirectUris: {
      youtube: `${origin}/api/oauth/youtube/callback`,
      meta: `${origin}/accounts`,
    },
    scheduleInfo: {
      cadence: "Every 15 minutes (Hobby max on Vercel Schedules)",
      timezone: DEFAULT_TIMEZONE,
      planNote:
        "YouTube schedules natively via Google publishAt. Instagram & Facebook fire via Vercel Schedules (*/15) or an optional external 1-min ping to /api/publish/due with CRON_SECRET.",
    },
  };
  return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
}
