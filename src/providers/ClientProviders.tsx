"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

const AuthProvider = dynamic(
  () =>
    import("@/providers/AuthProvider").then((mod) => ({
      default: mod.AuthProvider,
    })),
  { ssr: false }
);

const PrivySetupBanner = dynamic(
  () =>
    import("@/components/PrivySetupBanner").then((mod) => ({
      default: mod.PrivySetupBanner,
    })),
  { ssr: false }
);

export function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <PrivySetupBanner />
    </AuthProvider>
  );
}
