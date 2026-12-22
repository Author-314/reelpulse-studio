import { NextResponse } from "next/server";
import {
  createOAuthState,
  isAuthenticated,
  OAUTH_STATE_COOKIE_CONFIG,
} from "@/lib/auth";
import { getAppConfig } from "@/lib/config";
import { getYouTubeAuthUrl } from "@/lib/youtube";

export async function GET(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const cfg = getAppConfig();
  if (!cfg.youtubeClientId) {
    return NextResponse.json(
      { error: "YOUTUBE_CLIENT_ID is not configured in Vercel environment variables yet." },
      { status: 400 }
    );
  }
  const origin = new URL(request.url).origin;
  const redirectUri = `${origin}/api/oauth/youtube/callback`;
  const state = createOAuthState();
  const url = getYouTubeAuthUrl(redirectUri, state);
  const res = NextResponse.redirect(url);
  res.cookies.set(OAUTH_STATE_COOKIE_CONFIG.name, state, {
    httpOnly: OAUTH_STATE_COOKIE_CONFIG.httpOnly,
    sameSite: OAUTH_STATE_COOKIE_CONFIG.sameSite,
    secure: OAUTH_STATE_COOKIE_CONFIG.secure,
    path: OAUTH_STATE_COOKIE_CONFIG.path,
    maxAge: OAUTH_STATE_COOKIE_CONFIG.maxAge,
  });
  return res;
}
