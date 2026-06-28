import { TradePageClient } from "@/components/trade/TradePageClient";
import {
  FALLBACK_TOKENS,
  getInitialTokenSnapshot,
} from "@/lib/tokens";

export default async function TradeTokenPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;

  return (
    <TradePageClient
      address={address}
      initialToken={getInitialTokenSnapshot(address)}
      initialTokenSource="demo"
      initialTrending={FALLBACK_TOKENS}
    />
  );
}
