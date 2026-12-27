// src/hooks/useStockQuotes.ts
//
// Polls real quotes for a list of symbols and keeps a rolling window of
// recent prices per symbol so StockCard can draw a sparkline — Finnhub's
// free tier doesn't include historical candles, so the "chart" is built up
// live from what we've actually observed, persisted across reloads.

import { useEffect, useRef, useState } from "react";
import { fetchQuotes } from "../services/stockApi";
import type { QuoteEntry } from "../types/stock";

const POLL_INTERVAL_MS = 30000; // stay well under Finnhub's 60/min free limit
const MAX_HISTORY_POINTS = 30;
const HISTORY_CACHE_KEY = "stockmonitor_price_history";

type HistoryCache = Record<string, number[]>;

function loadHistoryCache(): HistoryCache {
  try {
    const raw = localStorage.getItem(HISTORY_CACHE_KEY);
    return raw ? (JSON.parse(raw) as HistoryCache) : {};
  } catch {
    return {};
  }
}

function saveHistoryCache(history: HistoryCache): void {
  try {
    localStorage.setItem(HISTORY_CACHE_KEY, JSON.stringify(history));
  } catch {
    // localStorage can throw in private-browsing/quota-exceeded cases —
    // non-critical (just loses sparkline history), so fail silently.
  }
}

export interface UseStockQuotesResult {
  quotes: Record<string, QuoteEntry>;
  loading: boolean;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
}

export function useStockQuotes(symbols: string[]): UseStockQuotesResult {
  const [quotes, setQuotes] = useState<Record<string, QuoteEntry>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const historyRef = useRef<HistoryCache>(loadHistoryCache());

  const poll = async (): Promise<void> => {
    if (symbols.length === 0) {
      setQuotes({});
      setLoading(false);
      return;
    }
    setLoading(true);
    const fresh = await fetchQuotes(symbols);

    const next: Record<string, QuoteEntry> = {};
    symbols.forEach((symbol) => {
      const q = fresh[symbol];
      if (!q || "error" in q) {
        next[symbol] = {
          error: (q as { error: string })?.error || "Unknown error",
          history: historyRef.current[symbol] || [],
        };
        return;
      }
      const prevHistory = historyRef.current[symbol] || [];
      const history = [...prevHistory, q.price].slice(-MAX_HISTORY_POINTS);
      historyRef.current[symbol] = history;
      next[symbol] = { ...q, history };
    });

    console.log("Fetched quotes:", next);

    saveHistoryCache(historyRef.current);
    setQuotes(next);
    setLoading(false);
    setLastUpdated(new Date());
  };

  useEffect(() => {
    poll();
    const id = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbols.join(",")]);

  return { quotes, loading, lastUpdated, refresh: poll };
}
