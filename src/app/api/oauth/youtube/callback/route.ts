import { NextResponse } from "next/server";
import {
  isAuthenticated,
  OAUTH_STATE_COOKIE_CONFIG,
  verifyOAuthState,
} from "@/lib/auth";
import { exchangeYouTubeCode } from "@/lib/youtube";

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function htmlError(title: string, message: string, status = 400): NextResponse {
  const res = new NextResponse(
    `<!doctype html><html><body style="font-family:system-ui;background:#06090F;color:#F1F5F9;padding:40px">
      <h1 style="color:#FF3B5C">${escapeHtml(title)}</h1>
      <p>${escapeHtml(message)}</p>
      <a href="/accounts" style="color:#38BDF8">← Back to Accounts</a>
    </body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }, status }
  );
  res.cookies.set(OAUTH_STATE_COOKIE_CONFIG.name, "", { path: "/", maxAge: 0 });
  return res;
}

export async function GET(request: Request) {
  if (!(await isAuthenticated())) {
    return htmlError("Unauthorized", "Please sign in to ReelPulse Studio first.", 401);
  }

  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const state = searchParams.get("state");

  if (!(await verifyOAuthState(state))) {
    return htmlError(
      "Invalid OAuth State",
      "OAuth state check failed or expired. Start again from Accounts.",
      400
    );
  }

  if (error || !code) {
    return htmlError("YouTube OAuth Failed", error || "Missing authorization code.", 400);
  }

  const redirectUri = `${origin}/api/oauth/youtube/callback`;
  const exchanged = await exchangeYouTubeCode(code, redirectUri);

  if (exchanged.error || !exchanged.refreshToken) {
    return htmlError(
      "Token Exchange Error",
      exchanged.error ||
        "Google did not return a refresh_token. Try revoking app access in your Google Account and reconnect with prompt=consent.",
      400
    );
  }

  const safeToken = escapeHtml(exchanged.refreshToken);
  const res = new NextResponse(
    `<!doctype html><html><body style="font-family:system-ui;background:#06090F;color:#F1F5F9;padding:40px;max-width:720px;margin:0 auto">
      <div style="border:1px solid rgba(16,185,129,.35);background:rgba(16,185,129,.08);padding:24px;border-radius:16px">
        <h1 style="margin:0 0 8px;color:#10B981">YouTube Connected!</h1>
        <p style="color:#94A3B8;line-height:1.5">Copy this refresh token and save it as <code style="color:#F1F5F9">YOUTUBE_REFRESH_TOKEN</code> in your Vercel Project → Settings → Environment Variables, then redeploy.</p>
        <pre style="background:#0B1220;padding:14px;border-radius:10px;overflow-x:auto;border:1px solid rgba(255,255,255,.1);color:#38BDF8;font-size:13px">${safeToken}</pre>
        <p style="font-size:12px;color:#64748B">Keep this private. This page is not cached and the token is never saved in the URL.</p>
        <a href="/accounts" style="display:inline-block;margin-top:12px;padding:10px 18px;background:#FF3B5C;color:white;border-radius:10px;text-decoration:none;font-weight:600">Return to ReelPulse Studio</a>
      </div>
    </body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
  );
  res.cookies.set(OAUTH_STATE_COOKIE_CONFIG.name, "", { path: "/", maxAge: 0 });
  return res;
}
