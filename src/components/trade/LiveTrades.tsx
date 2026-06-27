"use client";

import type { LiveTrade } from "@/lib/types";
import type { DataSource } from "@/lib/config";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { formatNumber, timeAgo } from "@/lib/format";

interface LiveTradesProps {
  trades: LiveTrade[];
  symbol: string;
  source?: DataSource;
}

export function LiveTrades({ trades, symbol, source }: LiveTradesProps) {
  return (
    <div className="bg-chad-card border border-chad-border rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-chad-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm">Live Trades</h3>
          <span className="flex items-center gap-1.5 text-xs text-chad-green">
            <span className="w-1.5 h-1.5 bg-chad-green rounded-full animate-pulse" />
            Live
          </span>
        </div>
        {source && <DataSourceBadge source={source} />}
      </div>

      <div className="max-h-72 overflow-y-auto">
        {trades.length === 0 ? (
          <div className="p-6 text-center text-sm text-chad-muted">
            Waiting for live trades...
          </div>
        ) : (
          trades.map((trade, index) => (
            <div
              key={`${trade.id}-${index}`}
              className="flex items-center justify-between px-4 py-2.5 border-b border-chad-border/30 text-sm hover:bg-chad-border/20"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`text-xs font-bold uppercase px-2 py-0.5 rounded shrink-0 ${
                    trade.type === "buy"
                      ? "bg-chad-green/10 text-chad-green"
                      : "bg-red-400/10 text-red-400"
                  }`}
                >
                  {trade.type}
                </span>
                <span className="font-semibold text-xs truncate">
                  {formatNumber(trade.amount, 0)} {symbol}
                </span>
              </div>
              <div className="text-right shrink-0 ml-2">
                <div className="font-mono text-xs text-chad-muted">
                  {trade.wallet}
                </div>
                <div className="text-xs text-chad-muted">
                  {timeAgo(trade.timestamp)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
