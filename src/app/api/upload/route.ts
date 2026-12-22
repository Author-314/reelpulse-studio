import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { isBlobConfigured } from "@/lib/config";

export async function POST(request: Request): Promise<NextResponse> {
  const unauth = await requireAuth();
  if (unauth) return unauth;
  if (!isBlobConfigured()) {
    return NextResponse.json(
      { error: "BLOB_READ_WRITE_TOKEN is not configured in this environment." },
      { status: 500 }
    );
  }
  try {
    const body = (await request.json()) as HandleUploadBody;
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ["video/mp4", "video/quicktime", "video/webm", "image/jpeg", "image/png"],
        maximumSizeInBytes: 300 * 1024 * 1024,
        addRandomSuffix: true,
        tokenPayload: JSON.stringify({ uploader: "creator" }),
      }),
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload token failed" },
      { status: 400 }
    );
  }
}
