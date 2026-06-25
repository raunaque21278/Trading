import type { TokenMarketData } from "./types";

const DEXSCREENER_API = "https://api.dexscreener.com";

interface DexPair {
  chainId: string;
  dexId: string;
  pairAddress: string;
  baseToken: {
    address: string;
    name: string;
    symbol: string;
  };
  priceUsd?: string;
  priceChange?: { h24?: number };
  volume?: { h24?: number };
  fdv?: number;
  liquidity?: { usd?: number };
  info?: { imageUrl?: string };
}

interface DexTokenBoost {
  chainId: string;
  tokenAddress: string;
  icon?: string;
}

export async function getTrendingFromDexScreener(
  limit = 25
): Promise<TokenMarketData[]> {
  try {
    const boostsRes = await fetch(`${DEXSCREENER_API}/token-boosts/top/v1`, {
      next: { revalidate: 60 },
    });
    if (!boostsRes.ok) return [];

    const boosts: DexTokenBoost[] = await boostsRes.json();
    const solanaAddresses = boosts
      .filter((b) => b.chainId === "solana")
      .map((b) => b.tokenAddress)
      .slice(0, limit);

    if (!solanaAddresses.length) {
      return await getPopularFromDexScreener(limit);
    }

    return fetchTokenData(solanaAddresses);
  } catch (err) {
    console.error("DexScreener trending error:", err);
    return [];
  }
}

async function getPopularFromDexScreener(
  limit: number
): Promise<TokenMarketData[]> {
  const known = [
    "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
    "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
    "7GCihgDBu5Anwemz7mnA79QJxqztavR7NvAVxnLbn15x",
    "ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82",
    "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3",
  ].slice(0, limit);

  return fetchTokenData(known);
}

async function fetchTokenData(
  addresses: string[]
): Promise<TokenMarketData[]> {
  const batch = addresses.slice(0, 30).join(",");
  const res = await fetch(`${DEXSCREENER_API}/latest/dex/tokens/${batch}`, {
    next: { revalidate: 30 },
  });

  if (!res.ok) return [];

  const data: { pairs?: DexPair[] } = await res.json();
  if (!data.pairs?.length) return [];

  const byToken = new Map<string, DexPair>();

  for (const pair of data.pairs) {
    if (pair.chainId !== "solana") continue;
    const addr = pair.baseToken.address;
    const existing = byToken.get(addr);
    const liq = pair.liquidity?.usd ?? 0;
    if (!existing || (existing.liquidity?.usd ?? 0) < liq) {
      byToken.set(addr, pair);
    }
  }

  return Array.from(byToken.values())
    .map(pairToMarketData)
    .filter((t) => t.priceUSD > 0)
    .sort((a, b) => b.volume24 - a.volume24);
}

export async function getTokenFromDexScreener(
  address: string
): Promise<TokenMarketData | null> {
  try {
    const tokens = await fetchTokenData([address]);
    return tokens[0] ?? null;
  } catch {
    return null;
  }
}

function pairToMarketData(pair: DexPair): TokenMarketData {
  return {
    token: {
      address: pair.baseToken.address,
      name: pair.baseToken.name,
      symbol: pair.baseToken.symbol,
      imageUrl: pair.info?.imageUrl,
    },
    priceUSD: parseFloat(pair.priceUsd || "0"),
    change24: pair.priceChange?.h24 ?? 0,
    volume24: pair.volume?.h24 ?? 0,
    marketCap: pair.fdv ?? 0,
    liquidity: pair.liquidity?.usd ?? 0,
    holders: 0,
  };
}
