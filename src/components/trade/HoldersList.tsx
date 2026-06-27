"use client";

import type { TokenHolder } from "@/lib/types";
import type { DataSource } from "@/lib/config";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { shortenAddress } from "@/lib/format";

interface HoldersListProps {
  holders: TokenHolder[];
  source?: DataSource;
}

export function HoldersList({ holders, source }: HoldersListProps) {
  return (
    <div className="bg-chad-card border border-chad-border rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-chad-border flex items-center justify-between">
        <h3 className="font-semibold text-sm">Top Holders</h3>
        {source && <DataSourceBadge source={source} />}
      </div>

      <div className="grid grid-cols-[1fr_auto_auto] gap-2 px-4 py-2 border-b border-chad-border/50 text-xs font-semibold text-chad-muted uppercase tracking-wide">
        <span>Wallet</span>
        <span className="text-right w-16">%</span>
        <span className="text-right w-20 hidden sm:block">Balance</span>
      </div>

      <div className="max-h-72 overflow-y-auto">
        {holders.length === 0 ? (
          <div className="p-6 text-center text-sm text-chad-muted">
            Loading holder data...
          </div>
        ) : (
          holders.map((holder, i) => (
            <div
              key={`${holder.address}-${i}`}
              className="grid grid-cols-[1fr_auto_auto] gap-2 items-center px-4 py-2.5 border-b border-chad-border/30 text-sm hover:bg-chad-border/20"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs text-chad-muted w-4 shrink-0">
                  {i + 1}
                </span>
                <span className="font-mono text-xs truncate">
                  {shortenAddress(holder.address, 6)}
                </span>
              </div>
              <span className="text-right font-medium w-16">
                {holder.percentage.toFixed(1)}%
              </span>
              <span className="text-right text-xs text-chad-muted w-20 hidden sm:block">
                {holder.balance >= 1_000_000
                  ? `${(holder.balance / 1_000_000).toFixed(2)}M`
                  : holder.balance >= 1_000
                    ? `${(holder.balance / 1_000).toFixed(1)}K`
                    : holder.balance.toFixed(0)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
