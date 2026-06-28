"use client";

import Link from "next/link";
import { DEFAULT_TRADE_PATH } from "@/lib/constants";
import { useAuth } from "@/providers/AuthProvider";
import { AppStoreButtons } from "./AppStoreButtons";
import { ScreenshotCarousel } from "./ScreenshotCarousel";
import { SocialProof } from "./SocialProof";

export function Hero() {
  const { loginWithGoogle } = useAuth();

  return (
    <section className="relative py-12 px-4 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(59,158,255,0.15)_0%,_transparent_55%)]" />
      <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-[radial-gradient(ellipse_at_bottom,_rgba(110,231,183,0.08)_0%,_transparent_60%)]" />

      <div className="relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <div className="text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 text-sm border border-chad-border rounded-full bg-chad-card/50">
            <span className="w-2 h-2 bg-chad-green rounded-full animate-pulse" />
            Now live on Solana
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.05] mb-5">
            Find the next
            <br />
            <span className="gradient-text">100x memecoins</span> here
          </h1>

          <p className="text-lg text-chad-muted max-w-xl mx-auto lg:mx-0 mb-6">
            Get ChadWallet today. Never miss the next breakout — trade any
            Solana token in seconds with zero complexity.
          </p>

          <SocialProof />

          <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4 mb-6">
            <Link
              href={DEFAULT_TRADE_PATH}
              prefetch
              className="px-8 py-4 text-lg font-bold bg-chad-green text-black rounded-full hover:bg-chad-green-dim transition-all glow-green"
            >
              Start Trading
            </Link>
            <button
              onClick={loginWithGoogle}
              className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold border border-chad-border rounded-full hover:border-chad-green transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Sign in with Google
            </button>
          </div>

          <AppStoreButtons />
        </div>

        <ScreenshotCarousel />
      </div>
    </section>
  );
}
