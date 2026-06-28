import type { DataSource } from "@/lib/config";

const LABELS: Record<DataSource, string> = {
  codex: "Codex.io",
  dexscreener: "DexScreener",
  jupiter: "Jupiter",
  demo: "Demo data",
  alchemy: "Alchemy RPC",
};

const COLORS: Record<DataSource, string> = {
  codex: "bg-purple-500/10 text-purple-300 border-purple-500/30",
  dexscreener: "bg-blue-500/10 text-blue-300 border-blue-500/30",
  jupiter: "bg-green-500/10 text-green-300 border-green-500/30",
  demo: "bg-chad-border/50 text-chad-muted border-chad-border",
  alchemy: "bg-orange-500/10 text-orange-300 border-orange-500/30",
};

export function DataSourceBadge({ source }: { source: DataSource }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-full border ${COLORS[source]}`}
    >
      {LABELS[source]}
    </span>
  );
}
