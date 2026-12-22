import { NextResponse } from "next/server";
import {
  createSessionToken,
  isAuthEnabled,
  isAuthenticated,
  SESSION_COOKIE_CONFIG,
  verifyPassword,
} from "@/lib/auth";

export async function GET() {
  return NextResponse.json({ authEnabled: isAuthEnabled(), authenticated: await isAuthenticated() });
}

export async function POST(request: Request) {
  if (!isAuthEnabled()) return NextResponse.json({ ok: true, authEnabled: false });
  try {
    const { password = "" } = (await request.json()) as { password?: string };
    if (!verifyPassword(String(password))) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_CONFIG.name, createSessionToken(), SESSION_COOKIE_CONFIG);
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
