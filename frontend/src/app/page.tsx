import Link from "next/link";
import { ArrowUpRight, ArrowRight, Check, ChartNoAxesCombined, Bookmark, SlidersHorizontal } from "lucide-react";
import { demoQuotes } from "@/lib/demo";
import { marketGuides } from "@/lib/market-guides";
import { PriceTicker } from "@/components/price-ticker";
import { Chart } from "@/components/chart";

export default function Home() {
  return <>
    <section className="hero section-pad" aria-labelledby="hero-title">
      <div>
        <h1 id="hero-title" className="hero-title">
          <span>A clearer view.</span>{" "}
          <span>A wiser move.</span>
        </h1>
        <p className="hero-description">
          Follow markets, build your watchlist, and explore investment scenarios.
        </p>
        <div className="hero-actions">
          <Link href="/markets" className="button">Explore markets <ArrowUpRight size={19} /></Link>
          <Link href="/simulator" className="button outline">Try the simulator <ArrowRight size={17} /></Link>
        </div>
      </div>
      <aside className="hero-guides" aria-labelledby="hero-guides-title">
        <h2 id="hero-guides-title">Start with a guide</h2>
        <ul>
          {marketGuides.slice(0, 3).map(({ slug, title, minutes }) => (
            <li key={slug}>
              <Link href={`/learn/${slug}`}>
                <span>{title}<small>{minutes} min read</small></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </section>
    <PriceTicker />
    <section className="intro-section section-pad" id="perspective"><div className="section-kicker"><span className="eyebrow">BUILT FOR YOUR BIG PICTURE</span><span className="mono">[ 01 — 03 ]</span></div><div className="intro-title"><h2>The market moves fast.<br /><span>Find your perspective.</span></h2><p>Go from scattered tabs to a clearer understanding. Follow what matters, explore the possibilities, and build confidence in your own decisions.</p></div>
      <div className="product-preview"><div className="preview-sidebar"><div className="preview-brand">m<span>w</span></div><ChartNoAxesCombined size={18} /><Bookmark size={18} /><SlidersHorizontal size={18} /><span className="preview-avatar">N</span></div><div className="preview-content"><div className="preview-title"><div><span className="mono">YOUR MARKET BRIEF</span><h3>A little more clarity.</h3></div><span className="tag">ILLUSTRATIVE PREVIEW</span></div><div className="preview-stats"><div><span>Bitcoin</span><strong>$67,432.18</strong><small className="positive">+2.34% today</small></div><div><span>Ethereum</span><strong>$3,521.64</strong><small className="positive">+1.82% today</small></div><div><span>Your perspective</span><strong>One place.</strong><small>Everything that matters.</small></div></div><div className="preview-chart-head"><span>Bitcoin / USD <small>7-day sample chart</small></span><span className="tag lilac">7D</span></div><Chart values={demoQuotes.crypto[0].history} label="Illustrative Bitcoin chart" /><div className="chart-axis"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div></div></div>
      <div className="preview-caption mono"><span>DESIGNED TO BRING THE SIGNAL INTO FOCUS.</span><Link href="/markets">OPEN THE WORKSPACE <ArrowUpRight size={14} /></Link></div>
    </section>
    <section className="feature-section section-pad"><div className="section-kicker"><span className="eyebrow">A WORKSPACE THAT MAKES SENSE</span><span className="mono">LESS GUESSWORK. MORE UNDERSTANDING.</span></div><h2>Follow. Understand.<br /><span>Think ahead.</span></h2><div className="features-grid">
      <Link href="/markets" className="feature-card"><span className="mono">01 / FOLLOW</span><div className="feature-visual visual-watch"><span>BTC <b>↗</b></span><span>ETH <b>↗</b></span><span>SOL <b>↗</b></span><div className="floating-star">✳</div></div><h3>Your markets.<br />Your point of view.</h3><p>Track crypto and daily currency rates. Keep your own watchlist close, with source and data freshness always in view.</p><span className="feature-link">Explore markets <ArrowUpRight size={18} /></span></Link>
      <Link href="/simulator" className="feature-card"><span className="mono">02 / UNDERSTAND</span><div className="feature-visual visual-bars">{[28, 43, 36, 58, 71, 86, 100].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div><h3>What if you<br />started today?</h3><p>Turn “what if” into a scenario. Explore contributions, time horizons, and compounding without risking real money.</p><span className="feature-link">Try the simulator <ArrowUpRight size={18} /></span></Link>
      <Link href="/learn" className="feature-card"><span className="mono">03 / THINK AHEAD</span><div className="feature-visual visual-orbits"><i /><i /><i /><span>+</span></div><h3>A little knowledge.<br />A lot of possibility.</h3><p>Build your foundation with practical explanations of market basics, diversification, and the power of time.</p><span className="feature-link">Find your next read <ArrowUpRight size={18} /></span></Link>
    </div></section>
    <section className="manifesto section-pad"><span className="eyebrow">BUILT WITH INTENTION</span><h2>More signal.<br />Less <span>everything else.</span></h2><div className="manifesto-bottom"><span className="large-asterisk" aria-hidden="true">✳</span><div><p>No promises of overnight returns.<br />Just useful tools for a longer view.</p><ul>{["Source-aware market data", "A watchlist that stays yours", "Scenarios, never predictions"].map(s => <li key={s}><Check size={16} />{s}</li>)}</ul></div><Link href="/markets" className="button dark">Find your perspective <ArrowUpRight size={18} /></Link></div></section>
    <section className="faq-section section-pad"><div><span className="eyebrow">A FEW THINGS TO KNOW</span><h2>A clearer<br /><span>starting point.</span></h2></div><div className="faq-list">{[["What can I do with Marketwise?", "Explore market quotes, save a personal watchlist, compare assets, and model long-term investment scenarios. Connected accounts add cloud watchlists, publishing, and subscription management."], ["Is the market data real-time?", "Homepage crypto quotes refresh every minute through CoinGecko. Market pages cache crypto quotes for five minutes. Forex uses daily reference rates. When a provider is unavailable, an explicitly labelled illustrative preview is shown. Stock quotes and illustrative fallbacks are labelled by source."], ["Can I invest real money here?", "No. Marketwise is a research and education workspace, not a brokerage. The simulator models your assumptions and does not execute trades or predict returns."], ["Do I need an account?", "You can explore markets and use the simulator without an account. Browser watchlists are saved on your device. Account features become available when the account services are connected."]].map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></section>
    <section className="closing-cta grid-surface"><span className="eyebrow">YOUR NEXT CHAPTER STARTS WITH PERSPECTIVE</span><h2>Make room<br />for <em>what’s next.</em></h2><Link href="/markets" className="button">Explore Marketwise <ArrowUpRight size={19} /></Link><span className="closing-star" aria-hidden="true">✳</span></section>
  </>;
}
