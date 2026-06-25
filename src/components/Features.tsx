import { TrendingUp, Users, Bell, Zap, Wallet, Smartphone } from "lucide-react";

const features = [
  {
    icon: TrendingUp,
    tag: "LEADERBOARD",
    title: "become a legend, top the leaderboard",
    description: "Compete with the best traders and climb the ranks in real-time.",
  },
  {
    icon: Users,
    tag: "FEED",
    title: "discover and follow top traders",
    description: "See what the best are buying. Copy trades from proven winners.",
  },
  {
    icon: Bell,
    tag: "ALERTS",
    title: "real-time notifications for what the best are buying",
    description: "Never miss a move. Get instant alerts when top traders act.",
  },
  {
    icon: Zap,
    tag: "EASY ONBOARDING",
    title: "create an account in an instant",
    description: "Sign in with Apple or Google. No seed phrases. No complexity.",
  },
  {
    icon: Wallet,
    tag: "ZERO COMPLEXITY",
    title: "solana-native & gasless",
    description: "Embedded Solana wallet powered by Privy. Trade without friction.",
  },
  {
    icon: Smartphone,
    tag: "ONE CLICK TO BUY",
    title: "trade from anywhere",
    description: "Open a trade on your phone, close it on desktop — all in one app.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-chad-blue text-sm font-semibold tracking-widest uppercase mb-4">
            never miss out again
          </p>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight">
            the only social-first
            <br />
            <span className="text-chad-muted">trading app on Solana</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.tag}
              className="group p-6 rounded-2xl bg-chad-card border border-chad-border hover:border-chad-green/50 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-chad-green/10 text-chad-green group-hover:bg-chad-green/20 transition-colors">
                  <feature.icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold tracking-widest text-chad-muted">
                  {feature.tag}
                </span>
              </div>
              <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
              <p className="text-sm text-chad-muted leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
