import { JUPITER_QUOTE_API, JUPITER_SWAP_API, SOL_MINT } from "./constants";
import type { JupiterQuote } from "./types";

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

    const res = await fetch(`${JUPITER_QUOTE_API}?${params}`);
    if (!res.ok) return null;
    return (await res.json()) as JupiterQuote;
  } catch (err) {
    console.error("Jupiter quote error:", err);
    return null;
  }
}

export async function getSwapTransaction(
  quoteResponse: JupiterQuote,
  userPublicKey: string
): Promise<{ swapTransaction: string } | null> {
  try {
    const res = await fetch(JUPITER_SWAP_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quoteResponse,
        userPublicKey,
        wrapAndUnwrapSol: true,
        dynamicComputeUnitLimit: true,
        prioritizationFeeLamports: "auto",
      }),
    });

    if (!res.ok) return null;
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
  tokenAmount: string
): Promise<JupiterQuote | null> {
  return getSwapQuote(tokenMint, SOL_MINT, tokenAmount);
}
