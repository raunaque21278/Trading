"use client";

import { createContext, useContext, useCallback, type ReactNode } from "react";
import {
  PrivyProvider as PrivyAuthProvider,
  usePrivy,
  useLoginWithOAuth,
} from "@privy-io/react-auth";
import { toSolanaWalletConnectors } from "@privy-io/react-auth/solana";
import { SolanaWalletBootstrap } from "@/providers/SolanaWalletBootstrap";
import { createSolanaRpc, createSolanaRpcSubscriptions } from "@solana/kit";
import { BRAND } from "@/lib/brand";
import { getSolanaRpcUrl } from "@/lib/config";

const PRIVY_APP_ID = process.env.NEXT_PUBLIC_PRIVY_APP_ID;
const HAS_PRIVY =
  Boolean(PRIVY_APP_ID) && PRIVY_APP_ID !== "your_privy_app_id";

const RPC_URL = getSolanaRpcUrl();
const WS_URL = RPC_URL.replace(/^https:\/\//, "wss://").replace(
  /^http:\/\//,
  "ws://"
);

interface AuthContextValue {
  ready: boolean;
  authenticated: boolean;
  login: () => void;
  loginWithGoogle: () => void;
  logout: () => void;
}

const stubAuth: AuthContextValue = {
  ready: true,
  authenticated: false,
  login: () => {
    window.open("https://dashboard.privy.io", "_blank", "noopener,noreferrer");
  },
  loginWithGoogle: () => {
    window.open("https://dashboard.privy.io", "_blank", "noopener,noreferrer");
  },
  logout: () => {},
};

const AuthContext = createContext<AuthContextValue>(stubAuth);

function PrivyAuthBridge({ children }: { children: ReactNode }) {
  const { ready, authenticated, login, logout } = usePrivy();
  const { initOAuth } = useLoginWithOAuth();

  const loginWithGoogle = useCallback(async () => {
    try {
      await initOAuth({ provider: "google" });
    } catch (err) {
      console.error("Google login failed:", err);
      // Fall back to Privy modal with whatever login methods are enabled
      login();
    }
  }, [initOAuth, login]);

  return (
    <AuthContext.Provider
      value={{ ready, authenticated, login, loginWithGoogle, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function PrivyWrapper({ children }: { children: ReactNode }) {
  return (
    <PrivyAuthProvider
      appId={PRIVY_APP_ID!}
      config={{
        appearance: {
          theme: "dark",
          accentColor: "#22c55e",
          logo: BRAND.logo.dark,
          walletChainType: "solana-only",
        },
        // Login methods are controlled in the Privy Dashboard (Login methods → Socials).
        // Enable Google + Apple there, then "Sign in with Google" will redirect to Google OAuth.
        legal: {
          termsAndConditionsUrl: null,
          privacyPolicyUrl: null,
        },
        embeddedWallets: {
          solana: {
            createOnLogin: "all-users",
          },
        },
        externalWallets: {
          solana: {
            connectors: toSolanaWalletConnectors(),
          },
        },
        solana: {
          rpcs: {
            "solana:mainnet": {
              rpc: createSolanaRpc(RPC_URL),
              rpcSubscriptions: createSolanaRpcSubscriptions(WS_URL),
            },
          },
        },
      }}
    >
      <PrivyAuthBridge>
        <SolanaWalletBootstrap />
        {children}
      </PrivyAuthBridge>
    </PrivyAuthProvider>
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  if (!HAS_PRIVY) {
    return (
      <AuthContext.Provider value={stubAuth}>{children}</AuthContext.Provider>
    );
  }

  return <PrivyWrapper>{children}</PrivyWrapper>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export { HAS_PRIVY };
