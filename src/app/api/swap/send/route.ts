import { NextRequest, NextResponse } from "next/server";
import { sendSignedTransaction, formatSolanaSendError } from "@/lib/solana-rpc";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const signedTransaction = body.signedTransaction as string;

    if (!signedTransaction) {
      return NextResponse.json(
        { error: "signedTransaction required" },
        { status: 400 }
      );
    }

    const result = await sendSignedTransaction(signedTransaction);

    return NextResponse.json({
      data: result,
      source: "alchemy" as const,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : "Failed to send transaction";
    return NextResponse.json({ error: formatSolanaSendError(raw) }, { status: 500 });
  }
}
