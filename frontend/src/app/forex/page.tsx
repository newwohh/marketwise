import { NewsList } from "@/components/news-list";
import { Markets } from "@/components/markets";
import { getMarkets } from "@/lib/markets";
export const metadata = { title: "Currencies" };
export const revalidate = 3600;
export default async function ForexPage() {
  return (
    <>
      <Markets initial={await getMarkets("forex")} initialMarket="forex" />
      <section className="section-pad market-extras">
        <h2>Currency and monetary policy news</h2>
        <NewsList category="forex" />
      </section>
    </>
  );
}
