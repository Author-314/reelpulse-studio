import { NextResponse } from "next/server";
import { isPublishAuthorized } from "@/lib/auth";
import { processDueScheduledPosts } from "@/lib/publisher";

export const maxDuration = 60;

async function handleRun(request: Request) {
  if (!(await isPublishAuthorized(request))) {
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

export const POST = handleRun;
export const GET = handleRun;
