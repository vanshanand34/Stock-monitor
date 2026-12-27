// src/components/AddStockModal.tsx
import React, { useEffect, useState } from "react";
import { Search, X, Plus, Loader2 } from "lucide-react";
import { theme } from "../theme";
import { searchSymbols } from "../services/stockApi";
import type { SymbolSearchResult } from "../types/stock";

interface AddStockModalProps {
  onClose: () => void;
  onAdd: (symbol: string, name?: string) => void;
  existing: string[];
}

export default function AddStockModal({
  onClose,
  onAdd,
  existing,
}: AddStockModalProps) {
  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<SymbolSearchResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // Debounce the API call so we don't fire a search request on every keystroke
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      console.log("keydown", e.key);
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    if (!query.trim()) {
      setResults([]);
      setError("");
      return;
    }

    setLoading(true);
    setError("");

    const handle = setTimeout(async () => {
      try {
        const matches = await searchSymbols(query);
        setResults(matches.filter((m) => !existing.includes(m.symbol)));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Search failed. Check your API key and connection.",
        );
      } finally {
        setLoading(false);
      }
    }, 400); // 400ms debounce

    return () => {
      clearTimeout(handle);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [query, existing]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "10vh",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: 420,
          maxWidth: "90vw",
          background: theme.card,
          border: `1px solid ${theme.cardBorder}`,
          borderRadius: 14,
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "14px 16px",
            borderBottom: `1px solid ${theme.cardBorder}`,
          }}
        >
          <Search size={16} color={theme.textDim} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by symbol or company name"
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: theme.text,
              fontSize: 14,
            }}
          />
          {loading && (
            <Loader2 size={15} color={theme.textDim} className="spin" />
          )}
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: theme.textDim,
            }}
          >
            <X size={17} />
          </button>
        </div>

        <div style={{ maxHeight: 320, overflowY: "auto" }}>
          {error && (
            <div style={{ padding: 16, color: theme.down, fontSize: 13 }}>
              {error}
            </div>
          )}

          {!error && !loading && query.trim() && results.length === 0 && (
            <div
              style={{
                padding: 24,
                textAlign: "center",
                color: theme.textDim,
                fontSize: 13.5,
              }}
            >
              No matching symbols found.
            </div>
          )}

          {!error && !query.trim() && (
            <div
              style={{
                padding: 24,
                textAlign: "center",
                color: theme.textDim,
                fontSize: 13.5,
              }}
            >
              Start typing a company name or ticker symbol.
            </div>
          )}

          {results.map((s) => (
            <div
              key={s.symbol}
              onClick={() => {
                onAdd(s.symbol, s.name);
                onClose();
              }}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "11px 16px",
                cursor: "pointer",
                borderBottom: `1px solid ${theme.cardBorder}`,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = theme.bgElevated)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <div>
                <div
                  style={{
                    fontFamily: theme.mono,
                    fontSize: 13.5,
                    color: theme.text,
                    fontWeight: 600,
                  }}
                >
                  {s.symbol}
                </div>
                <div style={{ fontSize: 12.5, color: theme.textDim }}>
                  {s.name}
                </div>
              </div>
              <Plus size={16} color={theme.accent} />
            </div>
          ))}
        </div>
      </div>
      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
