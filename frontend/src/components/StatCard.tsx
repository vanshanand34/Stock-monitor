// src/components/StatCard.tsx
import React from "react";
import { theme } from "../theme";

interface StatCardProps {
  label: string;
  value: number | string;
  accent?: string;
}

export default function StatCard({ label, value, accent }: StatCardProps) {
  return (
    <div
      style={{
        background: theme.bgElevated,
        borderRadius: 10,
        padding: "14px 16px",
      }}
    >
      <div style={{ fontSize: 12, color: theme.textDim, marginBottom: 4 }}>
        {label}
      </div>
      <div
        style={{
          fontFamily: theme.mono,
          fontSize: 22,
          fontWeight: 600,
          color: accent || theme.text,
        }}
      >
        {value}
      </div>
    </div>
  );
}
