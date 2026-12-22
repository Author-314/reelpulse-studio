import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthenticated } from "@/lib/auth";
import { publishPostNow } from "@/lib/publisher";
import {
  deleteMediaBlob,
  deleteScheduledPost,
  readScheduleQueue,
  updateScheduledPost,
} from "@/lib/store";

export const maxDuration = 60;

const PatchScheduleSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  caption: z.string().max(2200).optional(),
  scheduledAt: z
    .string()
    .refine((s) => !Number.isNaN(Date.parse(s)), "Invalid scheduledAt date")
    .optional(),
  status: z.enum(["scheduled", "draft"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = PatchScheduleSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const body = parsed.data;

  const updated = await updateScheduledPost(id, (cur) => ({
    ...cur,
    title: body.title ?? cur.title,
    caption: body.caption ?? cur.caption,
    scheduledAt: body.scheduledAt ? new Date(body.scheduledAt).toISOString() : cur.scheduledAt,
    status: body.status ?? cur.status,
    updatedAt: new Date().toISOString(),
  }));

  if (!updated) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  return NextResponse.json({ post: updated });
}

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const queue = await readScheduleQueue();
  const target = queue.find((p) => p.id === id);
  if (!target) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (!target.videoUrl) {
    return NextResponse.json(
      { error: "Upload a video file first before publishing this draft." },
      { status: 400 }
    );
  }
  const result = await publishPostNow(target);
  return NextResponse.json({ post: result });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const { deleted, videoUrl } = await deleteScheduledPost(id);
  if (!deleted) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (videoUrl) {
    await deleteMediaBlob(videoUrl);
  }
  return NextResponse.json({ ok: true });
}
