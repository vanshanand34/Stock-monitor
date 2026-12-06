// src/types/stock.ts

export interface Quote {
  price: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  changePct: number;
}

export interface QuoteWithHistory extends Quote {
  history: number[];
  error?: undefined;
}

export interface QuoteError {
  error: string;
  history: number[];
}

/** What useStockQuotes stores per symbol — either a live quote or an error. */
export type QuoteEntry = QuoteWithHistory | QuoteError;

export interface SymbolSearchResult {
  symbol: string;
  name: string;
}
