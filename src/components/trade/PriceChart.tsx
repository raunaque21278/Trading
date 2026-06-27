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
import type { DataSource } from "@/lib/config";
import { DataSourceBadge } from "@/components/DataSourceBadge";

interface PriceChartProps {
  bars: OHLCVBar[];
  symbol: string;
  source?: DataSource;
}

export function PriceChart({ bars, symbol, source }: PriceChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  const validBars = bars.filter(
    (bar) =>
      Number.isFinite(bar.time) &&
      Number.isFinite(bar.open) &&
      Number.isFinite(bar.high) &&
      Number.isFinite(bar.low) &&
      Number.isFinite(bar.close)
  );
  const hasChartData = validBars.length > 0;

  useEffect(() => {
    if (!hasChartData || !containerRef.current) return;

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
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [hasChartData]);

  useEffect(() => {
    if (!seriesRef.current || !hasChartData) return;

    const candleData: CandlestickData<Time>[] = validBars.map((bar) => ({
      time: bar.time as Time,
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
    }));

    seriesRef.current.setData(candleData);
    chartRef.current?.timeScale().fitContent();
  }, [validBars, hasChartData]);

  return (
    <div className="bg-chad-card border border-chad-border rounded-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">{symbol} / USD</h3>
          {source && <DataSourceBadge source={source} />}
        </div>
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
      {hasChartData ? (
        <div ref={containerRef} />
      ) : (
        <div className="h-[400px] flex items-center justify-center text-sm text-chad-muted border border-dashed border-chad-border rounded-xl">
          No chart data for this token yet
        </div>
      )}
    </div>
  );
}
