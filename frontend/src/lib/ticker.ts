import { demoQuotes } from "./demo";
import type { Quote } from "./model";

export const tickerRefreshMs = 60_000;
export type TickerQuote = Pick<Quote, "id" | "name" | "symbol" | "price" | "change">;
export type TickerPrices = {
  mode: "live" | "demo";
  quotes: TickerQuote[];
  asOf: string | null;
};

export const sampleTicker: TickerPrices = {
  mode: "demo",
  asOf: null,
  quotes: demoQuotes.crypto.slice(0, 5).map(({ id, name, symbol, price, change }) => ({
    id, name, symbol, price, change,
  })),
};
