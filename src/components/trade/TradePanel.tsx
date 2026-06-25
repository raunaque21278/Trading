"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth, HAS_PRIVY } from "@/providers/AuthProvider";
import { useWallets } from "@privy-io/react-auth/solana";
import type { ConnectedStandardSolanaWallet } from "@privy-io/react-auth/solana";
import type { TokenMarketData, JupiterQuote } from "@/lib/types";
import { formatUSD, formatPercent } from "@/lib/format";

interface TradePanelProps {
  token: TokenMarketData;
}

function PositionSummary({ token }: { token: TokenMarketData }) {
  const targetValue = 240;
  const mockAmount =
    token.priceUSD > 0
      ? Math.round(targetValue / token.priceUSD)
      : 100;
  const mockValue = mockAmount * token.priceUSD;
  const mockPnlPct = 12;

  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between">
        <span className="text-chad-muted">Amount</span>
        <span className="font-medium">
          {mockAmount.toLocaleString()} {token.token.symbol}
        </span>
      </div>
      <div className="flex justify-between">
        <span className="text-chad-muted">Value</span>
        <span className="font-medium">{formatUSD(mockValue)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-chad-muted">PnL</span>
        <span className="text-chad-green font-medium">
          {formatPercent(mockPnlPct)}
        </span>
      </div>
      <p className="text-[10px] text-chad-muted pt-1 border-t border-chad-border/30">
        Demo position — connect wallet for live balances
      </p>
    </div>
  );
}

export function TradePanel({ token }: TradePanelProps) {
  if (HAS_PRIVY) {
    return <TradePanelWithWallet token={token} />;
  }

  return <TradePanelInner token={token} wallet={undefined} />;
}

function TradePanelWithWallet({ token }: TradePanelProps) {
  const { wallets } = useWallets();
  return <TradePanelInner token={token} wallet={wallets[0]} />;
}

function TradePanelInner({
  token,
  wallet,
}: TradePanelProps & { wallet?: ConnectedStandardSolanaWallet }) {
  const { authenticated, login } = useAuth();
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("");
  const [quote, setQuote] = useState<JupiterQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchQuote = useCallback(async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setQuote(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        action: side,
        tokenMint: token.token.address,
        amount,
      });
      const res = await fetch(`/api/swap/quote?${params}`);
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        setQuote(null);
      } else {
        setQuote(data);
      }
    } catch {
      setError("Failed to fetch quote");
    } finally {
      setLoading(false);
    }
  }, [amount, side, token.token.address]);

  useEffect(() => {
    const timer = setTimeout(fetchQuote, 500);
    return () => clearTimeout(timer);
  }, [fetchQuote]);

  const handleSwap = async () => {
    if (!wallet || !quote) return;

    setSwapping(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("https://quote-api.jup.ag/v6/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quoteResponse: quote,
          userPublicKey: wallet.address,
          wrapAndUnwrapSol: true,
          dynamicComputeUnitLimit: true,
          prioritizationFeeLamports: "auto",
        }),
      });

      const swapData = await res.json();
      if (!swapData.swapTransaction) {
        throw new Error("Failed to create swap transaction");
      }

      const txBytes = Uint8Array.from(
        Buffer.from(swapData.swapTransaction, "base64")
      );

      const result = await wallet.signAndSendTransaction({
        transaction: txBytes,
        chain: "solana:mainnet",
      });

      const sigPreview = Buffer.from(result.signature)
        .toString("base64")
        .slice(0, 12);

      setSuccess(`Swap successful! Tx: ${sigPreview}...`);
      setAmount("");
      setQuote(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Swap failed");
    } finally {
      setSwapping(false);
    }
  };

  const outputAmount = quote
    ? side === "buy"
      ? (
          parseInt(quote.outAmount) / Math.pow(10, token.token.decimals || 6)
        ).toFixed(4)
      : (parseInt(quote.outAmount) / 1e9).toFixed(6)
    : null;

  return (
    <div className="bg-chad-card border border-chad-border rounded-2xl overflow-hidden h-full flex flex-col">
      <div className="p-4 border-b border-chad-border">
        <div className="flex gap-1 p-1 bg-chad-border/30 rounded-xl">
          <button
            onClick={() => setSide("buy")}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${
              side === "buy"
                ? "bg-chad-green text-black"
                : "text-chad-muted hover:text-foreground"
            }`}
          >
            Buy
          </button>
          <button
            onClick={() => setSide("sell")}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${
              side === "sell"
                ? "bg-red-500 text-white"
                : "text-chad-muted hover:text-foreground"
            }`}
          >
            Sell
          </button>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-4">
        <div>
          <label className="text-xs text-chad-muted mb-1.5 block">
            {side === "buy" ? "Amount (SOL)" : `Amount (${token.token.symbol})`}
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-chad-border/30 border border-chad-border rounded-xl text-lg font-medium focus:outline-none focus:border-chad-green transition-colors"
          />
          <div className="flex gap-2 mt-2">
            {side === "buy"
              ? ["0.1", "0.5", "1", "5"].map((val) => (
                  <button
                    key={val}
                    onClick={() => setAmount(val)}
                    className="px-3 py-1 text-xs border border-chad-border rounded-lg hover:border-chad-green transition-colors"
                  >
                    {val} SOL
                  </button>
                ))
              : ["25%", "50%", "75%", "100%"].map((val) => (
                  <button
                    key={val}
                    className="px-3 py-1 text-xs border border-chad-border rounded-lg hover:border-chad-green transition-colors"
                  >
                    {val}
                  </button>
                ))}
          </div>
        </div>

        {outputAmount && (
          <div className="p-3 bg-chad-border/20 rounded-xl">
            <div className="text-xs text-chad-muted mb-1">You receive</div>
            <div className="text-lg font-bold">
              {outputAmount} {side === "buy" ? token.token.symbol : "SOL"}
            </div>
            {quote?.priceImpactPct && (
              <div className="text-xs text-chad-muted mt-1">
                Price impact: {parseFloat(quote.priceImpactPct).toFixed(2)}%
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-sm text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-chad-green/10 border border-chad-green/30 rounded-xl text-sm text-chad-green">
            {success}
          </div>
        )}

        {!authenticated ? (
          <button
            onClick={login}
            className="w-full py-3.5 font-bold bg-chad-green text-black rounded-xl hover:bg-chad-green-dim transition-colors mt-auto"
          >
            Sign In to Trade
          </button>
        ) : (
          <button
            onClick={handleSwap}
            disabled={!quote || swapping || loading}
            className={`w-full py-3.5 font-bold rounded-xl transition-colors mt-auto disabled:opacity-50 disabled:cursor-not-allowed ${
              side === "buy"
                ? "bg-chad-green text-black hover:bg-chad-green-dim"
                : "bg-red-500 text-white hover:bg-red-600"
            }`}
          >
            {swapping
              ? "Swapping..."
              : loading
                ? "Getting quote..."
                : `${side === "buy" ? "Buy" : "Sell"} ${token.token.symbol}`}
          </button>
        )}
      </div>

      <div className="p-4 border-t border-chad-border bg-chad-border/10">
        <h4 className="text-xs font-semibold text-chad-muted uppercase tracking-wide mb-3">
          Your Position
        </h4>
        {authenticated && wallet ? (
          <PositionSummary token={token} />
        ) : (
          <p className="text-xs text-chad-muted">
            Sign in to view your position
          </p>
        )}
      </div>
    </div>
  );
}
