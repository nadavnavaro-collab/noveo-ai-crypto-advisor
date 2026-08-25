"use client";

import { useState } from "react";

const coins = [
  { symbol: "BTC", name: "Bitcoin", price: "$112,408.31", change: "+2.48%", tone: "orange" },
  { symbol: "ETH", name: "Ethereum", price: "$4,672.09", change: "+1.86%", tone: "blue" },
  { symbol: "SOL", name: "Solana", price: "$201.48", change: "-0.72%", tone: "purple" },
];

export default function Home() {
  const [range, setRange] = useState("24H");
  const [votes, setVotes] = useState<Record<string, "up" | "down">>({});
  const vote = (id: string, value: "up" | "down") => {
    setVotes((current) => ({ ...current, [id]: current[id] === value ? undefined! : value }));
    fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: "demo-user", contentId: id, contentType: id, vote: value }) }).catch(() => undefined);
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand brand-lockup"><span className="brand-mark">N</span><span className="brand-copy"><span className="brand-word"><b>N</b>OVEO <em>AI</em></span><small>BY NADAV NAVARO</small></span></div>
        <nav aria-label="Primary navigation">
          <a className="nav-item active" href="#overview"><span>⌂</span> Overview</a>
          <a className="nav-item" href="#market"><span>⌁</span> Market</a>
          <a className="nav-item" href="#insights"><span>✦</span> AI Insights</a>
          <a className="nav-item" href="#saved"><span>◇</span> Saved</a>
        </nav>
        <div className="sidebar-bottom">
          <a className="nav-item" href="#settings"><span>⚙</span> Preferences</a>
          <a className="profile-mini" href="/login"><div className="avatar">ND</div><div><strong>Nadav D.</strong><small>Balanced investor</small></div><button aria-label="Open profile menu">•••</button></a>
        </div>
      </aside>

      <section className="content" id="overview">
        <header className="topbar">
          <div><p className="eyebrow">TUESDAY, AUGUST 25</p><h1>Good morning, Nadav <span>✦</span></h1></div>
          <div className="header-actions"><button className="icon-button" aria-label="Notifications">♢<i /></button><button className="primary-button">＋ Add asset</button></div>
        </header>

        <div className="market-strip">
          <span><b>Global market cap</b> $3.84T <em>+1.7%</em></span><span><b>24h volume</b> $148.6B</span><span><b>BTC dominance</b> 56.2%</span><span className="live"><i /> Market live</span>
        </div>

        <section className="hero-grid">
          <article className="portfolio-card">
            <div className="card-head"><div><p>Portfolio balance <span className="info">i</span></p><h2>$48,291.64</h2><div className="gain"><strong>+$1,184.24</strong> <span>(2.51%) today</span></div></div><button className="ghost-button">View portfolio ↗</button></div>
            <div className="chart" aria-label="Portfolio value chart"><div className="chart-line">{Array.from({length:8}).map((_,i)=><i key={i} />)}</div><div className="chart-tooltip"><b>$48,291</b><small>11:42 AM</small></div></div>
            <div className="chart-footer"><div className="ranges">{["1H","24H","7D","1M","1Y"].map((item)=><button key={item} className={range===item?"selected":""} onClick={()=>setRange(item)}>{item}</button>)}</div><small>Updated just now</small></div>
          </article>

          <article className="insight-card" id="insights">
            <div className="insight-top"><span className="ai-badge">✦ AI INSIGHT</span><span className="fresh">Fresh today</span></div>
            <h3>Bitcoin momentum is building — but patience may pay.</h3>
            <p>BTC has reclaimed its 20-day moving average while exchange reserves continue to fall. Your long-term profile suggests holding steady rather than chasing today&apos;s move.</p>
            <div className="signal-row"><div><small>Signal</small><strong><i /> Cautiously bullish</strong></div><div><small>Confidence</small><strong>82%</strong></div><div><small>Horizon</small><strong>7–14 days</strong></div></div>
            <div className="insight-footer"><small>Personalized for your strategy</small><div className="vote-group"><span>Helpful?</span><button className={votes.insight==="up"?"voted":""} onClick={()=>vote("insight","up")}>↑</button><button className={votes.insight==="down"?"voted":""} onClick={()=>vote("insight","down")}>↓</button></div></div>
          </article>
        </section>

        <section className="section-block" id="market">
          <div className="section-title"><div><p className="eyebrow">YOUR WATCHLIST</p><h2>Market at a glance</h2></div><button className="text-button">Explore market →</button></div>
          <div className="coin-grid">{coins.map((coin,index)=><article className="coin-card" key={coin.symbol}><div className={`coin-icon ${coin.tone}`}>{coin.symbol[0]}</div><div className="coin-name"><strong>{coin.name}</strong><small>{coin.symbol}</small></div><div className={`spark spark-${index}`} /><div className="coin-price"><strong>{coin.price}</strong><span className={coin.change.startsWith("+")?"positive":"negative"}>{coin.change}</span></div></article>)}</div>
        </section>

        <section className="lower-grid">
          <div className="news-panel"><div className="section-title"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Today&apos;s signal</h2></div><button className="text-button">All stories →</button></div>
            <article className="lead-story"><div className="story-image"><span>₿</span><small>MARKET NEWS</small></div><div><div className="story-meta">12 MIN READ · 34 MIN AGO</div><h3>Institutional demand returns as Bitcoin ETFs post strongest week since May</h3><p>Net inflows climbed above $1.2B as volatility settled, pointing to renewed conviction from long-term allocators.</p><div className="story-bottom"><span>CoinDesk</span><div className="vote-group"><button className={votes.news==="up"?"voted":""} onClick={()=>vote("news","up")}>↑</button><button className={votes.news==="down"?"voted":""} onClick={()=>vote("news","down")}>↓</button></div></div></div></article>
          </div>
          <aside className="meme-card"><div className="meme-head"><div><p className="eyebrow">DAILY DOSE</p><h2>Crypto mood</h2></div><button aria-label="Refresh meme">↻</button></div><div className="meme-art"><span className="moon">◐</span><div className="rocket">▲<i /></div><b>PORTFOLIO UP 2%</b><strong>ME PLANNING<br/>MY RETIREMENT</strong></div><div className="meme-footer"><span>Accuracy: 100%</span><div className="vote-group"><button className={votes.meme==="up"?"voted":""} onClick={()=>vote("meme","up")}>↑</button><button className={votes.meme==="down"?"voted":""} onClick={()=>vote("meme","down")}>↓</button></div></div></aside>
        </section>
        <footer>Market data is delayed. AI insights are educational and not financial advice.</footer>
      </section>
    </main>
  );
}
