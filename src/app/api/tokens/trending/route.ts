import { NextResponse } from "next/server";
import { getTrendingTokens } from "@/lib/tokens";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await getTrendingTokens(25);
  return NextResponse.json(result);
}
