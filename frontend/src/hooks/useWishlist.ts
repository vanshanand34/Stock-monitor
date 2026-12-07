// src/hooks/useWishlist.ts
//
// Persists a user's wishlist to localStorage — no database required yet.
// When you add a real backend, replace the two localStorage calls below
// with GET/POST calls to your Django API, and add a one-time "migrate"
// step (see migrateGuestWishlist at the bottom) that uploads whatever was
// saved locally the first time a guest registers or logs in.

import { useEffect, useState } from "react";

const DEFAULT_WATCHLIST: string[] = ["AAPL", "MSFT", "TSLA", "NVDA"];

function storageKeyFor(userId: string): string {
  return `stockmonitor_wishlist:${userId}`;
}

export interface UseWishlistResult {
  watchlist: string[];
  addStock: (symbol: string) => void;
  removeStock: (symbol: string) => void;
  loaded: boolean;
}

export function useWishlist(userId: string): UseWishlistResult {
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [loaded, setLoaded] = useState<boolean>(false);

  // Load once per user on mount / user change
  useEffect(() => {
    setLoaded(false);
    try {
      const raw = localStorage.getItem(storageKeyFor(userId));
      const saved: string[] | null = raw ? JSON.parse(raw) : null;
      setWatchlist(saved && saved.length ? saved : DEFAULT_WATCHLIST);
    } catch {
      setWatchlist(DEFAULT_WATCHLIST);
    } finally {
      setLoaded(true);
    }
  }, [userId]);

  // Persist on every change (after initial load, so we don't overwrite
  // saved data with the default list before it's read)
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKeyFor(userId), JSON.stringify(watchlist));
    } catch {
      // Storage quota/private-mode errors are non-fatal here.
    }
  }, [watchlist, loaded, userId]);

  const addStock = (symbol: string): void =>
    setWatchlist((w) => (w.includes(symbol) ? w : [...w, symbol]));

  const removeStock = (symbol: string): void =>
    setWatchlist((w) => w.filter((s) => s !== symbol));

  return { watchlist, addStock, removeStock, loaded };
}

/**
 * Call this once, right after a guest successfully registers or logs in,
 * to hand their local wishlist off to your backend and stop relying on
 * localStorage for that user going forward.
 *
 * Example usage once you have a backend:
 *   const local = migrateGuestWishlist('Guest');
 *   await fetch('/api/wishlist/import/', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
 *     body: JSON.stringify({ symbols: local }),
 *   });
 *   localStorage.removeItem(storageKeyFor('Guest'));
 */
export function migrateGuestWishlist(guestUserId: string): string[] {
  try {
    return JSON.parse(
      localStorage.getItem(storageKeyFor(guestUserId)) || "[]",
    ) as string[];
  } catch {
    return [];
  }
}
