import { NextRequest, NextResponse } from "next/server";
import { getWalletSolBalance } from "@/lib/solana-rpc";

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address");

  if (!address) {
    return NextResponse.json({ error: "address required" }, { status: 400 });
  }

  try {
    const sol = await getWalletSolBalance(address);
    return NextResponse.json({ data: { sol }, source: "alchemy" as const });
  } catch {
    return NextResponse.json(
      { error: "Could not fetch wallet balance" },
      { status: 500 }
    );
  }
}
