import { JUPITER_QUOTE_API, JUPITER_SWAP_API, SOL_MINT } from "./constants";
import type { JupiterQuote } from "./types";

function jupiterHeaders(json = false): HeadersInit {
  const key = process.env.JUPITER_API_KEY;
  const headers: Record<string, string> = {};

  if (json) headers["Content-Type"] = "application/json";
  if (key && key !== "your_jupiter_api_key") {
    headers["x-api-key"] = key;
  }

  return headers;
}

export async function getSwapQuote(
  inputMint: string,
  outputMint: string,
  amount: string,
  slippageBps = 50
): Promise<JupiterQuote | null> {
  try {
    const params = new URLSearchParams({
      inputMint,
      outputMint,
      amount,
      slippageBps: String(slippageBps),
    });

    const res = await fetch(`${JUPITER_QUOTE_API}?${params}`, {
      headers: jupiterHeaders(),
      cache: "no-store",
    });
    if (!res.ok) {
      const err = await res.text();
      console.error("Jupiter quote failed:", res.status, err);
      return null;
    }
    return (await res.json()) as JupiterQuote;
  } catch (err) {
    console.error("Jupiter quote error:", err);
    return null;
  }
}

export function getRouteLabels(quote: JupiterQuote): string[] {
  const labels = (quote.routePlan || [])
    .map((step) => step.swapInfo?.label)
    .filter((label): label is string => Boolean(label));

  return labels.length ? [...new Set(labels)] : ["Jupiter"];
}

export async function getSwapTransaction(
  quoteResponse: JupiterQuote,
  userPublicKey: string,
  options?: { asLegacyTransaction?: boolean }
): Promise<{ swapTransaction: string } | null> {
  try {
    const res = await fetch(JUPITER_SWAP_API, {
      method: "POST",
      headers: jupiterHeaders(true),
      body: JSON.stringify({
        quoteResponse,
        userPublicKey,
        wrapAndUnwrapSol: true,
        dynamicComputeUnitLimit: true,
        prioritizationFeeLamports: "auto",
        asLegacyTransaction: options?.asLegacyTransaction ?? false,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Jupiter swap failed:", res.status, err);
      return null;
    }
    return (await res.json()) as { swapTransaction: string };
  } catch (err) {
    console.error("Jupiter swap error:", err);
    return null;
  }
}

export async function getBuyQuote(
  tokenMint: string,
  solAmount: number
): Promise<JupiterQuote | null> {
  const lamports = Math.floor(solAmount * 1e9).toString();
  return getSwapQuote(SOL_MINT, tokenMint, lamports);
}

export async function getSellQuote(
  tokenMint: string,
  tokenAmount: number,
  decimals = 6
): Promise<JupiterQuote | null> {
  const raw = Math.floor(tokenAmount * Math.pow(10, decimals)).toString();
  if (raw === "0") return null;
  return getSwapQuote(tokenMint, SOL_MINT, raw);
}
