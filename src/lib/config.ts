export type DataSource = "dexscreener" | "jupiter" | "demo" | "alchemy";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return (
    Boolean(url && url !== "your_supabase_url") &&
    Boolean(key && key !== "your_supabase_anon_key")
  );
}

export function getSolanaRpcUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
    "https://api.mainnet-beta.solana.com"
  );
}

export function isAlchemyRpc(): boolean {
  return getSolanaRpcUrl().includes("alchemy.com");
}
