// src/components/TickerTape.tsx
import React from "react";
import { theme, fmt } from "../theme";
import type { QuoteEntry } from "../types/stock";

interface TickerTapeProps {
  symbols: string[];
  quotes: Record<string, QuoteEntry>;
}

export default function TickerTape({ symbols, quotes }: TickerTapeProps) {
  const items = symbols.filter((s) => quotes[s] && !("error" in quotes[s]));
  if (items.length === 0) return null;
  const loop = [...items, ...items];

  return (
    <div
      style={{
        overflow: "hidden",
        borderBottom: `1px solid ${theme.cardBorder}`,
        background: theme.bgElevated,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 32,
          padding: "8px 16px",
          animation: "ticker 30s linear infinite",
          width: "max-content",
        }}
      >
        {loop.map((s, idx) => {
          const q = quotes[s] as Extract<QuoteEntry, { price: number }>;
          const isUp = q.changePct >= 0;
          return (
            <span
              key={idx}
              style={{
                fontFamily: theme.mono,
                fontSize: 12.5,
                color: theme.textDim,
                whiteSpace: "nowrap",
              }}
            >
              <b style={{ color: theme.text }}>{s}</b> ${fmt(q.price)}{" "}
              <span style={{ color: isUp ? theme.up : theme.down }}>
                {isUp ? "▲" : "▼"} {Math.abs(q.changePct).toFixed(2)}%
              </span>
            </span>
          );
        })}
      </div>
      <style>{`@keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </div>
  );
}
