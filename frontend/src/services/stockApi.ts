// src/services/stockApi.ts
//
// All calls to the external stock API live in this one file. That gives you
// a single place to:
//   1) swap providers later (Twelve Data, etc.) without touching components
//   2) add a backend proxy later — once you have a Django endpoint like
//      GET /api/quotes/?symbols=AAPL,MSFT, just change fetchQuote()/searchSymbols()
//      to call *your* backend instead of Finnhub directly. That keeps the API
//      key server-side instead of shipping it in the browser bundle.
//
// SETUP:
//   1. Sign up free at https://finnhub.io/register (no credit card, ~30s)
//   2. Copy your API key from the dashboard
//   3. Create a file named `.env` at your project root:
//        VITE_FINNHUB_API_KEY=your_key_here          (Vite)
//        REACT_APP_FINNHUB_API_KEY=your_key_here     (Create React App)
//   4. Restart your dev server after adding .env
//
// FREE TIER LIMITS (as of writing): 60 API calls/minute. This app polls every
// 30s and dedupes symbols, so a watchlist of ~10-15 stocks stays comfortably
// under that. If you add more users, move the polling server-side (see the
// caching note at the bottom of this file).

import type { Quote, SymbolSearchResult } from "../types/stock";

// Vite: exposes env vars via import.meta.env, must be prefixed VITE_
// CRA:  exposes env vars via process.env, must be prefixed REACT_APP_
// This reads whichever is present so the file works with either bundler.
const API_KEY: string = process.env?.REACT_APP_FINNHUB_API_KEY || "";

console.log("Using Finnhub API key:", API_KEY, process.env);

const BASE_URL = "http://127.0.0.1:8000";

interface FinnhubQuoteResponse {
  c: number; // current price
  o: number; // open
  h: number; // high
  l: number; // low
  pc: number; // previous close
  dp: number; // percent change
}

interface FinnhubSearchResult {
  symbol: string;
  description: string;
  type: string;
}

interface FinnhubSearchResponse {
  data: {
    result: FinnhubSearchResult[];
  };
}

export async function fetchQuote(symbol: string): Promise<Quote> {
  const res = await fetch(
    `${BASE_URL}/stocks?symbol=${encodeURIComponent(symbol)}`,
  );
  if (!res.ok)
    throw new Error(`Quote request failed for ${symbol}: ${res.status}`);
  const data: { data: FinnhubQuoteResponse } = await res.json();

  // Finnhub returns all zeros for an invalid/unknown symbol instead of a 404.
  if (!data || (data.data.c === 0 && data.data.pc === 0)) {
    throw new Error(
      `No data for symbol "${symbol}". It may be invalid or delisted.`,
    );
  }

  return {
    price: data.data.c,
    open: data.data.o,
    high: data.data.h,
    low: data.data.l,
    prevClose: data.data.pc,
    changePct: data.data.dp,
  };
}

export type QuoteResult = { symbol: string } & ({ error: string } | Quote);

/**
 * Fetch quotes for multiple symbols, sequentially with a small stagger so we
 * don't burst past the rate limit. Failures for individual symbols don't
 * block the rest.
 */
export async function fetchQuotes(
  symbols: string[],
  { staggerMs = 200 }: { staggerMs?: number } = {},
): Promise<Record<string, Quote | { error: string }>> {
  const results: Record<string, Quote | { error: string }> = {};
  for (let i = 0; i < symbols.length; i++) {
    const symbol = symbols[i];
    try {
      results[symbol] = await fetchQuote(symbol);
    } catch (err) {
      results[symbol] = {
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
    if (i < symbols.length - 1)
      await new Promise((r) => setTimeout(r, staggerMs));
  }
  return results;
}

/**
 * Symbol/company name search for the "Add stock" modal.
 * Filters down to common stock listings so users don't see forex/crypto noise.
 */
export async function searchSymbols(
  query: string,
): Promise<SymbolSearchResult[]> {
  if (!query || !query.trim()) return [];

  const res = await fetch(
    `${BASE_URL}/stocks/search?query=${encodeURIComponent(query)}`,
  );

  if (!res.ok) throw new Error(`Search request failed: ${res.status}`);

  const data: FinnhubSearchResponse = await res.json();

  return (data.data.result || [])
    .filter((r) => r.type === "Common Stock")
    .slice(0, 8)
    .map((r) => ({ symbol: r.symbol, name: r.description }));
}

// ---------------------------------------------------------------------------
// SCALING NOTE: once you have multiple real users, don't have each browser
// poll Finnhub directly — you'll hit the rate limit fast (60/min is shared
// across ALL your users combined, not per-user). Instead:
//   - Add a Django endpoint that polls each *unique* symbol once every 30-60s
//     (e.g. via Celery beat or a simple cron), caches it in Postgres/Redis
//   - Have the frontend call YOUR backend instead of Finnhub
// That turns "N users x M symbols" API calls into just "unique symbols" calls.
// ---------------------------------------------------------------------------
