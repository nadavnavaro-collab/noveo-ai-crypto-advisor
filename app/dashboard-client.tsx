"use client";

import { useEffect, useState } from "react";

type Preferences = { assets: string[]; contentTypes: string[]; riskLevel: string };
const rangeCharts:Record<string,number[]>={"1H":[28,36,31,44,40,52,49,61],"24H":[34,42,39,55,48,63,58,72],"7D":[24,39,35,51,46,68,62,81],"1M":[31,45,41,60,53,73,67,91],"1Y":[18,33,29,48,43,65,59,100]};
const rangeStats:Record<string,{balance:string;gain:string;change:string}>={"1H":{balance:"$48,291.64",gain:"+$184.24",change:"0.38%"},"24H":{balance:"$48,291.64",gain:"+$1,184.24",change:"2.51%"},"7D":{balance:"$47,882.17",gain:"+$3,041.12",change:"6.78%"},"1M":{balance:"$45,610.09",gain:"+$5,984.36",change:"15.10%"},"1Y":{balance:"$31,204.80",gain:"+$17,086.84",change:"54.75%"}};
const holdingValues:Record<string,[string,string]>={BTC:["0.284","$31,923"],ETH:["2.41","$11,259"],SOL:["25.35","$5,109"],ADA:["1,240","$1,066"],XRP:["720","$1,570"]};

const fallbackCoins = [
  { symbol: "BTC", name: "Bitcoin", price: 112408.31, change: 2.48, tone: "orange" },
  { symbol: "ETH", name: "Ethereum", price: 4672.09, change: 1.86, tone: "blue" },
  { symbol: "SOL", name: "Solana", price: 201.48, change: -0.72, tone: "purple" },
];
const memes = [["PORTFOLIO UP 2%","ME PLANNING","MY RETIREMENT"],["BTC MOVES 1%","CRYPTO TWITTER","THIS CHANGES EVERYTHING"],["I BOUGHT THE DIP","THE DIP","KEPT DIPPING"]];

export default function DashboardClient({ user }: { user: { id: string; email: string; name: string } }) {
  const [range, setRange] = useState("24H");
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [notice, setNotice] = useState(false);
  const [memeIndex, setMemeIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, "up" | "down">>({});
  const [coins, setCoins] = useState(fallbackCoins);
  const [preferences,setPreferences]=useState<Preferences>({assets:["BTC","ETH","SOL"],contentTypes:["Market news","AI analysis"],riskLevel:"Balanced"});
  const [insight, setInsight] = useState({ id: "insight", title: "Bitcoin momentum is building — but patience may pay.", body: "BTC has reclaimed its recent trend while exchange reserves remain constructive. Your balanced profile suggests holding steady rather than chasing today’s move." });
  const [story, setStory] = useState({ id: "news", title: "Institutional demand returns as Bitcoin ETFs post strongest week since May", summary: "Net inflows climbed above $1.2B as volatility settled, pointing to renewed conviction from long-term allocators.", source: "Noveo market desk", url: "https://www.coingecko.com/en/news" });
  useEffect(()=>{(async()=>{try{const prefData=await fetch("/api/preferences",{cache:"no-store"}).then(response=>response.json()) as {preferences?:Preferences|null};if(!prefData.preferences){location.href="/onboarding";return;}const prefs=prefData.preferences;setPreferences(prefs);const marketData=await fetch("/api/market").then(response=>response.json()) as {coins:Array<{symbol:string;name:string;price:number;change:number}>};const tones:Record<string,string>={BTC:"orange",ETH:"blue",SOL:"purple",ADA:"blue",XRP:"purple"};setCoins(marketData.coins.filter(coin=>prefs.assets.includes(coin.symbol)).map(coin=>({...coin,tone:tones[coin.symbol]??"orange"})));fetch("/api/news").then(response=>response.json()).then(data=>setStory(data.story)).catch(()=>undefined);fetch("/api/insight",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({assets:prefs.assets,investorType:prefs.riskLevel})}).then(response=>response.json()).then(data=>setInsight(data.insight)).catch(()=>undefined);}catch{/* retain fallback */}})();},[]);
  const vote = (id: string, value: "up" | "down") => {
    setVotes((current) => ({ ...current, [id]: current[id] === value ? undefined! : value }));
    fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contentId: id, contentType: id, vote: value }) }).catch(() => undefined);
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
          <a className="nav-item" href="/onboarding"><span>⚙</span> Preferences</a>
          <button className="profile-mini" onClick={async()=>{await fetch("/api/auth/logout",{method:"POST"});location.href="/login";}}><div className="avatar">{user.name.slice(0,2).toUpperCase()}</div><div><strong>{user.name}</strong><small>{preferences.riskLevel} investor</small></div><span aria-label="Sign out">↪</span></button>
        </div>
      </aside>

      <section className="content" id="overview">
        <header className="topbar">
          <div><p className="eyebrow">YOUR PERSONAL BRIEFING</p><h1>Good morning, {user.name.split(" ")[0]} <span>✦</span></h1></div>
          <div className="header-actions"><button className="icon-button" aria-label="Notifications" onClick={()=>setNotice(value=>!value)}>♢<i /></button><button className="primary-button" onClick={()=>location.href="/onboarding"}>＋ Add asset</button></div>
        </header>
        {notice&&<div className="dashboard-notice" role="status">You’re all caught up — no new alerts.</div>}

        <div className="market-strip">
          <span><b>Global market cap</b> $3.84T <em>+1.7%</em></span><span><b>24h volume</b> $148.6B</span><span><b>BTC dominance</b> 56.2%</span><span className="live"><i /> Market live</span>
        </div>
        <div className="personalization-bar"><span>Following: <b>{preferences.assets.join(" · ")}</b></span><span>Profile: <b>{preferences.riskLevel}</b></span><span>Briefing: <b>{preferences.contentTypes.join(" · ")}</b></span></div>

        <section className="hero-grid">
          <article className="portfolio-card">
            <div className="card-head"><div><p>Portfolio balance · {range} <span className="info">i</span></p><h2>{rangeStats[range].balance}</h2><div className="gain"><strong>{rangeStats[range].gain}</strong> <span>({rangeStats[range].change})</span></div></div><button className="ghost-button" aria-expanded={portfolioOpen} onClick={()=>setPortfolioOpen(value=>!value)}>{portfolioOpen?"Hide holdings ↑":"View portfolio ↗"}</button></div>
            {portfolioOpen&&<div className="holdings" role="region" aria-label="Portfolio holdings">{preferences.assets.map(symbol=><span key={symbol}><b>{symbol}</b>{holdingValues[symbol]?.[0]??"—"}<strong>{holdingValues[symbol]?.[1]??"—"}</strong></span>)}</div>}
            <div className="chart" aria-label={`Portfolio value chart for ${range}`}><div className="chart-line" key={range}>{rangeCharts[range].map((height,index)=><i key={index} style={{height:`${height}%`}} />)}</div><div className="chart-tooltip"><b>{rangeStats[range].balance}</b><small>{range}</small></div></div>
            <div className="chart-footer"><div className="ranges">{["1H","24H","7D","1M","1Y"].map((item)=><button key={item} className={range===item?"selected":""} onClick={()=>setRange(item)}>{item}</button>)}</div><small>Updated just now</small></div>
          </article>

          {preferences.contentTypes.includes("AI analysis")&&<article className="insight-card" id="insights">
            <div className="insight-top"><span className="ai-badge">✦ AI INSIGHT</span><span className="fresh">Fresh today</span></div>
            <h3>{insight.title}</h3>
            <p>{insight.body}</p>
            <div className="signal-row"><div><small>Signal</small><strong><i /> Cautiously bullish</strong></div><div><small>Confidence</small><strong>82%</strong></div><div><small>Horizon</small><strong>7–14 days</strong></div></div>
            <div className="insight-footer"><small>Personalized for your {preferences.riskLevel} strategy</small><div className="vote-group"><span>Helpful?</span><button className={votes[insight.id]==="up"?"voted":""} onClick={()=>vote(insight.id,"up")}>↑</button><button className={votes[insight.id]==="down"?"voted":""} onClick={()=>vote(insight.id,"down")}>↓</button></div></div>
          </article>}
        </section>

        {preferences.contentTypes.includes("Charts & price action")&&<section className="section-block" id="market">
          <div className="section-title"><div><p className="eyebrow">YOUR WATCHLIST</p><h2>Market at a glance</h2></div><div className="section-actions"><div className="vote-group"><span>Useful?</span><button aria-label="Like coin prices" className={votes.prices==="up"?"voted":""} onClick={()=>vote("prices","up")}>↑</button><button aria-label="Dislike coin prices" className={votes.prices==="down"?"voted":""} onClick={()=>vote("prices","down")}>↓</button></div><a className="text-button" href="https://www.coingecko.com/" target="_blank" rel="noreferrer">Explore market →</a></div></div>
          <div className="coin-grid">{coins.map((coin,index)=><article className="coin-card" key={coin.symbol}><div className={`coin-icon ${coin.tone}`}>{coin.symbol[0]}</div><div className="coin-name"><strong>{coin.name}</strong><small>{coin.symbol}</small></div><div className={`spark spark-${index}`} /><div className="coin-price"><strong>{coin.price.toLocaleString("en-US",{style:"currency",currency:"USD"})}</strong><span className={coin.change>=0?"positive":"negative"}>{coin.change>=0?"+":""}{coin.change.toFixed(2)}%</span></div></article>)}</div>
        </section>}

        <section className="lower-grid">
          {preferences.contentTypes.includes("Market news")&&<div className="news-panel"><div className="section-title"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Today&apos;s signal</h2></div><button className="text-button">All stories →</button></div>
            <article className="lead-story"><div className="story-image"><span>₿</span><small>MARKET NEWS</small></div><div><div className="story-meta">CURATED NOW</div><a href={story.url} target="_blank" rel="noreferrer"><h3>{story.title}</h3></a><p>{story.summary}</p><div className="story-bottom"><span>{story.source}</span><div className="vote-group"><button className={votes[story.id]==="up"?"voted":""} onClick={()=>vote(story.id,"up")}>↑</button><button className={votes[story.id]==="down"?"voted":""} onClick={()=>vote(story.id,"down")}>↓</button></div></div></div></article>
          </div>}
          {preferences.contentTypes.includes("Fun & memes")&&<aside className="meme-card"><div className="meme-head"><div><p className="eyebrow">DAILY DOSE</p><h2>Crypto mood</h2></div><button aria-label="Refresh meme" onClick={()=>setMemeIndex(index=>(index+1)%memes.length)}>↻</button></div><div className="meme-art"><span className="moon">◐</span><div className="rocket">▲<i /></div><b>{memes[memeIndex][0]}</b><strong>{memes[memeIndex][1]}<br/>{memes[memeIndex][2]}</strong></div><div className="meme-footer"><span>Accuracy: 100%</span><div className="vote-group"><button className={votes[`meme-${memeIndex}`]==="up"?"voted":""} onClick={()=>vote(`meme-${memeIndex}`,"up")}>↑</button><button className={votes[`meme-${memeIndex}`]==="down"?"voted":""} onClick={()=>vote(`meme-${memeIndex}`,"down")}>↓</button></div></div></aside>}
        </section>
        <footer>Market data is delayed. AI insights are educational and not financial advice.</footer>
      </section>
    </main>
  );
}
