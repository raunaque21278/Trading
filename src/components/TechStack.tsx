const STACK = [
  { name: "Next.js", role: "Frontend framework", required: true },
  { name: "Tailwind CSS", role: "Styling", required: true },
  { name: "Privy", role: "Google/Apple login + Solana wallet", required: true },
  { name: "Alchemy RPC", role: "Solana RPC, wallet balance, top holders", required: true },
  { name: "Jupiter", role: "Buy/sell swap quotes & routes", required: true },
  { name: "DexScreener", role: "Trending tokens & market prices", required: false },
  { name: "lightweight-charts", role: "Price charts (TradingView alt)", required: false },
  { name: "Supabase", role: "Trade history persistence", required: false },
  { name: "Vercel", role: "Production deployment", required: true },
];

export function TechStack() {
  return (
    <section className="py-20 px-4 border-t border-chad-border/50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-chad-blue text-sm font-semibold tracking-widest uppercase mb-3">
            powered by
          </p>
          <h2 className="text-3xl font-black tracking-tight">
            full Solana trading stack
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STACK.map((item) => (
            <div
              key={item.name}
              className="flex items-start justify-between gap-3 p-4 rounded-xl border border-chad-border bg-chad-card"
            >
              <div>
                <div className="font-bold text-sm">{item.name}</div>
                <div className="text-xs text-chad-muted mt-0.5">{item.role}</div>
              </div>
              <span
                className={`shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  item.required
                    ? "bg-chad-green/10 text-chad-green"
                    : "bg-chad-border/50 text-chad-muted"
                }`}
              >
                {item.required ? "Core" : "Optional"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
