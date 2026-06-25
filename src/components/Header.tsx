"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { ChadLogo } from "./ChadLogo";

export function Header() {
  const { ready, authenticated, loginWithGoogle, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-chad-border">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <ChadLogo size={36} />

        <nav className="hidden md:flex items-center gap-8 text-sm text-chad-muted">
          <Link href="#features" className="hover:text-foreground transition-colors">
            Features
          </Link>
          <Link href="#social" className="hover:text-foreground transition-colors">
            Social
          </Link>
          <button
            onClick={() => router.push("/trade")}
            className="hover:text-foreground transition-colors"
          >
            Trade
          </button>
        </nav>

        <div className="flex items-center gap-3">
          {ready &&
            (authenticated ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => router.push("/trade")}
                  className="hidden sm:block px-4 py-2 text-sm font-medium bg-chad-green text-black rounded-full hover:bg-chad-green-dim transition-colors"
                >
                  Start Trading
                </button>
                <button
                  onClick={logout}
                  className="px-4 py-2 text-sm font-medium border border-chad-border rounded-full hover:border-chad-green transition-colors"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={loginWithGoogle}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold bg-chad-green text-black rounded-full hover:bg-chad-green-dim transition-colors glow-green"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Sign in with Google
              </button>
            ))}
        </div>
      </div>
    </header>
  );
}
