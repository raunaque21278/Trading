import { NextRequest, NextResponse } from "next/server";
import {
  getTokenBars,
  getTokenDetails,
  getTokenHolders,
  getLiveTrades,
} from "@/lib/tokens";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;
  const type = req.nextUrl.searchParams.get("type");

  switch (type) {
    case "bars": {
      const hours = parseInt(req.nextUrl.searchParams.get("hours") || "24");
      const result = await getTokenBars(address, "60", hours);
      return NextResponse.json(result);
    }
    case "holders": {
      const result = await getTokenHolders(address);
      return NextResponse.json(result);
    }
    case "trades": {
      const result = await getLiveTrades(address);
      return NextResponse.json(result);
    }
    default: {
      const result = await getTokenDetails(address);
      return NextResponse.json(result);
    }
  }
}
