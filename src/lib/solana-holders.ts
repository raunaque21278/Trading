import { Connection, PublicKey } from "@solana/web3.js";
import type { TokenHolder } from "@/lib/types";
import { withRpcFallback } from "@/lib/solana-rpc";

export async function getTokenHoldersFromRpc(
  mintAddress: string
): Promise<TokenHolder[]> {
  const mint = new PublicKey(mintAddress);

  return withRpcFallback(async (connection: Connection) => {
    const [largest, supply] = await Promise.all([
      connection.getTokenLargestAccounts(mint),
      connection.getTokenSupply(mint),
    ]);

    const total = parseFloat(supply.value.uiAmountString || "0");

    return largest.value
      .filter((account) => (account.uiAmount ?? 0) > 0)
      .map((account) => {
        const balance = account.uiAmount ?? 0;
        return {
          address: account.address.toBase58(),
          balance,
          percentage: total > 0 ? (balance / total) * 100 : 0,
        };
      });
  });
}
