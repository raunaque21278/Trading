import Image from "next/image";
import { BRAND } from "@/lib/brand";

const showcases = [
  {
    image: BRAND.flow.buySell,
    title: "Buy & sell in one tap",
    description: "Quick amounts, live charts, instant execution.",
  },
  {
    image: BRAND.flow.memecoin,
    title: "Discover memecoins early",
    description: "Trending feeds and live token discovery.",
  },
  {
    image: BRAND.flow.kol,
    title: "Follow top traders",
    description: "See what KOLs are buying in real-time.",
  },
  {
    image: BRAND.flow.portfolio,
    title: "Track your portfolio",
    description: "P&L, positions, and performance at a glance.",
  },
];

export function AppShowcase() {
  return (
    <section className="py-20 px-4 border-y border-chad-border/50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-chad-blue text-sm font-semibold tracking-widest uppercase mb-3">
            trade from anywhere
          </p>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
            a trading app built for{" "}
            <span className="gradient-text">Solana degens</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {showcases.map((item) => (
            <div
              key={item.title}
              className="group rounded-2xl border border-chad-border bg-chad-card overflow-hidden hover:border-chad-green/40 transition-colors"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-chad-border/20">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover object-top group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-5">
                <h3 className="font-bold mb-1">{item.title}</h3>
                <p className="text-sm text-chad-muted">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
