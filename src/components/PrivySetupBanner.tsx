"use client";

import { HAS_PRIVY } from "@/providers/AuthProvider";

export function PrivySetupBanner() {
  if (HAS_PRIVY) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-lg">
      <div className="rounded-xl border border-chad-green/40 bg-chad-card px-4 py-3 shadow-lg">
        <p className="text-sm font-semibold text-chad-green">Sign-in not configured</p>
        <p className="mt-1 text-xs text-chad-muted leading-relaxed">
          Add your Privy App ID to{" "}
          <code className="text-foreground">.env.local</code>, then restart the dev server.
        </p>
        <a
          href="https://dashboard.privy.io"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-xs font-medium text-chad-green hover:underline"
        >
          Get a free key at dashboard.privy.io →
        </a>
      </div>
    </div>
  );
}
