// src/theme.ts
// Central design tokens — import { theme } from '../theme' in any component.
import type { CSSProperties } from "react";

export interface Theme {
  bg: string;
  bgElevated: string;
  card: string;
  cardBorder: string;
  text: string;
  textDim: string;
  accent: string;
  accentText: string;
  up: string;
  upBg: string;
  down: string;
  downBg: string;
  serif: string;
  mono: string;
}

export const theme: Theme = {
  bg: "#0d1512",
  bgElevated: "#12211b",
  card: "#152a22",
  cardBorder: "#22392f",
  text: "#eef2ee",
  textDim: "#8fa89c",
  accent: "#e0a85c",
  accentText: "#1a1108",
  up: "#5fc98d",
  upBg: "rgba(95,201,141,0.12)",
  down: "#e07272",
  downBg: "rgba(224,114,114,0.12)",
  serif: "Georgia, 'Iowan Old Style', 'Palatino Linotype', serif",
  mono: "'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace",
};

export const fmt = (n: number): string =>
  Number(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const labelStyle: CSSProperties = {
  display: "block",
  fontSize: 12,
  color: theme.textDim,
  marginBottom: 6,
};

export const inputStyle: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  background: theme.bgElevated,
  border: `1px solid ${theme.cardBorder}`,
  borderRadius: 8,
  padding: "10px 12px",
  color: theme.text,
  fontSize: 14,
  outline: "none",
};

export const primaryBtn: CSSProperties = {
  background: theme.accent,
  color: theme.accentText,
  border: "none",
  borderRadius: 8,
  padding: "11px 18px",
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
};

export const ghostBtn: CSSProperties = {
  background: "transparent",
  color: theme.text,
  border: `1px solid ${theme.cardBorder}`,
  borderRadius: 8,
  padding: "9px 14px",
  fontSize: 13.5,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 6,
};
