import { describe, expect, it, vi } from "vitest";
import { getNews, parseHeadlines } from "../src/lib/news";
import { chartSymbol } from "../src/lib/symbols";
import { helpAnswer } from "../src/lib/help";
describe("publisher data safety", () => {
  it("extracts attributed, linked headlines and preserves the source date", () => {
    const xml = '<rss><channel><item><title><![CDATA[Markets & context]]></title><link>https://publisher.example/story</link><pubDate>Fri, 13 Nov 2026 10:00:00 GMT</pubDate></item></channel></rss>';
    expect(parseHeadlines(xml, "Publisher")).toEqual([{ title: "Markets & context", url: "https://publisher.example/story", source: "Publisher", published: "2026-11-13T10:00:00.000Z" }]);
  });
  it("rejects executable or credential-bearing links", () => {
    for (const link of ["javascript:alert(1)", "http://insecure.example/", "https://user:password@example.com/"]) expect(parseHeadlines(`<rss><channel><item><title>Title</title><link>${link}</link></item></channel></rss>`, "Publisher")).toEqual([]);
  });
  it("rejects entity declarations and oversized feeds", () => {
    expect(parseHeadlines('<!DOCTYPE x [<!ENTITY x SYSTEM "file:///etc/passwd">]><rss/>', "Publisher")).toEqual([]);
    expect(parseHeadlines("x".repeat(1_000_001), "Publisher")).toEqual([]);
  });
  it("loads currency news from the Federal Reserve and keeps the newest duplicate", async () => {
    const request = vi.fn().mockResolvedValue(new Response(`<rss><channel>
      <item><title>Older copy</title><link>https://www.federalreserve.gov/story</link><pubDate>Mon, 07 Dec 2026 10:00:00 GMT</pubDate></item>
      <item><title>Latest release</title><link>https://www.federalreserve.gov/story</link><pubDate>Tue, 08 Dec 2026 10:00:00 GMT</pubDate></item>
    </channel></rss>`));
    const news = await getNews("forex", request);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0][0]).toBe("https://www.federalreserve.gov/feeds/press_monetary.xml");
    expect(news.unavailable).toEqual([]);
    expect(news.items).toEqual([{
      title: "Latest release", source: "Federal Reserve", url: "https://www.federalreserve.gov/story",
      published: "2026-12-08T10:00:00.000Z",
    }]);
  });
  it("reports an unavailable currency feed without inventing headlines", async () => {
    const request = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    expect(await getNews("forex", request)).toEqual({ items: [], unavailable: ["Federal Reserve"] });
  });
  it("leaves missing dates empty instead of inventing freshness", () => {
    expect(parseHeadlines('<rss><channel><item><title>Title</title><link>https://example.com/story</link></item></channel></rss>', "Source")[0].published).toBeNull();
  });
});
describe("old chart bookmarks", () => {
  it("accepts the original ticker and named coin links plus explicit equity markets", () => {
    expect(chartSymbol("BTC")).toBe("BINANCE:BTCUSDT");
    expect(chartSymbol("bitcoin")).toBe("BINANCE:BTCUSDT");
    expect(chartSymbol("NASDAQ:AAPL")).toBe("NASDAQ:AAPL");
    expect(chartSymbol("FX_IDC:USDINR")).toBe("FX_IDC:USDINR");
  });
  it.each(["<script>", "https://evil.example", "BTC\"}", "BTC\nETH", ""])("rejects malformed chart identifiers %j", value => expect(chartSymbol(value)).toBeNull());
});
describe("restored help", () => {
  it("does not classify 'this' as a greeting because it contains 'hi'", () => {
    expect(helpAnswer("how does this simulator work").href).toBe("/simulator");
  });
  it("does not claim accounts and paid plans are enabled", () => {
    expect(helpAnswer("subscription plans").answer).toContain("not available yet");
  });
});
