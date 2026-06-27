import {
  Connection,
  Transaction,
  TransactionMessage,
  VersionedTransaction,
} from "@solana/web3.js";
import type { ConnectedStandardSolanaWallet } from "@privy-io/react-auth/solana";
import { getSolanaRpcUrl } from "@/lib/config";
import { solscanTxUrl } from "@/lib/solana-rpc";

function isAltResolutionError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return (
    message.includes("address lookup tables unknown") ||
    message.includes("address lookup table") ||
    message.includes("AddressLookupTable")
  );
}

function createReadOnlyConnection(): Connection {
  // HTTP-only reads for ALT resolution — no browser WebSocket subscriptions.
  return new Connection(getSolanaRpcUrl(), "confirmed");
}

async function versionedToLegacyTransaction(
  serialized: Uint8Array,
  connection: Connection
): Promise<Transaction> {
  const vtx = VersionedTransaction.deserialize(serialized);

  if (vtx.message.addressTableLookups.length === 0) {
    const message = TransactionMessage.decompile(vtx.message);
    const legacy = new Transaction();
    legacy.feePayer = message.payerKey;
    legacy.recentBlockhash = message.recentBlockhash!;
    legacy.add(...message.instructions);
    return legacy;
  }

  const altAccounts = await Promise.all(
    vtx.message.addressTableLookups.map((lookup) =>
      connection.getAddressLookupTable(lookup.accountKey)
    )
  );

  const resolved = altAccounts
    .map((result) => result.value)
    .filter((account): account is NonNullable<typeof account> => account !== null);

  if (resolved.length !== vtx.message.addressTableLookups.length) {
    throw new Error("Could not load Jupiter address lookup tables from RPC");
  }

  const message = TransactionMessage.decompile(vtx.message, {
    addressLookupTableAccounts: resolved,
  });

  const legacy = new Transaction();
  legacy.feePayer = message.payerKey;
  legacy.recentBlockhash = message.recentBlockhash!;
  legacy.add(...message.instructions);
  return legacy;
}

async function signSwapTransaction(
  swapTransactionBase64: string,
  wallet: ConnectedStandardSolanaWallet
): Promise<Uint8Array> {
  const connection = createReadOnlyConnection();
  const txBytes = Uint8Array.from(Buffer.from(swapTransactionBase64, "base64"));

  try {
    const { signedTransaction } = await wallet.signTransaction({
      transaction: txBytes,
      chain: "solana:mainnet",
    });
    return signedTransaction;
  } catch (err) {
    if (!isAltResolutionError(err)) {
      throw err;
    }
  }

  const legacyTx = await versionedToLegacyTransaction(txBytes, connection);
  const unsigned = legacyTx.serialize({
    requireAllSignatures: false,
    verifySignatures: false,
  });

  const { signedTransaction } = await wallet.signTransaction({
    transaction: Uint8Array.from(unsigned),
    chain: "solana:mainnet",
  });

  return signedTransaction;
}

export async function signAndSendJupiterSwap(
  swapTransactionBase64: string,
  wallet: ConnectedStandardSolanaWallet
): Promise<{ signature: string; confirmed: boolean }> {
  const signedTransaction = await signSwapTransaction(
    swapTransactionBase64,
    wallet
  );

  const res = await fetch("/api/swap/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      signedTransaction: Buffer.from(signedTransaction).toString("base64"),
    }),
  });

  const json = await res.json();
  if (!res.ok || !json.data?.signature) {
    throw new Error(json.error || "Failed to broadcast swap transaction");
  }

  return {
    signature: json.data.signature as string,
    confirmed: Boolean(json.data.confirmed),
  };
}

export { solscanTxUrl };
