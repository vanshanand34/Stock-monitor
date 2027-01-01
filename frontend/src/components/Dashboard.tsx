// src/components/Dashboard.tsx
import React, { useState } from "react";
import { Plus, Bell, LogOut, TrendingUp } from "lucide-react";
import { theme, primaryBtn, ghostBtn } from "../theme";
import { useWishlist } from "../hooks/useWishlist";
import { useStockQuotes } from "../hooks/useStockQuotes";
import TickerTape from "./TickerTape";
import StatCard from "./StatCard";
import StockCard from "./StockCard";
import AddStockModal from "./AddStockModal";

interface DashboardProps {
  user: string;
  onLogout: () => void;
}

// Static symbol -> company name lookup for display purposes. Finnhub's quote
// endpoint doesn't return the company name, so we keep whatever the user
// picked in AddStockModal's search results.
const NAME_CACHE_KEY = "stockmonitor_name_cache";
type NameCache = Record<string, string>;

function loadNameCache(): NameCache {
  try {
    return JSON.parse(
      localStorage.getItem(NAME_CACHE_KEY) || "{}",
    ) as NameCache;
  } catch {
    return {};
  }
}

function saveNameCache(cache: NameCache): void {
  try {
    localStorage.setItem(NAME_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // non-fatal
  }
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const { watchlist, addStock, removeStock, loaded } = useWishlist(user);
  const { quotes, loading, lastUpdated, refresh } = useStockQuotes(watchlist);
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [nameCache, setNameCache] = useState<NameCache>(loadNameCache);

  const handleAdd = (symbol: string, name?: string): void => {
    addStock(symbol);
    if (name) {
      const next = { ...nameCache, [symbol]: name };
      setNameCache(next);
      saveNameCache(next);
    }
  };

  const validQuotes = watchlist.filter(
    (s) => quotes[s] && !("error" in quotes[s]),
  );
  const gainers = validQuotes.filter(
    (s) => (quotes[s] as { changePct: number }).changePct >= 0,
  ).length;
  const losers = validQuotes.length - gainers;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: theme.bg,
        fontFamily: "system-ui, sans-serif",
        color: theme.text,
      }}
    >
      <TickerTape symbols={watchlist} quotes={quotes} />

      <div
        style={{ maxWidth: 900, margin: "0 auto", padding: "28px 20px 60px" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 28,
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 7,
                  background: theme.accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <TrendingUp size={14} color={theme.accentText} />
              </div>
              <span style={{ fontFamily: theme.serif, fontSize: 19 }}>
                Ledger
              </span>
            </div>
            <p
              style={{
                color: theme.textDim,
                fontSize: 13,
                margin: "4px 0 0 35px",
              }}
            >
              Welcome back, {user}
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button style={ghostBtn}>
              <Bell size={14} />
            </button>
            <button onClick={onLogout} style={ghostBtn}>
              <LogOut size={14} />
              Log out
            </button>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
            marginBottom: 24,
          }}
        >
          <StatCard label="Watching" value={watchlist.length} />
          <StatCard label="Gainers" value={gainers} accent={theme.up} />
          <StatCard label="Losers" value={losers} accent={theme.down} />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <h2
            style={{
              fontFamily: theme.serif,
              fontSize: 18,
              fontWeight: 400,
              margin: 0,
            }}
          >
            Your watchlist
          </h2>
          <button
            onClick={() => setShowAdd(true)}
            style={{
              ...primaryBtn,
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
            }}
          >
            <Plus size={15} /> Add stock
          </button>
        </div>

        {loaded && watchlist.length === 0 ? (
          <div
            style={{
              border: `1px dashed ${theme.cardBorder}`,
              borderRadius: 12,
              padding: "48px 20px",
              textAlign: "center",
            }}
          >
            <p
              style={{
                fontFamily: theme.serif,
                fontSize: 18,
                margin: "0 0 6px",
              }}
            >
              Start your first watchlist
            </p>
            <p
              style={{
                color: theme.textDim,
                fontSize: 13.5,
                margin: "0 0 18px",
              }}
            >
              Add a symbol to see live price and change.
            </p>
            <button onClick={() => setShowAdd(true)} style={primaryBtn}>
              Add stock
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 14,
            }}
          >
            {watchlist.map((s) => (
              <StockCard
                key={s}
                symbol={s}
                name={nameCache[s] || s}
                quote={quotes[s]}
                onRemove={removeStock}
              />
            ))}
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 22,
            color: theme.textDim,
            fontSize: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: loading ? theme.accent : theme.up,
                display: "inline-block",
              }}
            />
            {loading
              ? "Refreshing quotes…"
              : lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString()}`
                : "Waiting for first update"}
            {" · polls every 30s · your watchlist is saved automatically"}
          </div>
          <button
            onClick={() => void refresh()}
            style={{
              background: "none",
              border: "none",
              color: theme.accent,
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            Refresh now
          </button>
        </div>
      </div>

      {showAdd && (
        <AddStockModal
          onClose={() => setShowAdd(false)}
          onAdd={handleAdd}
          existing={watchlist}
        />
      )}
    </div>
  );
}
