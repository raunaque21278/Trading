import { NextRequest, NextResponse } from "next/server";
import { getBuyQuote, getSellQuote } from "@/lib/jupiter";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const action = searchParams.get("action");
  const tokenMint = searchParams.get("tokenMint");
  const amount = searchParams.get("amount");

  if (!tokenMint || !amount) {
    return NextResponse.json(
      { error: "tokenMint and amount required" },
      { status: 400 }
    );
  }

  const quote =
    action === "sell"
      ? await getSellQuote(tokenMint, amount)
      : await getBuyQuote(tokenMint, parseFloat(amount));

  if (!quote) {
    return NextResponse.json({ error: "Failed to get quote" }, { status: 500 });
  }

  return NextResponse.json(quote);
}
