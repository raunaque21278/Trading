import { redirect } from "next/navigation";
import { DEFAULT_TRADE_MINT } from "@/lib/constants";

export default function TradeIndexPage() {
  redirect(`/trade/${DEFAULT_TRADE_MINT}`);
}
