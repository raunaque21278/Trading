"use client";

import { useEffect, useState } from "react";
import { PageLayout } from "@/components/PageLayout";
import { TrendingList } from "@/components/trade/TrendingList";
import { PriceChart } from "@/components/trade/PriceChart";
import { HoldersList } from "@/components/trade/HoldersList";
import { LiveTrades } from "@/components/trade/LiveTrades";
import { TradePanel } from "@/components/trade/TradePanel";
import type {
  TokenMarketData,
  OHLCVBar,
  TokenHolder,
  LiveTrade,
} from "@/lib/types";
import { formatNumber, formatPercent, formatUSD } from "@/lib/format";

interface TradePageClientProps {
  address: string;
}

export function TradePageClient({ address }: TradePageClientProps) {
  const [trending, setTrending] = useState<TokenMarketData[]>([]);
  const [token, setToken] = useState<TokenMarketData | null>(null);
  const [bars, setBars] = useState<OHLCVBar[]>([]);
  const [holders, setHolders] = useState<TokenHolder[]>([]);
  const [trades, setTrades] = useState<LiveTrade[]>([]);

  useEffect(() => {
    fetch("/api/tokens/trending")
      .then((r) => r.json())
      .then(setTrending)
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!address) return;

    fetch(`/api/tokens/${address}`)
      .then((r) => r.json())
      .then(setToken)
      .catch(console.error);

    fetch(`/api/tokens/${address}?type=bars`)
      .then((r) => r.json())
      .then(setBars)
      .catch(console.error);

    fetch(`/api/tokens/${address}?type=holders`)
      .then((r) => r.json())
      .then(setHolders)
      .catch(console.error);

    fetch(`/api/tokens/${address}?type=trades`)
      .then((r) => r.json())
      .then(setTrades)
      .catch(console.error);

    const interval = setInterval(() => {
      fetch(`/api/tokens/${address}?type=trades`)
        .then((r) => r.json())
        .then(setTrades)
        .catch(console.error);
    }, 15000);

    return () => clearInterval(interval);
  }, [address]);

  if (!token) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-pulse text-chad-muted">Loading token...</div>
        </div>
      </PageLayout>
    );
  }

  const isPositive = token.change24 >= 0;

  return (
    <PageLayout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[1800px] mx-auto min-h-[calc(100vh-8rem)]">
        <div className="lg:col-span-3">
          <TrendingList tokens={trending} selectedAddress={address} />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="bg-chad-card border border-chad-border rounded-2xl p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                {token.token.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={token.token.imageUrl}
                    alt={token.token.symbol}
                    className="w-12 h-12 rounded-full"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-chad-green/20 flex items-center justify-center text-lg font-bold text-chad-green">
                    {token.token.symbol.slice(0, 2)}
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-bold">{token.token.symbol}</h1>
                  <p className="text-sm text-chad-muted">{token.token.name}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">
                  {formatUSD(token.priceUSD)}
                </div>
                <div
                  className={`text-sm font-medium ${isPositive ? "text-chad-green" : "text-red-400"}`}
                >
                  {formatPercent(token.change24)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-chad-muted text-xs">Market Cap</div>
                <div className="font-medium">
                  {formatUSD(token.marketCap, true)}
                </div>
              </div>
              <div>
                <div className="text-chad-muted text-xs">Volume 24h</div>
                <div className="font-medium">
                  {formatUSD(token.volume24, true)}
                </div>
              </div>
              <div>
                <div className="text-chad-muted text-xs">Liquidity</div>
                <div className="font-medium">
                  {formatUSD(token.liquidity, true)}
                </div>
              </div>
              <div>
                <div className="text-chad-muted text-xs">Holders</div>
                <div className="font-medium">
                  {token.holders
                    ? formatNumber(token.holders, 0)
                    : "—"}
                </div>
              </div>
            </div>
          </div>

          <PriceChart bars={bars} symbol={token.token.symbol} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <HoldersList holders={holders} />
            <LiveTrades trades={trades} symbol={token.token.symbol} />
          </div>
        </div>

        <div className="lg:col-span-3">
          <TradePanel token={token} />
        </div>
      </div>
    </PageLayout>
  );
}
