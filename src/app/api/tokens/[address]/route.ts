import { NextRequest, NextResponse } from "next/server";
import {
  getTokenBars,
  getTokenDetails,
  getTokenHolders,
  getLiveTrades,
} from "@/lib/codex";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;
  const type = req.nextUrl.searchParams.get("type");

  switch (type) {
    case "bars": {
      const hours = parseInt(req.nextUrl.searchParams.get("hours") || "24");
      const bars = await getTokenBars(address, "60", hours);
      return NextResponse.json(bars);
    }
    case "holders": {
      const holders = await getTokenHolders(address);
      return NextResponse.json(holders);
    }
    case "trades": {
      const trades = await getLiveTrades(address);
      return NextResponse.json(trades);
    }
    default: {
      const token = await getTokenDetails(address);
      return NextResponse.json(token);
    }
  }
}
