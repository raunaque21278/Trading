import Link from "next/link";
import {
  ANDROID_APP_URL,
  DEFAULT_TRADE_PATH,
  IOS_APP_URL,
} from "@/lib/constants";
import { ChadLogo } from "./ChadLogo";

export function Footer() {
  return (
    <footer className="border-t border-chad-border py-12 px-4">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <ChadLogo size={28} href="/" />

        <div className="flex items-center gap-6 text-sm text-chad-muted">
          <Link
            href={DEFAULT_TRADE_PATH}
            prefetch
            className="hover:text-foreground transition-colors"
          >
            Trade
          </Link>
          <a
            href={IOS_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            iOS App
          </a>
          <a
            href={ANDROID_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            Android App
          </a>
        </div>

        <p className="text-xs text-chad-muted">
          &copy; {new Date().getFullYear()} ChadWallet. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
