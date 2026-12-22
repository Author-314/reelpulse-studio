import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { testMetaConnection } from "@/lib/meta";

export async function POST() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await testMetaConnection();
  return NextResponse.json(result);
}
