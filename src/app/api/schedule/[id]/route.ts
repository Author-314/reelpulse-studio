import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { publishPostNow } from "@/lib/publisher";
import { deleteMediaBlob, deleteScheduledPost, readScheduleQueue, updateScheduledPost } from "@/lib/store";

export const maxDuration = 60;

const PatchScheduleSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  caption: z.string().max(2200).optional(),
  scheduledAt: z.string().refine((s) => !Number.isNaN(Date.parse(s)), "Invalid scheduledAt date").optional(),
  status: z.enum(["scheduled", "draft"]).optional(),
});

type RouteCtx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteCtx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = PatchScheduleSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload", details: parsed.error.flatten() }, { status: 400 });
  }
  const { id } = await params;
  const body = parsed.data;
  const updated = await updateScheduledPost(id, (cur) => ({
    ...cur,
    title: body.title ?? cur.title,
    caption: body.caption ?? cur.caption,
    scheduledAt: body.scheduledAt ? new Date(body.scheduledAt).toISOString() : cur.scheduledAt,
    status: body.status ?? cur.status,
    updatedAt: new Date().toISOString(),
  }));
  return updated
    ? NextResponse.json({ post: updated })
    : NextResponse.json({ error: "Post not found" }, { status: 404 });
}

export async function POST(_request: Request, { params }: RouteCtx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;
  const { id } = await params;
  const target = (await readScheduleQueue()).find((p) => p.id === id);
  if (!target) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (!target.videoUrl) {
    return NextResponse.json({ error: "Upload a video file first before publishing this draft." }, { status: 400 });
  }
  return NextResponse.json({ post: await publishPostNow(target) });
}

export async function DELETE(_request: Request, { params }: RouteCtx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;
  const { id } = await params;
  const { deleted, videoUrl } = await deleteScheduledPost(id);
  if (!deleted) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (videoUrl) await deleteMediaBlob(videoUrl);
  return NextResponse.json({ ok: true });
}
