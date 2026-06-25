"use client";

import Link from "next/link";
import type { TokenMarketData } from "@/lib/types";
import { formatNumber, formatPercent, formatUSD } from "@/lib/format";

interface TrendingListProps {
  tokens: TokenMarketData[];
  selectedAddress?: string;
}

export function TrendingList({ tokens, selectedAddress }: TrendingListProps) {
  return (
    <div className="bg-chad-card border border-chad-border rounded-2xl overflow-hidden h-full flex flex-col">
      <div className="p-4 border-b border-chad-border">
        <h2 className="font-bold text-sm tracking-wide uppercase text-chad-muted">
          Trending
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {tokens.map((token, i) => {
          const isSelected = token.token.address === selectedAddress;
          const isPositive = token.change24 >= 0;

          return (
            <Link
              key={token.token.address}
              href={`/trade/${token.token.address}`}
              className={`flex items-center gap-3 px-4 py-3 border-b border-chad-border/50 hover:bg-chad-border/30 transition-colors ${
                isSelected ? "bg-chad-green/5 border-l-2 border-l-chad-green" : ""
              }`}
            >
              <span className="text-xs text-chad-muted w-5">{i + 1}</span>

              <div className="w-8 h-8 rounded-full bg-chad-border flex items-center justify-center text-xs font-bold shrink-0">
                {token.token.symbol.slice(0, 2)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">
                  {token.token.symbol}
                </div>
                <div className="text-xs text-chad-muted truncate">
                  {token.token.name}
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-sm font-medium">
                  {formatUSD(token.priceUSD)}
                </div>
                <div
                  className={`text-xs ${isPositive ? "text-chad-green" : "text-red-400"}`}
                >
                  {formatPercent(token.change24)}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
