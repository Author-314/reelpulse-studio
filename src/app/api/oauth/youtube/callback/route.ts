import { NextResponse } from "next/server";
import { exchangeYouTubeCode } from "@/lib/youtube";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) {
    return new NextResponse(
      `<!doctype html><html><body style="font-family:system-ui;background:#06090F;color:#F1F5F9;padding:40px">
        <h1 style="color:#FF3B5C">YouTube OAuth Failed</h1>
        <p>${error || "Missing authorization code."}</p>
        <a href="/accounts" style="color:#38BDF8">← Back to Accounts</a>
      </body></html>`,
      { headers: { "Content-Type": "text/html" }, status: 400 }
    );
  }

  const redirectUri = `${origin}/api/oauth/youtube/callback`;
  const exchanged = await exchangeYouTubeCode(code, redirectUri);

  if (exchanged.error || !exchanged.refreshToken) {
    return new NextResponse(
      `<!doctype html><html><body style="font-family:system-ui;background:#06090F;color:#F1F5F9;padding:40px">
        <h1 style="color:#FF3B5C">Token Exchange Error</h1>
        <p>${exchanged.error || "Google did not return a refresh_token. Try revoking app access in your Google Account and reconnect with prompt=consent."}</p>
        <a href="/accounts" style="color:#38BDF8">← Back to Accounts</a>
      </body></html>`,
      { headers: { "Content-Type": "text/html" }, status: 400 }
    );
  }

  const safeToken = exchanged.refreshToken.replace(/[<>&"']/g, "");
  return new NextResponse(
    `<!doctype html><html><body style="font-family:system-ui;background:#06090F;color:#F1F5F9;padding:40px;max-width:720px;margin:0 auto">
      <div style="border:1px solid rgba(16,185,129,.35);background:rgba(16,185,129,.08);padding:24px;border-radius:16px">
        <h1 style="margin:0 0 8px;color:#10B981">YouTube Connected!</h1>
        <p style="color:#94A3B8;line-height:1.5">Copy this refresh token and save it as <code style="color:#F1F5F9">YOUTUBE_REFRESH_TOKEN</code> in your Vercel Project → Settings → Environment Variables, then redeploy.</p>
        <pre style="background:#0B1220;padding:14px;border-radius:10px;overflow-x:auto;border:1px solid rgba(255,255,255,.1);color:#38BDF8;font-size:13px">${safeToken}</pre>
        <p style="font-size:12px;color:#64748B">Keep this private. This page is not cached and the token is never saved in the URL.</p>
        <a href="/accounts" style="display:inline-block;margin-top:12px;padding:10px 18px;background:#FF3B5C;color:white;border-radius:10px;text-decoration:none;font-weight:600">Return to ReelPulse Studio</a>
      </div>
    </body></html>`,
    { headers: { "Content-Type": "text/html", "Cache-Control": "no-store" } }
  );
}
