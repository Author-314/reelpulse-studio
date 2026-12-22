import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { testMetaConnection } from "@/lib/meta";

export async function POST() {
  const unauth = await requireAuth();
  if (unauth) return unauth;
  return NextResponse.json(await testMetaConnection());
}
