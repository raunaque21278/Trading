"use client";

import { useEffect, useRef } from "react";
import {
  createChart,
  ColorType,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type Time,
} from "lightweight-charts";
import type { OHLCVBar } from "@/lib/types";

interface PriceChartProps {
  bars: OHLCVBar[];
  symbol: string;
}

export function PriceChart({ bars, symbol }: PriceChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#888888",
      },
      grid: {
        vertLines: { color: "#1a1a1a" },
        horzLines: { color: "#1a1a1a" },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: "#222222",
      },
      timeScale: {
        borderColor: "#222222",
        timeVisible: true,
      },
      width: containerRef.current.clientWidth,
      height: 400,
    });

    const series = chart.addCandlestickSeries({
      upColor: "#00ff88",
      downColor: "#ef4444",
      borderUpColor: "#00ff88",
      borderDownColor: "#ef4444",
      wickUpColor: "#00ff88",
      wickDownColor: "#ef4444",
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!seriesRef.current || !bars.length) return;

    const candleData: CandlestickData<Time>[] = bars.map((bar) => ({
      time: bar.time as Time,
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
    }));

    seriesRef.current.setData(candleData);
    chartRef.current?.timeScale().fitContent();
  }, [bars]);

  return (
    <div className="bg-chad-card border border-chad-border rounded-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">{symbol} / USD</h3>
        <div className="flex gap-2 text-xs">
          {["1H", "4H", "1D"].map((tf) => (
            <button
              key={tf}
              className="px-3 py-1 rounded-lg bg-chad-border/50 text-chad-muted hover:text-foreground transition-colors"
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      <div ref={containerRef} />
    </div>
  );
}
