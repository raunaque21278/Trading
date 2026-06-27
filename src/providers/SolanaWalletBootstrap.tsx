"use client";

import { useEffect, useRef } from "react";
import { usePrivy, type User } from "@privy-io/react-auth";
import { useWallets, useCreateWallet } from "@privy-io/react-auth/solana";

function hasEmbeddedSolanaWallet(user: User | null): boolean {
  if (!user) return false;

  return user.linkedAccounts.some(
    (account) =>
      account.type === "wallet" &&
      account.chainType === "solana" &&
      account.walletClientType === "privy"
  );
}

/**
 * Google/Apple OAuth skips Privy's modal login, so createOnLogin never runs.
 * Create a wallet only when the user has none linked yet.
 */
export function SolanaWalletBootstrap() {
  const { authenticated, user } = usePrivy();
  const { ready, wallets } = useWallets();
  const { createWallet } = useCreateWallet();
  const creatingRef = useRef(false);

  useEffect(() => {
    if (
      !authenticated ||
      !ready ||
      wallets.length > 0 ||
      hasEmbeddedSolanaWallet(user) ||
      creatingRef.current
    ) {
      return;
    }

    creatingRef.current = true;
    void createWallet()
      .catch((err) => {
        const message = err instanceof Error ? err.message : String(err);
        if (!message.includes("already has an embedded wallet")) {
          console.warn("Failed to create Solana embedded wallet:", message);
        }
        creatingRef.current = false;
      });
  }, [authenticated, ready, wallets.length, user, createWallet]);

  return null;
}
