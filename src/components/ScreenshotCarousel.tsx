"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { BRAND } from "@/lib/brand";

const slides = [
  { src: BRAND.appStore.discover, label: "Discover" },
  { src: BRAND.appStore.kol, label: "KOL Feed" },
  { src: BRAND.appStore.launch, label: "Launch" },
  { src: BRAND.appStore.portfolio, label: "Portfolio" },
  { src: BRAND.appStore.token, label: "Token Detail" },
];

export function ScreenshotCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="relative aspect-[9/19] rounded-3xl overflow-hidden border border-chad-border shadow-2xl shadow-chad-blue/20 bg-chad-card">
        <Image
          src={slides[active].src}
          alt={slides[active].label}
          fill
          className="object-cover object-top"
          priority
        />
      </div>

      <div className="flex justify-center gap-2 mt-4">
        {slides.map((slide, i) => (
          <button
            key={slide.label}
            onClick={() => setActive(i)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
              i === active
                ? "bg-chad-green text-black"
                : "bg-chad-card border border-chad-border text-chad-muted hover:text-foreground"
            }`}
          >
            {slide.label}
          </button>
        ))}
      </div>
    </div>
  );
}
