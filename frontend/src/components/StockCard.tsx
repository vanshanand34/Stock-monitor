// src/components/StockCard.tsx
import React from "react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { X, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { theme, fmt } from "../theme";
import type { QuoteEntry } from "../types/stock";

interface StockCardProps {
  symbol: string;
  name: string;
  quote: QuoteEntry | undefined;
  onRemove: (symbol: string) => void;
}

export default function StockCard({
  symbol,
  name,
  quote,
  onRemove,
}: StockCardProps) {
  const cardShell = (children: React.ReactNode) => (
    <div
      style={{
        background: theme.card,
        border: `1px solid ${theme.cardBorder}`,
        borderRadius: 12,
        padding: "16px 16px 12px",
        position: "relative",
        minHeight: 150,
      }}
    >
      <button
        onClick={() => onRemove(symbol)}
        aria-label={`Remove ${symbol}`}
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          background: "none",
          border: "none",
          cursor: "pointer",
          color: theme.textDim,
          opacity: 0.6,
        }}
      >
        <X size={15} />
      </button>
      {children}
    </div>
  );

  const header = (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 14,
        paddingRight: 18,
      }}
    >
      <div>
        <div
          style={{
            fontFamily: theme.mono,
            fontSize: 16,
            fontWeight: 700,
            color: theme.text,
            letterSpacing: 0.5,
          }}
        >
          {symbol}
        </div>
        <div style={{ fontSize: 12, color: theme.textDim, marginTop: 2 }}>
          {name}
        </div>
      </div>
    </div>
  );

  // Loading state — no quote fetched yet
  if (!quote) {
    return cardShell(
      <>
        {header}
        <div
          style={{
            height: 46,
            background: theme.bgElevated,
            borderRadius: 6,
            opacity: 0.5,
          }}
        />
        <div
          style={{
            height: 22,
            width: "60%",
            background: theme.bgElevated,
            borderRadius: 4,
            marginTop: 16,
            opacity: 0.5,
          }}
        />
      </>,
    );
  }

  // Error state — invalid symbol, API failure, rate limit, etc.
  if ("error" in quote) {
    return cardShell(
      <>
        {header}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: theme.down,
            fontSize: 12.5,
            marginTop: 8,
          }}
        >
          <AlertCircle size={14} />
          <span>{quote.error}</span>
        </div>
      </>,
    );
  }

  const isUp = quote.changePct >= 0;
  const historyPoints =
    quote.history && quote.history.length > 1
      ? quote.history
      : [quote.price, quote.price];
  const chartData = historyPoints.map((v, i) => ({ i, v }));

  return cardShell(
    <>
      {header}
      <div style={{ height: 46, margin: "0 -4px" }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line
              type="monotone"
              dataKey="v"
              stroke={isUp ? theme.up : theme.down}
              strokeWidth={1.75}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginTop: 8,
        }}
      >
        <div
          style={{
            fontFamily: theme.mono,
            fontSize: 22,
            fontWeight: 600,
            color: theme.text,
          }}
        >
          ${fmt(quote.price)}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontFamily: theme.mono,
            fontSize: 12.5,
            fontWeight: 600,
            color: isUp ? theme.up : theme.down,
            background: isUp ? theme.upBg : theme.downBg,
            padding: "4px 8px",
            borderRadius: 6,
          }}
        >
          {isUp ? <TrendingUp size={12.5} /> : <TrendingDown size={12.5} />}
          {isUp ? "+" : ""}
          {quote.changePct.toFixed(2)}%
        </div>
      </div>
      {chartData.length < 3 && (
        <div style={{ fontSize: 10.5, color: theme.textDim, marginTop: 6 }}>
          Chart fills in as prices are polled over time
        </div>
      )}
    </>,
  );
}
