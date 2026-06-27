import { NextRequest, NextResponse } from "next/server";
import { isSolMint } from "@/lib/constants";
import { getBuyQuote, getSellQuote } from "@/lib/jupiter";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const action = searchParams.get("action");
  const tokenMint = searchParams.get("tokenMint");
  const amount = searchParams.get("amount");
  const decimals = parseInt(searchParams.get("decimals") || "6", 10);

  if (!tokenMint || !amount) {
    return NextResponse.json(
      { error: "tokenMint and amount required" },
      { status: 400 }
    );
  }

  if (isSolMint(tokenMint)) {
    return NextResponse.json(
      {
        error:
          "Cannot swap SOL for SOL. Pick a memecoin from the trending list.",
      },
      { status: 400 }
    );
  }

  const parsed = parseFloat(amount);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  const quote =
    action === "sell"
      ? await getSellQuote(tokenMint, parsed, decimals)
      : await getBuyQuote(tokenMint, parsed);

  if (!quote) {
    return NextResponse.json(
      { error: "Jupiter could not find a swap route" },
      { status: 500 }
    );
  }

  return NextResponse.json({ data: quote, source: "jupiter" as const });
}
