# ChadWallet

A fomo.family-inspired social crypto trading web app for Solana, built as a take-home project for the Founding Engineer role at ChadWallet.

## Live Preview

Deploy to Vercel and share the URL. See [Deployment](#deployment) below.

## Features

- **Landing page** — fomo.family-style hero, features grid, app store links, rotating token banners
- **Privy auth** — Sign in with Apple / Google, embedded Solana wallet
- **Token banners** — Scrolling top/bottom tickers powered by Codex.io trending data; tap to trade
- **Trading page**
  - Left: trending tokens list
  - Center: token info, OHLCV chart (lightweight-charts), top holders, live trades
  - Right: buy/sell via Jupiter aggregator, user position panel
- **Real data** — Codex.io (tokens, charts, holders, trades), Jupiter (swap quotes), Alchemy RPC (Solana)

## Tech Stack

| Layer | Tool |
|-------|------|
| Framework | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Auth & Wallets | Privy (Apple, Google, Solana embedded wallet) |
| Market Data | Codex.io GraphQL API |
| Swaps | Jupiter v6 API |
| RPC | Alchemy Solana |
| Charts | lightweight-charts |
| Deploy | Vercel |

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
| `CODEX_API_KEY` | [Codex Dashboard](https://dashboard.codex.io) |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | [Alchemy](https://dashboard.alchemy.com) — Solana mainnet endpoint |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional — [Supabase](https://supabase.com) |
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
│   ├── api/tokens/       # Codex-powered token APIs
│   ├── api/swap/         # Jupiter quote API
│   ├── trade/[address]/ # Trading page
│   └── page.tsx          # Landing page
├── components/
│   ├── trade/            # Trading UI components
│   ├── Header.tsx
│   ├── TokenBanner.tsx
│   └── ...
├── lib/
│   ├── codex.ts          # Codex.io GraphQL client
│   ├── jupiter.ts        # Jupiter swap integration
│   └── ...
└── providers/
    └── PrivyProvider.tsx
```

## Notes

- Without API keys, the app falls back to realistic mock data for trending tokens, charts, holders, and trades.
- Jupiter swaps require a funded Solana wallet (sign in via Privy to get an embedded wallet).
- TradingView Charting Library requires a commercial license; this project uses `lightweight-charts` with real OHLCV data from Codex instead.

## License

Private — built for ChadWallet take-home assessment.
