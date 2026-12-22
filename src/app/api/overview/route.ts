import { NextResponse } from "next/server";
import { getUnifiedAnalytics } from "@/lib/aggregator";
import { requireAuth } from "@/lib/auth";
import type { DateRangeKey, PlatformFilter } from "@/lib/types";

const VALID_RANGES = new Set<DateRangeKey>(["7d", "28d", "90d", "365d"]);
const VALID_PLATFORMS = new Set<PlatformFilter>(["all", "youtube", "instagram", "facebook"]);

export async function GET(request: Request) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { searchParams } = new URL(request.url);
  const rawRange = (searchParams.get("range") || "28d") as DateRangeKey;
  const rawPlatform = (searchParams.get("platform") || "all") as PlatformFilter;
  const range: DateRangeKey = VALID_RANGES.has(rawRange) ? rawRange : "28d";
  const platform: PlatformFilter = VALID_PLATFORMS.has(rawPlatform) ? rawPlatform : "all";

  try {
    return NextResponse.json(await getUnifiedAnalytics(range, platform), {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load analytics" },
      { status: 500 }
    );
  }
}
