"use client";

import Link from "next/link";
import { DEFAULT_TRADE_PATH } from "@/lib/constants";
import { useAuth } from "@/providers/AuthProvider";
import { AppStoreButtons } from "./AppStoreButtons";

export function CTASection() {
  const { login } = useAuth();

  return (
    <section id="social" className="py-24 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl sm:text-5xl font-black tracking-tight mb-6">
          a trading app
          <br />
          <span className="gradient-text">for the rest of us</span>
        </h2>
        <p className="text-lg text-chad-muted mb-10">
          Join thousands of traders making their name on ChadWallet
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
          <Link
            href={DEFAULT_TRADE_PATH}
            prefetch
            className="px-8 py-4 text-lg font-bold bg-chad-green text-black rounded-full hover:bg-chad-green-dim transition-all"
          >
            Start Trading
          </Link>
          <button
            onClick={login}
            className="px-8 py-4 text-lg font-semibold border border-chad-border rounded-full hover:border-chad-green transition-colors"
          >
            Sign In Free
          </button>
        </div>

        <AppStoreButtons size="sm" />
      </div>
    </section>
  );
}
