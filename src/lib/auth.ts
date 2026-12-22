import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAppConfig } from "./config";

const COOKIE_NAME = "reelpulse_session";
const OAUTH_STATE_COOKIE = "reelpulse_oauth_state";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 14;
const OAUTH_STATE_MAX_AGE_SECONDS = 60 * 10;

const baseCookie = (name: string, maxAge: number) => ({
  name,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge,
});

export const SESSION_COOKIE_CONFIG = baseCookie(COOKIE_NAME, MAX_AGE_SECONDS);
export const OAUTH_STATE_COOKIE_CONFIG = baseCookie(OAUTH_STATE_COOKIE, OAUTH_STATE_MAX_AGE_SECONDS);

const signPayload = (payload: string, secret: string) =>
  crypto.createHmac("sha256", secret).update(payload).digest("base64url");

function timingSafeEqualStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

export const isAuthEnabled = () => Boolean(getAppConfig().dashboardPassword);

export function createSessionToken(): string {
  const { sessionSecret } = getAppConfig();
  const payload = Buffer.from(
    JSON.stringify({ sub: "creator", exp: Date.now() + MAX_AGE_SECONDS * 1000 })
  ).toString("base64url");
  return `${payload}.${signPayload(payload, sessionSecret || "local-dev-secret")}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = signPayload(payload, getAppConfig().sessionSecret || "local-dev-secret");
  if (!timingSafeEqualStr(sig, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return parsed?.sub === "creator" && typeof parsed?.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export const createOAuthState = () => crypto.randomBytes(24).toString("base64url");

export async function verifyOAuthState(candidate: string | null): Promise<boolean> {
  if (!candidate) return false;
  const expected = (await cookies()).get(OAUTH_STATE_COOKIE)?.value;
  return Boolean(expected && timingSafeEqualStr(candidate, expected));
}

export function verifyPassword(candidate: string): boolean {
  const { dashboardPassword } = getAppConfig();
  return !dashboardPassword || timingSafeEqualStr(candidate, dashboardPassword);
}

export async function isAuthenticated(): Promise<boolean> {
  if (!isAuthEnabled()) return true;
  return verifySessionToken((await cookies()).get(COOKIE_NAME)?.value);
}

export async function requireAuth(): Promise<NextResponse | null> {
  return (await isAuthenticated()) ? null : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function isCronAuthorized(request: Request): boolean {
  const { cronSecret } = getAppConfig();
  const authHeader = request.headers.get("authorization");
  return Boolean(cronSecret && authHeader && timingSafeEqualStr(authHeader, `Bearer ${cronSecret}`));
}

export async function isPublishAuthorized(request: Request): Promise<boolean> {
  if (isCronAuthorized(request)) return true;
  if (isAuthEnabled()) return isAuthenticated();
  // If CRON_SECRET is set without DASHBOARD_PASSWORD, require the cron secret instead of allowing open access
  return !getAppConfig().cronSecret;
}
