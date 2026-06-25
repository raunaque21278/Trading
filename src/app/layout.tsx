import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClientProviders } from "@/providers/ClientProviders";
import { BRAND } from "@/lib/brand";
import "./globals.css";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ChadWallet | Social Crypto Trading on Solana",
  description:
    "Trade any Solana token in seconds. Social-first trading app with zero complexity.",
  icons: { icon: BRAND.logo.dark, apple: BRAND.logo.dark },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ClientProviders>{children}</ClientProviders>      </body>
    </html>
  );
}
