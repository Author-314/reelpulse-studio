import { NextResponse } from "next/server";
import { isAuthenticated, isCronAuthorized } from "@/lib/auth";
import { processDueScheduledPosts } from "@/lib/publisher";

export const maxDuration = 60;

async function handleRun(request: Request) {
  const allowed = isCronAuthorized(request) || (await isAuthenticated());
  if (!allowed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const summary = await processDueScheduledPosts();
    return NextResponse.json({ ok: true, ...summary, executedAt: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scheduler run failed" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  return handleRun(request);
}

export async function GET(request: Request) {
  return handleRun(request);
}
