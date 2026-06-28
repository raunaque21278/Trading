"use client";

import { useEffect, useState } from "react";
import { PageLayout } from "@/components/PageLayout";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { TrendingList } from "@/components/trade/TrendingList";
import { PriceChart } from "@/components/trade/PriceChart";
import { HoldersList } from "@/components/trade/HoldersList";
import { LiveTrades } from "@/components/trade/LiveTrades";
import { TradePanel } from "@/components/trade/TradePanel";
import type { DataSource } from "@/lib/config";
import type {
  TokenMarketData,
  OHLCVBar,
  TokenHolder,
  LiveTrade,
  ApiResponse,
} from "@/lib/types";
import { formatNumber, formatPercent, formatUSD } from "@/lib/format";

interface TradePageClientProps {
  address: string;
  initialToken?: TokenMarketData;
  initialTokenSource?: DataSource;
  initialTrending?: TokenMarketData[];
}

async function fetchApi<T>(url: string, signal?: AbortSignal): Promise<T | null> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return null;
    return null;
  }
}

export function TradePageClient({
  address,
  initialToken,
  initialTokenSource = "demo",
  initialTrending = [],
}: TradePageClientProps) {
  const [trending, setTrending] = useState<TokenMarketData[]>(initialTrending);
  const [token, setToken] = useState<TokenMarketData | null>(
    initialToken ?? null
  );
  const [bars, setBars] = useState<OHLCVBar[]>([]);
  const [holders, setHolders] = useState<TokenHolder[]>([]);
  const [trades, setTrades] = useState<LiveTrade[]>([]);
  const [tokenSource, setTokenSource] =
    useState<DataSource>(initialTokenSource);
  const [barsSource, setBarsSource] = useState<DataSource>("demo");
  const [holdersSource, setHoldersSource] = useState<DataSource>("demo");
  const [tradesSource, setTradesSource] = useState<DataSource>("demo");

  useEffect(() => {
    const controller = new AbortController();

    fetchApi<ApiResponse<TokenMarketData[]>>(
      "/api/tokens/trending",
      controller.signal
    ).then((res) => {
      if (res?.data) setTrending(res.data);
    });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!address) return;

    const controller = new AbortController();
    let polling = false;

    const loadToken = async () => {
      const res = await fetchApi<ApiResponse<TokenMarketData>>(
        `/api/tokens/${address}`,
        controller.signal
      );
      if (res?.data) {
        setToken(res.data);
        setTokenSource(res.source);
      }
    };

    const loadBars = async () => {
      const res = await fetchApi<ApiResponse<OHLCVBar[]>>(
        `/api/tokens/${address}?type=bars`,
        controller.signal
      );
      if (res?.data) {
        setBars(res.data);
        setBarsSource(res.source);
      }
    };

    const loadHolders = async () => {
      const res = await fetchApi<ApiResponse<TokenHolder[]>>(
        `/api/tokens/${address}?type=holders`,
        controller.signal
      );
      if (res?.data) {
        setHolders(res.data);
        setHoldersSource(res.source);
      }
    };

    const loadTrades = async () => {
      const res = await fetchApi<ApiResponse<LiveTrade[]>>(
        `/api/tokens/${address}?type=trades`,
        controller.signal
      );
      if (res?.data) {
        setTrades(res.data);
        setTradesSource(res.source);
      }
    };

    void loadToken();
    void loadBars();
    void loadHolders();
    void loadTrades();

    const interval = setInterval(() => {
      if (polling || document.hidden) return;
      polling = true;
      void loadTrades().finally(() => {
        polling = false;
      });
    }, 30000);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [address]);

  if (!token) {
    return (
      <PageLayout>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[1800px] mx-auto min-h-[calc(100vh-8rem)] animate-pulse">
          <div className="lg:col-span-3 h-96 bg-chad-card border border-chad-border rounded-2xl" />
          <div className="lg:col-span-6 h-96 bg-chad-card border border-chad-border rounded-2xl" />
          <div className="lg:col-span-3 h-96 bg-chad-card border border-chad-border rounded-2xl" />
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
            <div className="flex items-start justify-between mb-4 gap-4">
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
                <DataSourceBadge source={tokenSource} />
                <div className="text-2xl font-bold mt-2">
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
                  {token.holders ? formatNumber(token.holders, 0) : "—"}
                </div>
              </div>
            </div>
          </div>

          <PriceChart
            bars={bars}
            symbol={token.token.symbol}
            source={barsSource}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <HoldersList holders={holders} source={holdersSource} />
            <LiveTrades
              trades={trades}
              symbol={token.token.symbol}
              source={tradesSource}
            />
          </div>
        </div>

        <div className="lg:col-span-3">
          <TradePanel token={token} />
        </div>
      </div>
    </PageLayout>
  );
}
