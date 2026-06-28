export const SOLANA_NETWORK_ID = 1399811149;

export const SOL_MINT = "So11111111111111111111111111111111111111112";
export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

/** Native/wrapped SOL — cannot swap SOL ↔ SOL via Jupiter. */
export function isSolMint(mint: string): boolean {
  return mint === SOL_MINT;
}

export const ANDROID_APP_URL =
  "https://play.google.com/store/apps/details?id=xyz.chadwallet.www";
export const IOS_APP_URL =
  "https://apps.apple.com/us/app/chadwallet/id6757367474";

/** Default trade route — instant navigation, no API round-trip on /trade. */
export const DEFAULT_TRADE_MINT =
  "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";
export const DEFAULT_TRADE_PATH = `/trade/${DEFAULT_TRADE_MINT}`;

// Jupiter migrated from quote-api.jup.ag/v6 → api.jup.ag/swap/v1
export const JUPITER_API_BASE = "https://api.jup.ag/swap/v1";
export const JUPITER_QUOTE_API = `${JUPITER_API_BASE}/quote`;
export const JUPITER_SWAP_API = `${JUPITER_API_BASE}/swap`;
