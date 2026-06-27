import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "./config";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return client;
}

export interface TradeLogEntry {
  wallet_address: string;
  token_mint: string;
  token_symbol: string;
  side: "buy" | "sell";
  input_amount: number;
  output_amount: number;
  route_labels: string[];
  tx_signature?: string;
}

export async function logTrade(entry: TradeLogEntry): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  const { error } = await supabase.from("trade_history").insert({
    ...entry,
    created_at: new Date().toISOString(),
  });

  if (error) {
    console.error("Supabase trade log error:", error.message);
    return false;
  }

  return true;
}
