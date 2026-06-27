"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { TokenMarketData } from "@/lib/types";
import { formatPercent, formatUSD } from "@/lib/format";

const SEED_TOKENS: TokenMarketData[] = [
  {
    token: { address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", name: "Bonk", symbol: "BONK" },
    priceUSD: 0.000024, change24: 12.4, volume24: 45_000_000, marketCap: 0, liquidity: 0, holders: 0,
  },
  {
    token: { address: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", name: "dogwifhat", symbol: "WIF" },
    priceUSD: 1.85, change24: 8.2, volume24: 120_000_000, marketCap: 0, liquidity: 0, holders: 0,
  },
  {
    token: { address: "7GCihgDBu5Anwemz7mnA79QJxqztavR7NvAVxnLbn15x", name: "Popcat", symbol: "POPCAT" },
    priceUSD: 0.72, change24: 25.1, volume24: 28_000_000, marketCap: 0, liquidity: 0, holders: 0,
  },
  {
    token: { address: "ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82", name: "BOOK OF MEME", symbol: "BOME" },
    priceUSD: 0.0089, change24: 15.3, volume24: 22_000_000, marketCap: 0, liquidity: 0, holders: 0,
  },
  {
    token: { address: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", name: "Jupiter", symbol: "JUP" },
    priceUSD: 0.92, change24: 5.8, volume24: 35_000_000, marketCap: 0, liquidity: 0, holders: 0,
  },
];

function TokenPill({ token }: { token: TokenMarketData }) {
  const isPositive = token.change24 >= 0;

  return (
    <Link
      href={`/trade/${token.token.address}`}
      className="inline-flex items-center gap-2 px-4 py-2 mx-2 bg-chad-card border border-chad-border rounded-full hover:border-chad-green hover:bg-chad-green/5 transition-all whitespace-nowrap shrink-0"
    >
      <span className="text-sm">🔥</span>
      <span className="font-bold text-sm">{token.token.symbol}</span>
      <span className="text-sm text-chad-muted">{formatUSD(token.priceUSD)}</span>
      <span
        className={`text-xs font-bold ${isPositive ? "text-chad-green" : "text-red-400"}`}
      >
        {formatPercent(token.change24)}
      </span>
    </Link>
  );
}

interface TokenBannerProps {
  reverse?: boolean;
  position?: "top" | "bottom";
}

export function TokenBanner({ reverse = false, position = "top" }: TokenBannerProps) {
  const [tokens, setTokens] = useState<TokenMarketData[]>(SEED_TOKENS);

  useEffect(() => {
    fetch("/api/tokens/trending")
      .then((r) => r.json())
      .then((res) => {
        const data = Array.isArray(res) ? res : res.data;
        if (Array.isArray(data) && data.length > 0) setTokens(data);
      })
      .catch(console.error);
  }, []);

  const doubled = [...tokens, ...tokens, ...tokens];

  const positionClass =
    position === "top"
      ? "fixed top-16 left-0 right-0 z-40"
      : "fixed bottom-0 left-0 right-0 z-40";

  return (
    <div
      className={`${positionClass} overflow-hidden bg-chad-card/95 backdrop-blur-md border-chad-border py-2.5 ${
        position === "top" ? "border-b" : "border-t"
      }`}
    >
      <div
        className={`flex w-max ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}
      >
        {doubled.map((token, i) => (
          <TokenPill key={`${token.token.address}-${i}`} token={token} />
        ))}
      </div>
    </div>
  );
}
