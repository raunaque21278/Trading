import { NextRequest, NextResponse } from "next/server";
import { getSwapTransaction } from "@/lib/jupiter";
import type { JupiterQuote } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const quote = body.quoteResponse as JupiterQuote;
    const userPublicKey = body.userPublicKey as string;

    if (!quote || !userPublicKey) {
      return NextResponse.json(
        { error: "quoteResponse and userPublicKey required" },
        { status: 400 }
      );
    }

    const swap = await getSwapTransaction(quote, userPublicKey);
    if (!swap?.swapTransaction) {
      return NextResponse.json(
        { error: "Jupiter could not build swap transaction" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      data: swap,
      source: "jupiter" as const,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to create swap transaction" },
      { status: 500 }
    );
  }
}
