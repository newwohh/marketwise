"use client";
// Interactive research workspace; watchlist storage failures and provider failures are surfaced to the user.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDownUp, ArrowUpRight, Bookmark, Check, Download, LayoutGrid, List, RefreshCw, Search, Star, X } from "lucide-react";
import { Chart } from "./chart";
import { CloudWatchlist, removeCloudWatchlist } from "./cloud-watchlist";
import type { Market, MarketData, Quote } from "@/lib/model";
import { marketRefreshSeconds, money, quotePrice } from "@/lib/model";

function Change({ value }: { value: number | null }) { return value === null ? <span className="muted">—</span> : <span className={value >= 0 ? "positive" : "negative"}>{value >= 0 ? "+" : ""}{value.toFixed(2)}%</span>; }
export function Markets({ initial, initialMarket = "crypto", initialGrid = false }: { initial: MarketData; initialMarket?: Market; initialGrid?: boolean }) {
  const [market, setMarket] = useState<Market>(initialMarket), [response, setResponse] = useState({ market: initialMarket, data: initial });
  const data = response.market === market ? response.data : { ...response.data, quotes: [], asOf: null, note: "Loading this market’s data…" };
  const [query, setQuery] = useState(""), [watchOnly, setWatchOnly] = useState(false), [saved, setSaved] = useState<string[]>([]);
  const [storageReady, setStorageReady] = useState(false), [notice, setNotice] = useState(""), [busy, setBusy] = useState(false);
  const [marketNotice, setMarketNotice] = useState("");
  const [refresh, setRefresh] = useState(0), [sort, setSort] = useState("rank"), [grid, setGrid] = useState(initialGrid), [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = data.quotes.find(quote => quote.id === selectedId);
  const selectedAvailable = !!selected;
  const changeLabel = market === "stocks" && data.mode === "live" ? "Since previous close" : "24h change";
  const [range, setRange] = useState("7D");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try { const parsed: unknown = JSON.parse(localStorage.getItem("marketwise.watchlist.v1") ?? "[]"); if (Array.isArray(parsed)) setSaved(parsed.filter((x): x is string => typeof x === "string").slice(0, 100)); }
    catch { setNotice("Your browser couldn’t load the saved watchlist. You can still use it in this session."); }
    setStorageReady(true);
  }, []);
  useEffect(() => {
    if (!storageReady) return;
    try { localStorage.setItem("marketwise.watchlist.v1", JSON.stringify(saved)); }
    catch { setNotice("Browser storage is unavailable. Watchlist changes will last for this session only."); }
  }, [saved, storageReady]);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function load() {
      try {
        const reply = await fetch(`/api/markets?market=${market}`, { signal: controller.signal });
        if (!reply.ok) throw new Error("Market data unavailable");
        const result: MarketData = await reply.json();
        if (controller.signal.aborted) return;
        setResponse({ market, data: result });
        setSelectedId(id => result.quotes.some(quote => quote.id === id) ? id : null);
        setMarketNotice("");
      } catch {
        if (!controller.signal.aborted) setMarketNotice("Couldn’t refresh market data. Try again shortly.");
      } finally {
        if (!controller.signal.aborted) {
          setBusy(false);
          timer = setTimeout(load, marketRefreshSeconds[market] * 1000);
        }
      }
    }

    setBusy(true);
    setMarketNotice("");
    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [market, refresh]);
  useEffect(() => {
    if (selectedAvailable) { setRange("7D"); dialog.current?.showModal(); }
    else dialog.current?.close();
  }, [selectedAvailable, selectedId]);
  const toggle = (q: Quote) => { const key = `${market}:${q.id}`; const removing = saved.includes(key); setSaved(current => current.includes(key) ? current.filter(x => x !== key) : [...current, key].slice(-100)); if (removing) void removeCloudWatchlist(key).catch(error => setNotice(error instanceof Error ? error.message : "Cloud removal could not be confirmed.")); };
  const rows = useMemo(() => data.quotes.filter(q => (!watchOnly || saved.includes(`${market}:${q.id}`)) && `${q.name} ${q.symbol}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => sort === "gainers" ? (b.change ?? -Infinity) - (a.change ?? -Infinity) : sort === "losers" ? (a.change ?? Infinity) - (b.change ?? Infinity) : sort === "price" ? b.price - a.price : 0), [data, market, watchOnly, saved, query, sort]);
  async function exportData() {
    setNotice("");
    try { const r = await fetch(`/api/export?market=${market}`); if (!r.ok) { const body = await r.json(); throw new Error(body.error); } const blob = await r.blob(), url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = `marketwise-${market}.csv`; a.click(); URL.revokeObjectURL(url); }
    catch (e) { setNotice(e instanceof Error ? e.message : "Export unavailable. Please try again."); }
  }
  return <div className="workspace section-pad"><div className="section-kicker"><span className="eyebrow">THE MARKETWISE WORKSPACE</span><Link href="/account" className="mono">YOUR ACCOUNT <ArrowUpRight size={14} /></Link></div><div className="page-heading"><div><h1>{initialGrid ? <>The bigger <em>picture.</em></> : <>A world in <em>motion.</em></>}</h1><p>{initialGrid ? "A heatmap of price changes, with the source always in view." : "A clearer view of the markets that matter to you."}</p></div><button className="button outline small" onClick={() => setRefresh(n => n + 1)} disabled={busy}><RefreshCw size={15} className={busy ? "spinning" : ""} />{busy ? "Refreshing" : "Refresh data"}</button></div>
    <div className="market-tabs" role="group" aria-label="Market type">{([['crypto', 'Cryptocurrency'], ['stocks', 'Stocks'], ['forex', 'Currencies']] as const).map(([m, name]) => <button key={m} aria-pressed={market === m} onClick={() => { setMarket(m); setSelectedId(null); setQuery(""); }}>{name}<ArrowUpRight size={14} /></button>)}<span className={`data-badge ${data.mode}`}><i />{response.market !== market ? "Awaiting data" : data.mode === "demo" ? "Illustrative data" : market === "forex" ? "Reference rates" : "Provider quotes"}</span></div>
    <div className="data-note">
      <span>{data.note}</span>
      {response.market === market && <span className="mono">{data.source}{data.asOf && <> · <time dateTime={data.asOf}>{new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium", ...(market === "forex" ? {} : { timeStyle: "short" }), timeZone: "UTC",
      }).format(new Date(data.asOf))}{market !== "forex" && " UTC"}</time></>}</span>}
    </div>
    {marketNotice && <p className="notice" role="status">{marketNotice}</p>}
    {notice && <p className="notice" role="status">{notice}</p>}
    <div className="quote-highlights" aria-busy={busy}>{data.quotes.slice(0, 4).map(q => <button className="quote-highlight" key={q.id} onClick={() => setSelectedId(q.id)}><span className="quote-name"><span className="coin-icon" style={{ color: q.color, backgroundColor: `${q.color}12` }}>{q.symbol.slice(0, 1)}</span>{q.name}<ArrowUpRight size={14} /></span><strong>{quotePrice(q, market)}</strong><div className="quote-highlight-bottom"><Change value={q.change} /><span className="mono">{market === "forex" ? "PER USD" : changeLabel}</span></div><Chart values={q.history} small negative={(q.change ?? 0) < 0} label={`${q.name} seven-day price history`} /></button>)}</div>
    <CloudWatchlist saved={saved} onMerge={keys => setSaved(keys)} /><div className="market-toolbar"><div className="view-tabs"><button className={!watchOnly ? "active" : ""} onClick={() => setWatchOnly(false)}>All assets <span>{data.quotes.length}</span></button><button className={watchOnly ? "active" : ""} onClick={() => setWatchOnly(true)}><Bookmark size={14} /> Watchlist <span>{saved.filter(x => x.startsWith(market + ":")).length}</span></button></div><div className="toolbar-controls"><label className="search-field"><Search size={16} /><input aria-label="Search assets" placeholder="Find an asset…" value={query} onChange={e => setQuery(e.target.value)} /></label><label className="sort-control"><ArrowDownUp size={15} /><select aria-label="Sort assets" value={sort} onChange={e => setSort(e.target.value)}><option value="rank">Rank</option><option value="gainers">Top gainers</option><option value="losers">Top losers</option><option value="price">Price</option></select></label><button className="icon-button" aria-label={grid ? "Show table" : "Show heatmap"} onClick={() => setGrid(!grid)}>{grid ? <List size={18} /> : <LayoutGrid size={18} />}</button></div></div>
    <div aria-live="polite" className="sr-only">{rows.length} assets shown.</div>
    {busy ? <div className="loading-state" role="status"><RefreshCw className="spinning" size={22} /> Loading {market} data…</div> : rows.length === 0 ? <div className="empty-state"><Bookmark size={28} /><h3>{watchOnly ? "Your perspective starts here." : "No assets found."}</h3><p>{watchOnly ? "Star an asset to keep it in your personal watchlist." : "Try a name or ticker symbol."}</p><button className="button outline small" onClick={() => { setQuery(""); setWatchOnly(false); }}>Browse all assets</button></div> : grid ? <div className="heatmap">{rows.map(q => <button key={q.id} className={q.change === null ? "heat-neutral" : q.change >= 3 ? "heat-positive heat-strong" : q.change >= 0 ? "heat-positive" : q.change <= -3 ? "heat-negative heat-strong" : "heat-negative"} onClick={() => setSelectedId(q.id)}><span>{q.symbol}</span><strong>{quotePrice(q, market)}</strong><Change value={q.change} /></button>)}</div> : <div className="table-scroll" tabIndex={0} role="region" aria-label="Market quotes"><table className="market-table"><thead><tr><th><span className="sr-only">Watchlist</span></th><th>#</th><th>Asset</th><th>Price</th><th>{changeLabel}</th><th>7d change</th><th>Market cap</th><th>Volume (24h)</th><th>Past 7 days</th></tr></thead><tbody>{rows.map((q, i) => <tr key={q.id}><td><button className={`star-button ${saved.includes(`${market}:${q.id}`) ? "saved" : ""}`} aria-label={`${saved.includes(`${market}:${q.id}`) ? "Remove" : "Save"} ${q.name} ${saved.includes(`${market}:${q.id}`) ? "from" : "to"} watchlist`} aria-pressed={saved.includes(`${market}:${q.id}`)} onClick={() => toggle(q)}><Star size={16} /></button></td><td className="muted">{i + 1}</td><td><button className="asset-button" onClick={() => setSelectedId(q.id)}><span className="coin-icon" style={{ color: q.color, backgroundColor: `${q.color}15` }}>{q.symbol.slice(0, 1)}</span><span>{q.name}<small>{q.symbol}</small></span></button></td><td>{quotePrice(q, market)}</td><td><Change value={q.change} /></td><td><Change value={q.change7d ?? null} /></td><td>{q.marketCap !== null ? money(q.marketCap, true) : "—"}</td><td>{q.volume !== null ? money(q.volume, true) : "—"}</td><td><Chart values={q.history} small negative={(q.change ?? 0) < 0} label={`${q.name} price trend`} /></td></tr>)}</tbody></table></div>}
    <div className="table-footer"><span className="mono">{rows.length} ASSETS · {data.mode === "demo" ? "ILLUSTRATIVE PRICES" : market === "forex" ? "RATES PER USD" : "USD QUOTES"}</span><button className="text-link" onClick={exportData}><Download size={15} /> Export CSV <span className="tag lilac">PRO</span></button></div>
    <div className="workspace-banner"><div><span className="eyebrow">A LITTLE “WHAT IF” GOES A LONG WAY.</span><h3>Put your long-term thinking to work.</h3></div><Link className="button outline small" href="/simulator">Try the simulator <ArrowUpRight size={16} /></Link></div>
    <dialog ref={dialog} className="asset-dialog" onCancel={() => setSelectedId(null)} onClick={e => { if (e.target === e.currentTarget) setSelectedId(null); }} aria-labelledby="asset-dialog-title">{selected && <><button className="icon-button dialog-close" aria-label="Close asset details" onClick={() => setSelectedId(null)}><X size={20} /></button><span className="eyebrow">{data.mode === "demo" ? "ILLUSTRATIVE ASSET DATA" : data.source}</span><h2 id="asset-dialog-title">{selected.name} <span className="muted">{selected.symbol}</span></h2><strong className="detail-price">{quotePrice(selected, market)}</strong><Change value={selected.change} /><div className="detail-chart-head"><span className="mono">PRICE HISTORY</span><div className="range-tabs">{["1D", "7D"].map(r => <button key={r} className={range === r ? "active" : ""} onClick={() => setRange(r)}>{r}</button>)}</div></div><Chart values={range === "1D" ? selected.history.slice(-Math.max(2, Math.round(selected.history.length / 7))) : selected.history} label={`${selected.name} ${range} price history`} /><p className="muted small-text">{data.note}</p><Link href={`/cryptocurrency/chart/${encodeURIComponent(market === "forex" ? "FX_IDC:" + selected.symbol.replace("/", "") : market === "stocks" ? "NASDAQ:" + selected.symbol : selected.symbol)}`} className="text-link detail-technical">Open the full technical chart <ArrowUpRight size={15} /></Link><button className="button small" onClick={() => toggle(selected)}>{saved.includes(`${market}:${selected.id}`) ? <Check size={16} /> : <Star size={16} />}{saved.includes(`${market}:${selected.id}`) ? "Saved to watchlist" : "Save to watchlist"}</button></>}</dialog>
  </div>;
}
