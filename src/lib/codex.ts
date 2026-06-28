import { SOLANA_NETWORK_ID } from "./constants";
import { isCodexConfigured } from "./config";
import type {
  LiveTrade,
  OHLCVBar,
  TokenHolder,
  TokenMarketData,
} from "./types";

const CODEX_GRAPHQL_URL = "https://graph.codex.io/graphql";

function getCodexApiKey(): string | undefined {
  return process.env.CODEX_API_KEY;
}

export function codexTokenId(address: string): string {
  return `${address}:${SOLANA_NETWORK_ID}`;
}

function parseNum(value: string | number | null | undefined): number {
  if (value == null) return 0;
  const n = typeof value === "number" ? value : parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}

async function codexQuery<T>(
  query: string,
  variables?: Record<string, unknown>,
  revalidate = 30
): Promise<T | null> {
  const apiKey = getCodexApiKey();
  if (!apiKey || !isCodexConfigured()) return null;

  try {
    const res = await fetch(CODEX_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiKey,
      },
      body: JSON.stringify({ query, variables }),
      next: { revalidate },
    });

    if (!res.ok) {
      console.error("Codex HTTP error:", res.status, await res.text());
      return null;
    }

    const json = (await res.json()) as {
      data?: T;
      errors?: { message: string }[];
    };

    if (json.errors?.length) {
      console.error("Codex GraphQL errors:", json.errors);
      return null;
    }

    return json.data ?? null;
  } catch (err) {
    console.error("Codex request failed:", err);
    return null;
  }
}

interface CodexFilterResult {
  priceUSD?: string;
  change24?: string;
  volume24?: string;
  marketCap?: string;
  liquidity?: string;
  holders?: number;
  token?: {
    address: string;
    name?: string;
    symbol?: string;
    decimals?: number;
    info?: {
      imageSmallUrl?: string;
      imageThumbUrl?: string;
    };
  };
}

function mapFilterResult(r: CodexFilterResult): TokenMarketData | null {
  const token = r.token;
  if (!token?.address) return null;

  return {
    token: {
      address: token.address,
      name: token.name || "Unknown",
      symbol: token.symbol || "???",
      decimals: token.decimals ?? 9,
      imageUrl: token.info?.imageSmallUrl || token.info?.imageThumbUrl,
    },
    priceUSD: parseNum(r.priceUSD),
    change24: parseNum(r.change24),
    volume24: parseNum(r.volume24),
    marketCap: parseNum(r.marketCap),
    liquidity: parseNum(r.liquidity),
    holders: r.holders ?? 0,
  };
}

const TRENDING_QUERY = `
  query TrendingTokens($limit: Int!) {
    filterTokens(
      filters: {
        network: ${SOLANA_NETWORK_ID}
        liquidity: { gt: 10000 }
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
            imageThumbUrl
          }
        }
      }
    }
  }
`;

const TOKEN_BY_ID_QUERY = `
  query TokenById($tokenId: String!) {
    filterTokens(tokens: [$tokenId], limit: 1) {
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
            imageThumbUrl
          }
        }
      }
    }
  }
`;

export async function getTrendingFromCodex(
  limit = 20
): Promise<TokenMarketData[]> {
  const data = await codexQuery<{
    filterTokens?: { results?: CodexFilterResult[] };
  }>(TRENDING_QUERY, { limit }, 60);

  const results = data?.filterTokens?.results ?? [];
  return results
    .map(mapFilterResult)
    .filter((t): t is TokenMarketData => t !== null);
}

export async function getTokenFromCodex(
  address: string
): Promise<TokenMarketData | null> {
  const data = await codexQuery<{
    filterTokens?: { results?: CodexFilterResult[] };
  }>(TOKEN_BY_ID_QUERY, { tokenId: codexTokenId(address) }, 30);

  const result = data?.filterTokens?.results?.[0];
  return result ? mapFilterResult(result) : null;
}

interface CodexBars {
  o?: number[];
  h?: number[];
  l?: number[];
  c?: number[];
  t?: number[];
  volume?: (string | number)[];
}

const BARS_QUERY = `
  query TokenBars($symbol: String!, $from: Int!, $to: Int!, $resolution: String!) {
    getTokenBars(
      symbol: $symbol
      from: $from
      to: $to
      resolution: $resolution
    ) {
      o
      h
      l
      c
      t
      volume
    }
  }
`;

export async function getBarsFromCodex(
  address: string,
  resolution = "60",
  hours = 24
): Promise<OHLCVBar[]> {
  const now = Math.floor(Date.now() / 1000);
  const from = now - hours * 3600;

  const data = await codexQuery<{ getTokenBars?: CodexBars }>(
    BARS_QUERY,
    {
      symbol: codexTokenId(address),
      from,
      to: now,
      resolution,
    },
    60
  );

  const bars = data?.getTokenBars;
  if (!bars?.t?.length) return [];

  const len = bars.t.length;
  const result: OHLCVBar[] = [];

  for (let i = 0; i < len; i++) {
    const open = bars.o?.[i];
    const high = bars.h?.[i];
    const low = bars.l?.[i];
    const close = bars.c?.[i];
    const time = bars.t[i];

    if (
      open == null ||
      high == null ||
      low == null ||
      close == null ||
      time == null
    ) {
      continue;
    }

    result.push({
      time,
      open,
      high,
      low,
      close,
      volume: parseNum(bars.volume?.[i]),
    });
  }

  return result;
}

interface CodexHolderItem {
  address: string;
  balance?: string;
  shiftedBalance?: string;
  balanceUsd?: string;
}

const HOLDERS_QUERY = `
  query TokenHolders($tokenId: String!) {
    holders(input: { tokenId: $tokenId }) {
      count
      top10HoldersPercent
      items {
        address
        balance
        shiftedBalance
        balanceUsd
      }
    }
  }
`;

export async function getHoldersFromCodex(
  address: string
): Promise<{ holders: TokenHolder[]; totalCount: number }> {
  const data = await codexQuery<{
    holders?: {
      count?: number;
      items?: CodexHolderItem[];
    };
  }>(HOLDERS_QUERY, { tokenId: codexTokenId(address) }, 60);

  const items = data?.holders?.items ?? [];
  const totalBalance = items.reduce(
    (sum, h) => sum + parseNum(h.shiftedBalance ?? h.balance),
    0
  );

  const holders: TokenHolder[] = items.map((h) => {
    const balance = parseNum(h.shiftedBalance ?? h.balance);
    return {
      address: h.address,
      balance,
      percentage:
        totalBalance > 0 ? (balance / totalBalance) * 100 : 0,
    };
  });

  return {
    holders,
    totalCount: data?.holders?.count ?? holders.length,
  };
}

interface CodexEvent {
  eventDisplayType?: string;
  timestamp?: number;
  maker?: string;
  token0SwapValueUsd?: string;
  token1SwapValueUsd?: string;
  transactionHash?: string;
}

const TRADES_QUERY = `
  query TokenEvents($address: String!, $networkId: Int!, $limit: Int!) {
    getTokenEvents(
      query: { address: $address, networkId: $networkId }
      limit: $limit
    ) {
      items {
        eventDisplayType
        timestamp
        maker
        token0SwapValueUsd
        token1SwapValueUsd
        transactionHash
      }
    }
  }
`;

export async function getTradesFromCodex(
  address: string,
  tokenPriceUSD = 0,
  limit = 25
): Promise<LiveTrade[]> {
  const data = await codexQuery<{
    getTokenEvents?: { items?: CodexEvent[] };
  }>(
    TRADES_QUERY,
    { address, networkId: SOLANA_NETWORK_ID, limit },
    15
  );

  const items = data?.getTokenEvents?.items ?? [];

  return items.map((ev, i) => {
    const totalUSD = Math.max(
      parseNum(ev.token0SwapValueUsd),
      parseNum(ev.token1SwapValueUsd)
    );
    const isBuy =
      ev.eventDisplayType?.toLowerCase() === "buy" ||
      ev.eventDisplayType === "Buy";
    const wallet = ev.maker ?? "unknown";
    const shortWallet =
      wallet.length > 10
        ? `${wallet.slice(0, 6)}...${wallet.slice(-4)}`
        : wallet;
    const priceUSD = tokenPriceUSD > 0 ? tokenPriceUSD : totalUSD;
    const amount =
      tokenPriceUSD > 0 && totalUSD > 0 ? totalUSD / tokenPriceUSD : totalUSD;

    return {
      id: ev.transactionHash
        ? `${ev.transactionHash}-${i}`
        : `codex-${ev.timestamp ?? i}-${i}`,
      type: isBuy ? "buy" : "sell",
      amount,
      priceUSD,
      totalUSD,
      wallet: shortWallet,
      timestamp: ev.timestamp ?? Math.floor(Date.now() / 1000),
    };
  });
}
