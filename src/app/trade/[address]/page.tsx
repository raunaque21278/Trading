import { TradePageClient } from "@/components/trade/TradePageClient";

export const dynamic = "force-dynamic";

export default async function TradeTokenPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  return <TradePageClient address={address} />;
}
