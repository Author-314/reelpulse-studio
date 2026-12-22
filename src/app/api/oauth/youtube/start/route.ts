import { NextResponse } from "next/server";
import { getAppConfig } from "@/lib/config";
import { getYouTubeAuthUrl } from "@/lib/youtube";

export async function GET(request: Request) {
  const cfg = getAppConfig();
  if (!cfg.youtubeClientId) {
    return NextResponse.json(
      { error: "YOUTUBE_CLIENT_ID is not configured in Vercel environment variables yet." },
      { status: 400 }
    );
  }
  const origin = new URL(request.url).origin;
  const redirectUri = `${origin}/api/oauth/youtube/callback`;
  const url = getYouTubeAuthUrl(redirectUri);
  return NextResponse.redirect(url);
}
