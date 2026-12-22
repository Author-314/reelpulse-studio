import { NextResponse } from "next/server";
import {
  createSessionToken,
  isAuthEnabled,
  isAuthenticated,
  SESSION_COOKIE_CONFIG,
  verifyPassword,
} from "@/lib/auth";

export async function GET() {
  const enabled = isAuthEnabled();
  const authed = await isAuthenticated();
  return NextResponse.json({ authEnabled: enabled, authenticated: authed });
}

export async function POST(request: Request) {
  if (!isAuthEnabled()) {
    return NextResponse.json({ ok: true, authEnabled: false });
  }
  try {
    const body = (await request.json()) as { password?: string };
    const password = String(body.password || "");
    if (!verifyPassword(password)) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }
    const token = createSessionToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_CONFIG.name, token, {
      httpOnly: SESSION_COOKIE_CONFIG.httpOnly,
      sameSite: SESSION_COOKIE_CONFIG.sameSite,
      secure: SESSION_COOKIE_CONFIG.secure,
      path: SESSION_COOKIE_CONFIG.path,
      maxAge: SESSION_COOKIE_CONFIG.maxAge,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_CONFIG.name, "", { path: "/", maxAge: 0 });
  return res;
}
