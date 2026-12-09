"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { money } from "@/lib/model";
import { sampleTicker, tickerRefreshMs, type TickerPrices } from "@/lib/ticker";

export function PriceTicker() {
  const [prices, setPrices] = useState(sampleTicker);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function refresh() {
      try {
        const response = await fetch("/api/prices", { signal: controller.signal });
        if (!response.ok) throw new Error("Prices unavailable");
        const data: TickerPrices = await response.json();
        if (!controller.signal.aborted) setPrices(data);
      } catch {
        if (!controller.signal.aborted) setPrices(sampleTicker);
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(refresh, tickerRefreshMs);
      }
    }

    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, []);

  const sample = prices.mode === "demo";
  return (
    <section className="ticker-strip" aria-label={sample ? "Sample crypto quotes" : "Crypto quotes from CoinGecko"}>
      <span className="ticker-caption mono">
        {sample ? <>SAMPLE<br />QUOTES</> : "COINGECKO"}
        {prices.asOf && <><br /><time dateTime={prices.asOf}>{new Intl.DateTimeFormat("en-GB", {
          month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC",
        }).format(new Date(prices.asOf))} UTC</time></>}
      </span>
      {prices.quotes.map(({ id, name, symbol, price, change }) => (
        <Link key={id} href={`/cryptocurrency/chart/${symbol}`} aria-label={`Open ${name} chart`}>
          <span className="ticker-symbol">{symbol}</span>
          <span>{money(price)}</span>
          <span className={change === null ? undefined : change >= 0 ? "positive" : "negative"}>
            {change === null ? "—" : `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`}
          </span>
        </Link>
      ))}
    </section>
  );
}
