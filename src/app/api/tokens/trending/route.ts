import { NextResponse } from "next/server";
import { getTrendingTokens } from "@/lib/codex";

export async function GET() {
  const tokens = await getTrendingTokens(30);
  return NextResponse.json(tokens);
}
