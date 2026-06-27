import { redirect } from "next/navigation";
import { getTrendingTokens } from "@/lib/tokens";

export const dynamic = "force-dynamic";

export default async function TradeIndexPage() {
  const { data: tokens } = await getTrendingTokens(1);
  const firstToken = tokens[0]?.token.address;

  if (firstToken) {
    redirect(`/trade/${firstToken}`);
  }

  redirect("/");
}
