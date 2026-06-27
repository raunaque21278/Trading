import { NextRequest, NextResponse } from "next/server";
import { logTrade } from "@/lib/supabase";
import { isSupabaseConfigured } from "@/lib/config";

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, reason: "supabase_not_configured" });
  }

  try {
    const body = await req.json();
    const ok = await logTrade({
      wallet_address: body.walletAddress,
      token_mint: body.tokenMint,
      token_symbol: body.tokenSymbol,
      side: body.side,
      input_amount: body.inputAmount,
      output_amount: body.outputAmount,
      route_labels: body.routeLabels || [],
      tx_signature: body.txSignature,
    });

    return NextResponse.json({ ok });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
