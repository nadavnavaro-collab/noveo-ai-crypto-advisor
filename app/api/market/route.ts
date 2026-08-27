const fallback = [
  { symbol: "BTC", name: "Bitcoin", price: 112408.31, change: 2.48 },
  { symbol: "ETH", name: "Ethereum", price: 4672.09, change: 1.86 },
  { symbol: "SOL", name: "Solana", price: 201.48, change: -0.72 },
  { symbol: "ADA", name: "Cardano", price: 0.86, change: 1.12 },
  { symbol: "XRP", name: "XRP", price: 2.18, change: -0.31 },
];

export async function GET() {
  try {
    const response = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,cardano,ripple&vs_currencies=usd&include_24hr_change=true", { headers: { accept: "application/json" }, next: { revalidate: 60 } });
    if (!response.ok) throw new Error("CoinGecko unavailable");
    const data = await response.json() as Record<string, { usd: number; usd_24h_change: number }>;
    const map = [["bitcoin", "BTC", "Bitcoin"], ["ethereum", "ETH", "Ethereum"], ["solana", "SOL", "Solana"], ["cardano", "ADA", "Cardano"], ["ripple", "XRP", "XRP"]] as const;
    return Response.json({ source: "CoinGecko", live: true, coins: map.map(([id, symbol, name]) => ({ symbol, name, price: data[id].usd, change: data[id].usd_24h_change })) });
  } catch {
    try {
      const map = [["BTCUSDT","BTC","Bitcoin"],["ETHUSDT","ETH","Ethereum"],["SOLUSDT","SOL","Solana"],["ADAUSDT","ADA","Cardano"],["XRPUSDT","XRP","XRP"]] as const;
      const rows = await Promise.all(map.map(async ([pair,symbol,name]) => {
        const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${pair}`, { headers: { accept: "application/json" }, next: { revalidate: 60 } });
        if (!response.ok) throw new Error("Binance unavailable");
        const data = await response.json() as { lastPrice: string; priceChangePercent: string };
        return { symbol, name, price: Number(data.lastPrice), change: Number(data.priceChangePercent) };
      }));
      return Response.json({ source: "Binance", live: true, coins: rows });
    } catch {
      return Response.json({ source: "Cached fallback", live: false, coins: fallback });
    }
  }
}
