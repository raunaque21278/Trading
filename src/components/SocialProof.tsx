export function SocialProof() {
  const stats = [
    { value: "500K+", label: "Traders" },
    { value: "$2B+", label: "Volume traded" },
    { value: "24/7", label: "Live markets" },
    { value: "Solana", label: "Native chain" },
  ];

  return (
    <div className="flex flex-wrap justify-center lg:justify-start gap-6 mb-8">
      {stats.map((stat) => (
        <div key={stat.label} className="text-center lg:text-left">
          <div className="text-xl font-black text-chad-green">{stat.value}</div>
          <div className="text-xs text-chad-muted uppercase tracking-wide">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}
