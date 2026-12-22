import { NextResponse } from "next/server";
import { createOAuthState, OAUTH_STATE_COOKIE_CONFIG, requireAuth } from "@/lib/auth";
import { getAppConfig } from "@/lib/config";
import { getYouTubeAuthUrl } from "@/lib/youtube";

export async function GET(request: Request) {
  const unauth = await requireAuth();
  if (unauth) return unauth;
  if (!getAppConfig().youtubeClientId) {
    return NextResponse.json(
      { error: "YOUTUBE_CLIENT_ID is not configured in Vercel environment variables yet." },
      { status: 400 }
    );
  }
  const redirectUri = `${new URL(request.url).origin}/api/oauth/youtube/callback`;
  const state = createOAuthState();
  const res = NextResponse.redirect(getYouTubeAuthUrl(redirectUri, state));
  res.cookies.set(OAUTH_STATE_COOKIE_CONFIG.name, state, OAUTH_STATE_COOKIE_CONFIG);
  return res;
}
