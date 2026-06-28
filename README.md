# ChadWallet

A fomo.family-inspired social crypto trading web app for Solana, built as a take-home project for the Founding Engineer role at ChadWallet.

## Live Preview

Deploy to Vercel and share the URL. See [Deployment](#deployment) below.

## Features

- **Landing page** — fomo.family-style hero, features grid, app store links, rotating token banners
- **Privy auth** — Sign in with Apple / Google, embedded Solana wallet
- **Token banners** — Scrolling top/bottom tickers powered by Codex.io; tap to trade
- **Trading page**
  - Left: trending tokens list
  - Center: token info, OHLCV chart (lightweight-charts), top holders, live trades
  - Right: buy/sell via Jupiter aggregator, user position panel
- **Real data** — Codex.io (trending, prices, charts, holders, trades), Jupiter (swaps), Alchemy RPC (Solana)

## Tech Stack

| Service | Purpose | Required | Used for |
|---------|---------|----------|----------|
| **Next.js** | Frontend framework | ✅ Yes | App routing, API routes, SSR |
| **Tailwind CSS** | Styling | ✅ Yes | Landing + trading UI |
| **Privy** | Google/Apple login + Solana wallet | ✅ Yes | Auth, embedded wallet, sign swaps |
| **Alchemy RPC** | Solana blockchain + on-chain reads | ✅ Yes | Privy wallet RPC, top holders, tx broadcast |
| **Codex.io** | Token data API (GraphQL) | ✅ Yes | Trending, prices, OHLCV charts, holders, live trades |
| **Jupiter v1** | Swap aggregator | ⭐ Core for trading | Buy/Sell quotes, best route, swap tx |
| **DexScreener** | Market data fallback | Optional | Fallback trending/prices if Codex unavailable |
| **lightweight-charts** | Chart library | Optional | TradingView alternative for price charts |
| **Supabase** | Database | Optional | Persist trade history after Jupiter swaps |
| **Vercel** | Deployment | ✅ Yes | Production hosting |

UI badges on each panel show the active data source (Codex, Jupiter, etc.).

## How data flows

### Jupiter (Buy / Sell) ⭐
```
User enters 1 SOL → /api/swap/quote (Jupiter) → best route shown (e.g. Raydium)
                 → /api/swap/transaction (Jupiter) → unsigned tx
                 → Privy wallet signs → swap executes on Solana
```

### Codex.io (trading page data) ⭐
```
Trending list → filterTokens (Solana, trendingScore24)
Token info    → filterTokens by token address
Chart         → getTokenBars (OHLCV)
Holders       → holders query
Live Trades   → getTokenEvents (buy/sell feed)
```

### Trading page (middle panel)
```
Chart       → Codex getTokenBars (or demo fallback)
Holders     → Codex holders (or Alchemy RPC fallback)
Live Trades → Codex getTokenEvents (or demo fallback)
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in your keys (all services have free tiers):

```bash
cp .env.example .env.local
```

| Variable | Where to get it |
|----------|-----------------|
| `NEXT_PUBLIC_PRIVY_APP_ID` | [Privy Dashboard](https://dashboard.privy.io) — enable Google & Apple login, Solana embedded wallets |
| `CODEX_API_KEY` | [Codex.io](https://docs.codex.io/) — GraphQL API for token data |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | [Alchemy](https://dashboard.alchemy.com) — Solana mainnet endpoint |
| `JUPITER_API_KEY` | Optional — [Jupiter Portal](https://developers.jup.ag/) — higher swap rate limits |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional — [Supabase](https://supabase.com) — run `supabase/trade_history.sql` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional — Supabase anon key |

### 3. Brand assets

Download ChadWallet brand assets from the [Google Drive folder](https://drive.google.com/drive/folders/1j4PZng-sJHxqAATUF1WYw1_jm8nyQwCE) and place logos in `public/`.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment

### Vercel (recommended)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables from `.env.local`
4. Deploy

### Privy: enable Google sign-in (required)

`Login with Google not allowed` means **Google is not enabled** for your Privy app. This is configured in the dashboard, not in code.

1. Go to [dashboard.privy.io](https://dashboard.privy.io) and sign in
2. Select your app (or **create a new app** if you don't own the current App ID)
3. Sidebar → **Login methods** → **Socials** tab
4. Toggle **Google** on (use Privy's default OAuth credentials for dev)
5. Optionally toggle **Apple** on too
6. Sidebar → **Configuration** → **App settings** → add allowed domains:
   - `http://localhost:3000` (local dev)
   - Your Vercel URL (e.g. `https://your-app.vercel.app`)
7. Copy the **App ID** into `.env.local` as `NEXT_PUBLIC_PRIVY_APP_ID`
8. Restart the dev server: `npm run dev`

After step 4, clicking **Sign in with Google** should redirect to Google's OAuth screen.

### Privy production setup

- Add your production domain to Privy allowed origins
- Configure Apple Sign In redirect: `https://auth.privy.io/api/v1/oauth/callback`
- Configure Google OAuth client with production URLs

## Mobile Apps

- [iOS App Store](https://apps.apple.com/us/app/chadwallet/id6757367474)
- [Google Play](https://play.google.com/store/apps/details?id=xyz.chadwallet.www)

## Project Structure

```
src/
├── app/
│   ├── api/tokens/       # Token market data APIs
│   ├── api/swap/         # Jupiter quote + swap transaction APIs
│   ├── api/trades/       # Supabase trade history logging
│   ├── trade/[address]/ # Trading page
│   └── page.tsx          # Landing page
├── components/
│   ├── trade/            # Trading UI components
│   ├── Header.tsx
│   ├── TokenBanner.tsx
│   └── ...
├── lib/
│   ├── tokens.ts         # Codex.io + DexScreener token data
│   ├── codex.ts          # Codex GraphQL client
│   ├── jupiter.ts        # Jupiter swap integration
│   └── ...
└── providers/
    └── PrivyProvider.tsx
```

## Notes

- **Codex.io** powers trending, token stats, OHLCV charts, holders, and live trades.
- **Jupiter** powers real buy/sell — quotes show the best DEX route; swaps require a funded Privy wallet.
- **DexScreener** is used as fallback when Codex is unavailable.
- **Alchemy RPC** powers Solana wallet ops and holder fallback.
- **Supabase** is optional — logs successful Jupiter swaps when configured.
- TradingView requires a commercial license; this project uses `lightweight-charts` with Codex OHLCV data.

## License

Private — built for ChadWallet take-home assessment.
