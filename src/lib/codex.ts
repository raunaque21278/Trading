import {
  CODEX_API_URL,
  SOLANA_NETWORK_ID,
} from "./constants";
import {
  getTrendingFromDexScreener,
  getTokenFromDexScreener,
} from "./dexscreener";
import type {
  LiveTrade,
  OHLCVBar,
  TokenHolder,
  TokenMarketData,
} from "./types";

const FALLBACK_TOKENS: TokenMarketData[] = [
  {
    token: {
      address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
      name: "Bonk",
      symbol: "BONK",
      decimals: 5,
    },
    priceUSD: 0.000024,
    change24: 12.4,
    volume24: 45_000_000,
    marketCap: 1_800_000_000,
    liquidity: 12_000_000,
    holders: 950_000,
  },
  {
    token: {
      address: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
      name: "dogwifhat",
      symbol: "WIF",
      decimals: 6,
    },
    priceUSD: 1.85,
    change24: -3.2,
    volume24: 120_000_000,
    marketCap: 1_850_000_000,
    liquidity: 25_000_000,
    holders: 210_000,
  },
  {
    token: {
      address: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
      name: "Jupiter",
      symbol: "JUP",
      decimals: 6,
    },
    priceUSD: 0.92,
    change24: 5.8,
    volume24: 35_000_000,
    marketCap: 1_200_000_000,
    liquidity: 8_000_000,
    holders: 180_000,
  },
  {
    token: {
      address: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3",
      name: "Pyth Network",
      symbol: "PYTH",
      decimals: 6,
    },
    priceUSD: 0.38,
    change24: 2.1,
    volume24: 18_000_000,
    marketCap: 1_400_000_000,
    liquidity: 5_000_000,
    holders: 95_000,
  },
  {
    token: {
      address: "7GCihgDBu5Anwemz7mnA79QJxqztavR7NvAVxnLbn15x",
      name: "Popcat",
      symbol: "POPCAT",
      decimals: 9,
    },
    priceUSD: 0.72,
    change24: 18.9,
    volume24: 28_000_000,
    marketCap: 700_000_000,
    liquidity: 6_500_000,
    holders: 42_000,
  },
  {
    token: {
      address: "ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82",
      name: "BOOK OF MEME",
      symbol: "BOME",
      decimals: 6,
    },
    priceUSD: 0.0089,
    change24: -7.5,
    volume24: 22_000_000,
    marketCap: 620_000_000,
    liquidity: 4_200_000,
    holders: 78_000,
  },
];

async function codexQuery<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T | null> {
  const apiKey = process.env.CODEX_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(CODEX_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiKey,
      },
      body: JSON.stringify({ query, variables }),
      next: { revalidate: 30 },
    });

    if (!res.ok) return null;
    const json = await res.json();
    if (json.errors) {
      console.error("Codex API errors:", json.errors);
      return null;
    }
    return json.data as T;
  } catch (err) {
    console.error("Codex API error:", err);
    return null;
  }
}

export async function getTrendingTokens(
  limit = 20
): Promise<TokenMarketData[]> {
  const dexTokens = await getTrendingFromDexScreener(limit);
  if (dexTokens.length >= 5) return dexTokens.slice(0, limit);

  const query = `
    query TrendingTokens($limit: Int!) {
      filterTokens(
        filters: {
          network: ${SOLANA_NETWORK_ID}
          liquidity: { gte: 10000 }
          volume24: { gte: 5000 }
          potentialScam: false
        }
        rankings: { attribute: trendingScore24, direction: DESC }
        limit: $limit
      ) {
        results {
          priceUSD
          change24
          volume24
          marketCap
          liquidity
          holders
          token {
            address
            name
            symbol
            decimals
            info {
              imageSmallUrl
            }
          }
        }
      }
    }
  `;

  const data = await codexQuery<{
    filterTokens: {
      results: Array<{
        priceUSD: string;
        change24: string;
        volume24: string;
        marketCap: string;
        liquidity: string;
        holders: number;
        token: {
          address: string;
          name: string;
          symbol: string;
          decimals: number;
          info?: { imageSmallUrl?: string };
        };
      }>;
    };
  }>(query, { limit });

  if (!data?.filterTokens?.results?.length) {
    return dexTokens.length ? dexTokens : FALLBACK_TOKENS;
  }

  return data.filterTokens.results.map((r) => ({
    token: {
      address: r.token.address,
      name: r.token.name || "Unknown",
      symbol: r.token.symbol || "???",
      decimals: r.token.decimals,
      imageUrl: r.token.info?.imageSmallUrl,
    },
    priceUSD: parseFloat(r.priceUSD) || 0,
    change24: parseFloat(r.change24) || 0,
    volume24: parseFloat(r.volume24) || 0,
    marketCap: parseFloat(r.marketCap) || 0,
    liquidity: parseFloat(r.liquidity) || 0,
    holders: r.holders || 0,
  }));
}

export async function getTokenDetails(
  address: string
): Promise<TokenMarketData | null> {
  const dexToken = await getTokenFromDexScreener(address);
  if (dexToken) return dexToken;

  const query = `
    query TokenDetails($address: String!) {
      filterTokens(
        tokens: [$address]
        filters: { network: ${SOLANA_NETWORK_ID} }
        limit: 1
      ) {
        results {
          priceUSD
          change24
          volume24
          marketCap
          liquidity
          holders
          token {
            address
            name
            symbol
            decimals
            info {
              imageSmallUrl
            }
          }
        }
      }
    }
  `;

  const data = await codexQuery<{
    filterTokens: { results: Array<Record<string, unknown>> };
  }>(query, { address });

  const result = data?.filterTokens?.results?.[0] as
    | {
        priceUSD: string;
        change24: string;
        volume24: string;
        marketCap: string;
        liquidity: string;
        holders: number;
        token: {
          address: string;
          name: string;
          symbol: string;
          decimals: number;
          info?: { imageSmallUrl?: string };
        };
      }
    | undefined;

  if (!result) {
    return (
      FALLBACK_TOKENS.find((t) => t.token.address === address) ||
      FALLBACK_TOKENS[0]
    );
  }

  return {
    token: {
      address: result.token.address,
      name: result.token.name || "Unknown",
      symbol: result.token.symbol || "???",
      decimals: result.token.decimals,
      imageUrl: result.token.info?.imageSmallUrl,
    },
    priceUSD: parseFloat(result.priceUSD) || 0,
    change24: parseFloat(result.change24) || 0,
    volume24: parseFloat(result.volume24) || 0,
    marketCap: parseFloat(result.marketCap) || 0,
    liquidity: parseFloat(result.liquidity) || 0,
    holders: result.holders || 0,
  };
}

export async function getTokenBars(
  address: string,
  resolution = "60",
  hours = 24
): Promise<OHLCVBar[]> {
  const now = Math.floor(Date.now() / 1000);
  const from = now - hours * 3600;
  const symbol = `${address}:${SOLANA_NETWORK_ID}`;

  const query = `
    query GetBars($symbol: String!, $from: Int!, $to: Int!, $resolution: String!) {
      getBars(symbol: $symbol, from: $from, to: $to, resolution: $resolution) {
        o
        h
        l
        c
        volume
        t
      }
    }
  `;

  const data = await codexQuery<{
    getBars: {
      o: number[];
      h: number[];
      l: number[];
      c: number[];
      volume: number[];
      t: number[];
    };
  }>(query, { symbol, from, to: now, resolution });

  if (!data?.getBars?.t?.length) {
    return generateMockBars(hours);
  }

  const bars = data.getBars;
  return bars.t.map((time, i) => ({
    time,
    open: bars.o[i],
    high: bars.h[i],
    low: bars.l[i],
    close: bars.c[i],
    volume: bars.volume[i],
  }));
}

function generateMockBars(hours: number): OHLCVBar[] {
  const bars: OHLCVBar[] = [];
  const now = Math.floor(Date.now() / 1000);
  let price = 1 + Math.random() * 0.5;

  for (let i = hours; i >= 0; i--) {
    const change = (Math.random() - 0.48) * 0.05;
    const open = price;
    price = price * (1 + change);
    const high = Math.max(open, price) * (1 + Math.random() * 0.02);
    const low = Math.min(open, price) * (1 - Math.random() * 0.02);

    bars.push({
      time: now - i * 3600,
      open,
      high,
      low,
      close: price,
      volume: Math.random() * 1_000_000,
    });
  }

  return bars;
}

export async function getTokenHolders(
  address: string
): Promise<TokenHolder[]> {
  const query = `
    query TopHolders($tokenAddress: String!) {
      holders(
        input: {
          tokenId: "${address}:${SOLANA_NETWORK_ID}"
          limit: 20
        }
      ) {
        items {
          walletId
          balance
          shiftedBalance
          percentage
        }
      }
    }
  `;

  const data = await codexQuery<{
    holders: {
      items: Array<{
        walletId: string;
        balance: string;
        shiftedBalance: number;
        percentage: number;
      }>;
    };
  }>(query, { tokenAddress: address });

  if (!data?.holders?.items?.length) {
    return generateMockHolders();
  }

  return data.holders.items.map((h) => ({
    address: h.walletId.split(":")[0] || h.walletId,
    balance: h.shiftedBalance || parseFloat(h.balance),
    percentage: h.percentage || 0,
  }));
}

function generateMockHolders(): TokenHolder[] {
  const wallets = [
    "ABC123def456ghi789jkl012mno345pqr678",
    "DEF456ghi789jkl012mno345pqr678stu901",
    "GHI789jkl012mno345pqr678stu901vwx234",
    "JKL012mno345pqr678stu901vwx234yza567",
    "MNO345pqr678stu901vwx234yza567bcd890",
    "PQR678stu901vwx234yza567bcd890efg123",
    "STU901vwx234yza567bcd890efg123hij456",
    "VWX234yza567bcd890efg123hij456klm789",
    "YZA567bcd890efg123hij456klm789nop012",
    "BCD890efg123hij456klm789nop012qrs345",
  ];

  return wallets.map((address, i) => ({
    address,
    balance: (15 - i * 0.8) * 100_000,
    percentage: Math.max(0.1, 15 - i * 0.8),
  }));
}

export async function getLiveTrades(
  address: string
): Promise<LiveTrade[]> {
  const query = `
    query TokenEvents($address: String!) {
      getTokenEvents(
        query: {
          address: $address
          networkId: ${SOLANA_NETWORK_ID}
          eventType: Swap
        }
        limit: 30
      ) {
        items {
          id
          timestamp
          eventType
          data {
            ... on SwapEventData {
              amount0
              amount1
              priceUsd
              priceUsdTotal
            }
          }
          maker
        }
      }
    }
  `;

  const data = await codexQuery<{
    getTokenEvents: {
      items: Array<{
        id: string;
        timestamp: number;
        maker: string;
        data: {
          amount0: string;
          amount1: string;
          priceUsd: string;
          priceUsdTotal: string;
        };
      }>;
    };
  }>(query, { address });

  if (!data?.getTokenEvents?.items?.length) {
    return generateMockTrades();
  }

  return data.getTokenEvents.items.map((e) => {
    const amount = Math.abs(parseFloat(e.data?.amount0 || "0"));
    const isBuy = parseFloat(e.data?.amount0 || "0") > 0;

    return {
      id: e.id,
      type: isBuy ? "buy" : "sell",
      amount,
      priceUSD: parseFloat(e.data?.priceUsd || "0"),
      totalUSD: parseFloat(e.data?.priceUsdTotal || "0"),
      wallet: e.maker?.slice(0, 6) + "..." + e.maker?.slice(-4) || "unknown",
      timestamp: e.timestamp,
    };
  });
}

function generateMockTrades(): LiveTrade[] {
  const now = Date.now();
  const amounts = [100, 250, 50, 500, 1000, 75, 300, 150];
  const wallets = ["ABC123", "DEF456", "GHI789", "JKL012"];

  return Array.from({ length: 20 }, (_, i) => {
    const isBuy = i % 3 !== 1;
    const amount = amounts[i % amounts.length];
    const price = 0.5 + (i % 5) * 0.3;

    return {
      id: `trade-${i}`,
      type: isBuy ? "buy" : "sell",
      amount,
      priceUSD: price,
      totalUSD: amount * price,
      wallet: `${wallets[i % wallets.length]}...${String(i * 7).slice(-4)}`,
      timestamp: Math.floor((now - i * 45000) / 1000),
    };
  });
}

export { FALLBACK_TOKENS };
