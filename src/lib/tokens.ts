import {

  getTrendingFromCodex,

  getTokenFromCodex,

  getBarsFromCodex,

  getHoldersFromCodex,

  getTradesFromCodex,

} from "./codex";

import {

  getTrendingFromDexScreener,

  getTokenFromDexScreener,

} from "./dexscreener";

import { isCodexConfigured } from "./config";

import { getTokenHoldersFromRpc } from "./solana-holders";

import type {

  LiveTrade,

  OHLCVBar,

  TokenHolder,

  TokenMarketData,

  ApiResponse,

} from "./types";



export const FALLBACK_TOKENS: TokenMarketData[] = [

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

];



/** Instant snapshot for first paint — real data loads client-side. */

export function getInitialTokenSnapshot(address: string): TokenMarketData {

  const known = FALLBACK_TOKENS.find((t) => t.token.address === address);

  if (known) return known;



  return {

    token: {

      address,

      name: "Token",

      symbol: `${address.slice(0, 4)}…`,

      decimals: 9,

    },

    priceUSD: 0,

    change24: 0,

    volume24: 0,

    marketCap: 0,

    liquidity: 0,

    holders: 0,

  };

}



export async function getTrendingTokens(

  limit = 20

): Promise<ApiResponse<TokenMarketData[]>> {

  if (isCodexConfigured()) {

    const codexTokens = await getTrendingFromCodex(limit);

    if (codexTokens.length) {

      return { data: codexTokens.slice(0, limit), source: "codex" };

    }

  }



  const dexTokens = await getTrendingFromDexScreener(limit);

  if (dexTokens.length) {

    return { data: dexTokens.slice(0, limit), source: "dexscreener" };

  }



  return { data: FALLBACK_TOKENS.slice(0, limit), source: "demo" };

}



export async function getTokenDetails(

  address: string

): Promise<ApiResponse<TokenMarketData>> {

  if (isCodexConfigured()) {

    const codexToken = await getTokenFromCodex(address);

    if (codexToken) {

      return { data: codexToken, source: "codex" };

    }

  }



  const dexToken = await getTokenFromDexScreener(address);

  if (dexToken) {

    return { data: dexToken, source: "dexscreener" };

  }



  const fallback =

    FALLBACK_TOKENS.find((t) => t.token.address === address) ||

    FALLBACK_TOKENS[0];



  return { data: fallback, source: "demo" };

}



function generateMockBars(hours: number, anchorPrice?: number): OHLCVBar[] {

  const bars: OHLCVBar[] = [];

  const now = Math.floor(Date.now() / 1000);

  let price = anchorPrice && anchorPrice > 0 ? anchorPrice : 1 + Math.random() * 0.5;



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



export async function getTokenBars(

  address: string,

  resolution = "60",

  hours = 24

): Promise<ApiResponse<OHLCVBar[]>> {

  if (isCodexConfigured()) {

    const codexBars = await getBarsFromCodex(address, resolution, hours);

    if (codexBars.length) {

      return { data: codexBars, source: "codex" };

    }

  }



  const token = await getTokenFromDexScreener(address);

  const anchorPrice = token?.priceUSD;



  return {

    data: generateMockBars(hours, anchorPrice),

    source: "demo",

  };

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



export async function getTokenHolders(

  address: string

): Promise<ApiResponse<TokenHolder[]>> {

  if (isCodexConfigured()) {

    try {

      const { holders } = await getHoldersFromCodex(address);

      if (holders.length) {

        return { data: holders, source: "codex" };

      }

    } catch (err) {

      console.error("Codex holders error:", err);

    }

  }



  try {

    const rpcHolders = await getTokenHoldersFromRpc(address);

    if (rpcHolders.length) {

      return { data: rpcHolders, source: "alchemy" };

    }

  } catch (err) {

    console.error("Alchemy holders error:", err);

  }



  return { data: generateMockHolders(), source: "demo" };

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



export async function getLiveTrades(

  address: string

): Promise<ApiResponse<LiveTrade[]>> {

  if (isCodexConfigured()) {

    const token =

      (await getTokenFromCodex(address)) ||

      (await getTokenFromDexScreener(address));

    const codexTrades = await getTradesFromCodex(

      address,

      token?.priceUSD ?? 0

    );

    if (codexTrades.length) {

      return { data: codexTrades, source: "codex" };

    }

  }



  return { data: generateMockTrades(), source: "demo" };

}

