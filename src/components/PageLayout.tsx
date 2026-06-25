import type { ReactNode } from "react";
import { Header } from "./Header";
import { TokenBanner } from "./TokenBanner";

export function PageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <TokenBanner position="top" />
      <main className="pt-[7.5rem] pb-16">{children}</main>
      <TokenBanner position="bottom" reverse />
    </div>
  );
}
