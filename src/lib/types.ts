import type { DataSource } from "./config";

export interface TokenInfo {
  address: string;
  name: string;
  symbol: string;
  imageUrl?: string;
  decimals?: number;
}

export interface TokenMarketData {
  token: TokenInfo;
  priceUSD: number;
  change24: number;
  volume24: number;
  marketCap: number;
  liquidity: number;
  holders: number;
}

export interface OHLCVBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TokenHolder {
  address: string;
  balance: number;
  percentage: number;
}

export interface LiveTrade {
  id: string;
  type: "buy" | "sell";
  amount: number;
  priceUSD: number;
  totalUSD: number;
  wallet: string;
  timestamp: number;
}

export interface UserPosition {
  balance: number;
  valueUSD: number;
  avgBuyPrice: number;
  pnl: number;
  pnlPercent: number;
}

export interface JupiterQuote {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  priceImpactPct: string;
  routePlan: JupiterRouteStep[];
}

export interface JupiterRouteStep {
  swapInfo?: {
    label?: string;
    ammKey?: string;
    inputMint?: string;
    outputMint?: string;
    inAmount?: string;
    outAmount?: string;
  };
}

export interface ApiResponse<T> {
  data: T;
  source: DataSource;
}
