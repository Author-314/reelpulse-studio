import crypto from "crypto";
import { cookies } from "next/headers";
import { getAppConfig } from "./config";

const COOKIE_NAME = "reelpulse_session";
const OAUTH_STATE_COOKIE = "reelpulse_oauth_state";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days
const OAUTH_STATE_MAX_AGE_SECONDS = 60 * 10; // 10 minutes

function signPayload(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export function isAuthEnabled(): boolean {
  return Boolean(getAppConfig().dashboardPassword);
}

export function createSessionToken(): string {
  const { sessionSecret } = getAppConfig();
  const payload = Buffer.from(
    JSON.stringify({ sub: "creator", exp: Date.now() + MAX_AGE_SECONDS * 1000 })
  ).toString("base64url");
  const sig = signPayload(payload, sessionSecret || "local-dev-secret");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const { sessionSecret } = getAppConfig();
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = signPayload(payload, sessionSecret || "local-dev-secret");
  if (!timingSafeEqualStr(sig, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return parsed?.sub === "creator" && typeof parsed?.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function createOAuthState(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export async function verifyOAuthState(candidate: string | null): Promise<boolean> {
  if (!candidate) return false;
  const store = await cookies();
  const expected = store.get(OAUTH_STATE_COOKIE)?.value;
  if (!expected) return false;
  return timingSafeEqualStr(candidate, expected);
}

export function verifyPassword(candidate: string): boolean {
  const { dashboardPassword } = getAppConfig();
  if (!dashboardPassword) return true;
  return timingSafeEqualStr(candidate, dashboardPassword);
}

export async function isAuthenticated(): Promise<boolean> {
  if (!isAuthEnabled()) return true;
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function isCronAuthorized(request: Request): boolean {
  const { cronSecret } = getAppConfig();
  if (!cronSecret) return false;
  const authHeader = request.headers.get("authorization");
  if (!authHeader) return false;
  return timingSafeEqualStr(authHeader, `Bearer ${cronSecret}`);
}

export const SESSION_COOKIE_CONFIG = {
  name: COOKIE_NAME,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE_SECONDS,
};

export const OAUTH_STATE_COOKIE_CONFIG = {
  name: OAUTH_STATE_COOKIE,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: OAUTH_STATE_MAX_AGE_SECONDS,
};
