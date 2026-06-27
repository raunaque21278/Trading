"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth, HAS_PRIVY } from "@/providers/AuthProvider";
import { useWallets } from "@privy-io/react-auth/solana";
import type { ConnectedStandardSolanaWallet } from "@privy-io/react-auth/solana";
import type { TokenMarketData, JupiterQuote } from "@/lib/types";
import { getRouteLabels } from "@/lib/jupiter";
import { signAndSendJupiterSwap, solscanTxUrl } from "@/lib/solana-swap";
import { formatSolanaSendError } from "@/lib/solana-rpc";
import { formatUSD, formatPercent } from "@/lib/format";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { isSolMint } from "@/lib/constants";

interface TradePanelProps {
  token: TokenMarketData;
}

function PositionSummary({
  token,
  funded,
}: {
  token: TokenMarketData;
  funded: boolean;
}) {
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
        {funded
          ? "Illustrative position — on-chain token balance not wired yet"
          : "Illustrative position — fund your wallet with SOL to swap"}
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
  const { ready, wallets } = useWallets();
  const wallet = wallets[0];
  return (
    <TradePanelInner
      token={token}
      wallet={wallet}
      walletsReady={ready}
      walletPending={ready && !wallet}
    />
  );
}

function TradePanelInner({
  token,
  wallet,
  walletsReady = true,
  walletPending = false,
}: TradePanelProps & {
  wallet?: ConnectedStandardSolanaWallet;
  walletsReady?: boolean;
  walletPending?: boolean;
}) {
  const { authenticated, login } = useAuth();
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("");
  const [quote, setQuote] = useState<JupiterQuote | null>(null);
  const [routeLabels, setRouteLabels] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [solBalance, setSolBalance] = useState<number | null>(null);
  const isSol = isSolMint(token.token.address);

  useEffect(() => {
    if (!wallet?.address) {
      setSolBalance(null);
      return;
    }

    let cancelled = false;
    void fetch(`/api/wallet/balance?address=${wallet.address}`)
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && typeof json.data?.sol === "number") {
          setSolBalance(json.data.sol);
        }
      })
      .catch(() => {
        if (!cancelled) setSolBalance(null);
      });

    return () => {
      cancelled = true;
    };
  }, [wallet?.address]);

  const fetchQuote = useCallback(async () => {
    if (isSol) {
      setQuote(null);
      setRouteLabels([]);
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setQuote(null);
      setRouteLabels([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        action: side,
        tokenMint: token.token.address,
        amount,
        decimals: String(token.token.decimals || 6),
      });
      const res = await fetch(`/api/swap/quote?${params}`);
      const json = await res.json();
      if (json.error) {
        setError(json.error);
        setQuote(null);
        setRouteLabels([]);
      } else {
        const q = json.data as JupiterQuote;
        setQuote(q);
        setRouteLabels(getRouteLabels(q));
      }
    } catch {
      setError("Failed to fetch Jupiter quote");
    } finally {
      setLoading(false);
    }
  }, [amount, side, token.token.address, token.token.decimals, isSol]);

  useEffect(() => {
    const timer = setTimeout(fetchQuote, 500);
    return () => clearTimeout(timer);
  }, [fetchQuote]);

  const handleSwap = async () => {
    if (!wallet) {
      setError("Solana wallet is still loading. Wait a moment and try again.");
      return;
    }
    if (!quote) return;

    const parsedAmount = parseFloat(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Enter a positive SOL amount (e.g. 0.1).");
      return;
    }

    setSwapping(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/swap/transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quoteResponse: quote,
          userPublicKey: wallet.address,
        }),
      });

      const json = await res.json();
      if (!json.data?.swapTransaction) {
        throw new Error(json.error || "Failed to create swap transaction");
      }

      const { signature, confirmed } = await signAndSendJupiterSwap(
        json.data.swapTransaction,
        wallet
      );

      const explorer = solscanTxUrl(signature);
      setSuccess(
        confirmed
          ? `Swap submitted and confirmed! View on Solscan: ${explorer}`
          : `Swap submitted — confirmation is still pending. Track it on Solscan: ${explorer}`
      );
      setAmount("");
      setQuote(null);
      setRouteLabels([]);

      void fetch("/api/trades/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: wallet.address,
          tokenMint: token.token.address,
          tokenSymbol: token.token.symbol,
          side,
          inputAmount: parseFloat(amount),
          outputAmount: outputAmount ? parseFloat(outputAmount) : 0,
          routeLabels,
          txSignature: signature,
        }),
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : "Swap failed";
      setError(formatSolanaSendError(raw));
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
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-chad-muted uppercase tracking-wide">
            Swap
          </span>
          <DataSourceBadge source="jupiter" />
        </div>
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
        {isSol ? (
          <div className="p-4 bg-chad-border/20 border border-chad-border rounded-xl text-sm text-chad-muted flex-1">
            <p className="font-medium text-foreground mb-2">SOL is your base currency</p>
            <p>
              Jupiter swaps SOL ↔ tokens. To trade, pick a memecoin from the
              trending list on the left — not Wrapped SOL itself.
            </p>
          </div>
        ) : (
          <>
        <div>
          <label className="text-xs text-chad-muted mb-1.5 block">
            {side === "buy" ? "Amount (SOL)" : `Amount (${token.token.symbol})`}
          </label>
          <input
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => {
              const next = e.target.value;
              if (next === "" || parseFloat(next) >= 0) setAmount(next);
            }}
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
          <div className="p-3 bg-chad-border/20 rounded-xl space-y-2">
            <div>
              <div className="text-xs text-chad-muted mb-1">You receive</div>
              <div className="text-lg font-bold">
                {outputAmount} {side === "buy" ? token.token.symbol : "SOL"}
              </div>
            </div>
            {routeLabels.length > 0 && (
              <div className="text-xs text-chad-muted">
                Route: {routeLabels.join(" → ")}
              </div>
            )}
            {quote?.priceImpactPct && (
              <div className="text-xs text-chad-muted">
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
            disabled={
              !quote ||
              swapping ||
              loading ||
              !wallet ||
              !walletsReady ||
              !amount ||
              parseFloat(amount) <= 0
            }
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
                : !walletsReady
                  ? "Loading wallet..."
                  : walletPending
                    ? "Setting up wallet..."
                    : `${side === "buy" ? "Buy" : "Sell"} ${token.token.symbol}`}
          </button>
        )}
          </>
        )}
      </div>

      <div className="p-4 border-t border-chad-border bg-chad-border/10">
        <h4 className="text-xs font-semibold text-chad-muted uppercase tracking-wide mb-3">
          Your Position
        </h4>
        {authenticated ? (
          <PositionSummary
            token={token}
            funded={solBalance !== null && solBalance >= 0.01}
          />
        ) : (
          <p className="text-xs text-chad-muted">
            Sign in to view your position
          </p>
        )}
        {authenticated && wallet && (
          <div className="text-[10px] text-chad-muted mt-2 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono break-all">{wallet.address}</span>
              <button
                type="button"
                onClick={() => void navigator.clipboard.writeText(wallet.address)}
                className="px-2 py-0.5 rounded border border-chad-border hover:border-chad-green text-foreground shrink-0"
              >
                Copy
              </button>
            </div>
            {solBalance !== null && (
              <p className={solBalance < 0.01 ? "text-amber-400" : "text-chad-green"}>
                Balance: {solBalance.toFixed(4)} SOL
              </p>
            )}
            {solBalance !== null && solBalance < 0.01 && (
              <p className="text-amber-400/90 leading-relaxed">
                Send SOL to the address above from Phantom, Coinbase, or another
                wallet (~0.1 SOL is enough to test a swap), then refresh this page.
              </p>
            )}
          </div>
        )}
        {authenticated && walletPending && (
          <p className="text-[10px] text-chad-muted mt-2">
            Creating your Solana wallet…
          </p>
        )}
      </div>
    </div>
  );
}
