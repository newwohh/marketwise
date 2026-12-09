import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "../src/app/api/prices/route";

afterEach(() => vi.unstubAllGlobals());

describe("homepage prices API", () => {
  it("uses fixed CoinGecko IDs and serves only validated provider quotes", async () => {
    const request = vi.fn().mockResolvedValue(Response.json({
      bitcoin: { usd: 120000, usd_24h_change: 1.25, last_updated_at: 1794690000 },
      ethereum: { usd: 3400, last_updated_at: 1794690060 },
      ripple: { usd: -2 },
    }));
    vi.stubGlobal("fetch", request);

    const response = await GET();
    const url = new URL(request.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe("https://api.coingecko.com/api/v3/simple/price");
    expect(url.searchParams.get("include_last_updated_at")).toBe("true");
    expect(url.searchParams.get("ids")).toBe("bitcoin,ethereum,solana,binancecoin,ripple");
    expect(response.headers.get("cache-control")).toBe("public, s-maxage=60");
    expect(await response.json()).toMatchObject({
      mode: "live",
      asOf: new Date(1794690000 * 1000).toISOString(),
      quotes: [
        { symbol: "BTC", price: 120000, change: 1.25 },
        { symbol: "ETH", price: 3400, change: null },
      ],
    });
  });

  it("labels fallback quotes and avoids caching them when the provider is down", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 429 })));
    const response = await GET();
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = await response.json();
    expect(body.mode).toBe("demo");
    expect(body.quotes).toHaveLength(5);
  });
});
