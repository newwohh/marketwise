import { z } from "zod";
import { sampleTicker, tickerRefreshMs, type TickerPrices } from "../../../lib/ticker";

const priceRow = z.object({
  usd: z.number().positive(),
  usd_24h_change: z.number().nullish(),
  last_updated_at: z.number().int().positive(),
});
const pricePayload = z.record(z.string(), z.unknown());
const refreshSeconds = tickerRefreshMs / 1000;

async function getPrices(): Promise<TickerPrices> {
  const url = new URL("https://api.coingecko.com/api/v3/simple/price");
  url.search = new URLSearchParams({
    ids: sampleTicker.quotes.map(({ id }) => id).join(","),
    vs_currencies: "usd",
    include_24hr_change: "true",
    include_last_updated_at: "true",
  }).toString();

  const headers: Record<string, string> = {};
  if (process.env.COINGECKO_API_KEY) headers["x-cg-demo-api-key"] = process.env.COINGECKO_API_KEY;

  try {
    const response = await fetch(url, {
      headers,
      next: { revalidate: refreshSeconds },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return sampleTicker;
    const rows = pricePayload.parse(await response.json());
    const newestAllowed = Date.now() + 60_000;
    const rowsWithTime = sampleTicker.quotes.flatMap(coin => {
      const row = priceRow.safeParse(rows[coin.id]);
      if (!row.success || row.data.last_updated_at * 1000 > newestAllowed) return [];
      return [{
        quote: { ...coin, price: row.data.usd, change: row.data.usd_24h_change ?? null },
        updatedAt: row.data.last_updated_at * 1000,
      }];
    });
    if (!rowsWithTime.length) return sampleTicker;
    return {
      mode: "live",
      quotes: rowsWithTime.map(row => row.quote),
      asOf: new Date(Math.min(...rowsWithTime.map(row => row.updatedAt))).toISOString(),
    };
  } catch {
    return sampleTicker;
  }
}

export async function GET() {
  const data = await getPrices();
  return Response.json(data, {
    headers: {
      "Cache-Control": data.mode === "live" ? `public, s-maxage=${refreshSeconds}` : "no-store",
    },
  });
}
