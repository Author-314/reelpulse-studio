import { NextResponse } from "next/server";
import { getUnifiedAnalytics } from "@/lib/aggregator";
import { isAuthenticated } from "@/lib/auth";
import type { DateRangeKey, PlatformFilter } from "@/lib/types";

const VALID_RANGES = new Set<DateRangeKey>(["7d", "28d", "90d", "365d"]);
const VALID_PLATFORMS = new Set<PlatformFilter>(["all", "youtube", "instagram", "facebook"]);

export async function GET(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const rawRange = (searchParams.get("range") || "28d") as DateRangeKey;
  const rawPlatform = (searchParams.get("platform") || "all") as PlatformFilter;

  const range: DateRangeKey = VALID_RANGES.has(rawRange) ? rawRange : "28d";
  const platform: PlatformFilter = VALID_PLATFORMS.has(rawPlatform) ? rawPlatform : "all";

  try {
    const data = await getUnifiedAnalytics(range, platform);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load analytics" },
      { status: 500 }
    );
  }
}
