import { getMarkets } from "@/lib/markets";
import { marketRefreshSeconds } from "@/lib/model";
export async function GET(request: Request) {
  const market = new URL(request.url).searchParams.get("market") ?? "crypto";
  if (market !== "crypto" && market !== "stocks" && market !== "forex") return Response.json({ error: "Unknown market" }, { status: 400 });
  const data = await getMarkets(market);
  return Response.json(data, {
    headers: { "Cache-Control": data.mode === "live" ? `public, s-maxage=${marketRefreshSeconds[market]}` : "no-store" },
  });
}
