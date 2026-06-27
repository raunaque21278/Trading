import { Connection } from "@solana/web3.js";
import { getSolanaRpcUrl } from "@/lib/config";

const PUBLIC_SOLANA_RPC = "https://api.mainnet-beta.solana.com";

function getRpcEndpoints(): string[] {
  const primary = getSolanaRpcUrl();
  return primary === PUBLIC_SOLANA_RPC
    ? [primary]
    : [primary, PUBLIC_SOLANA_RPC];
}

function isRetryableRpcError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return (
    message.includes("503") ||
    message.includes("429") ||
    message.includes("Unable to complete request") ||
    message.includes("ECONNRESET") ||
    message.includes("fetch failed")
  );
}

export async function withRpcFallback<T>(
  fn: (connection: Connection) => Promise<T>
): Promise<T> {
  const endpoints = getRpcEndpoints();
  let lastError: unknown;

  for (const endpoint of endpoints) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const connection = new Connection(endpoint, "confirmed");
        return await fn(connection);
      } catch (err) {
        lastError = err;
        if (!isRetryableRpcError(err) || attempt === 1) {
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
    }
  }

  throw lastError;
}

export function createSolanaConnection(): Connection {
  return new Connection(getSolanaRpcUrl(), "confirmed");
}

export async function confirmSignature(
  connection: Connection,
  signature: string,
  timeoutMs = 90_000
): Promise<void> {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    const { value } = await connection.getSignatureStatuses([signature], {
      searchTransactionHistory: true,
    });
    const status = value[0];

    if (status?.err) {
      throw new Error(`Transaction failed on-chain: ${JSON.stringify(status.err)}`);
    }

    if (
      status &&
      (status.confirmationStatus === "confirmed" ||
        status.confirmationStatus === "finalized")
    ) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  throw new Error("Transaction confirmation timed out");
}

export async function sendSignedTransaction(
  signedTransactionBase64: string
): Promise<{ signature: string; confirmed: boolean }> {
  return withRpcFallback(async (connection) => {
    const bytes = Buffer.from(signedTransactionBase64, "base64");

    const signature = await connection.sendRawTransaction(bytes, {
      skipPreflight: false,
      maxRetries: 3,
    });

    try {
      await confirmSignature(connection, signature);
      return { signature, confirmed: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes("timed out")) {
        return { signature, confirmed: false };
      }
      throw err;
    }
  });
}

export function solscanTxUrl(signature: string): string {
  return `https://solscan.io/tx/${signature}`;
}

export function formatSolanaSendError(message: string): string {
  const lower = message.toLowerCase();

  if (
    lower.includes("no record of a prior credit") ||
    lower.includes("insufficient funds") ||
    lower.includes("insufficient lamports") ||
    lower.includes("attempt to debit an account")
  ) {
    return "Your wallet has no SOL (or not enough for this swap + fees). Send SOL to your wallet address below, then try again.";
  }

  if (
    lower.includes("blockhash not found") ||
    lower.includes("block height exceeded") ||
    lower.includes("expired")
  ) {
    return "Quote expired — change the amount slightly and try again.";
  }

  if (lower.includes("simulation failed")) {
    return "Transaction simulation failed. Usually this means insufficient SOL in your embedded wallet.";
  }

  return message;
}

export async function getWalletSolBalance(address: string): Promise<number> {
  const { PublicKey, LAMPORTS_PER_SOL } = await import("@solana/web3.js");

  return withRpcFallback(async (connection) => {
    const lamports = await connection.getBalance(new PublicKey(address));
    return lamports / LAMPORTS_PER_SOL;
  });
}
