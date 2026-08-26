const fallback = { id: "institutional-demand", title: "Institutional demand returns as Bitcoin ETFs post strongest week since May", summary: "Net inflows climbed as volatility settled, pointing to renewed conviction from long-term allocators.", source: "Noveo market desk", url: "https://www.coingecko.com/en/news" };

export async function GET() {
  const apiKey = process.env.CRYPTOPANIC_API_KEY;
  if (!apiKey) return Response.json({ live: false, story: fallback });
  try {
    const response = await fetch(`https://cryptopanic.com/api/developer/v2/posts/?auth_token=${encodeURIComponent(apiKey)}&public=true`, { next: { revalidate: 300 } });
    if (!response.ok) throw new Error("News unavailable");
    const data = await response.json() as { results?: Array<{ id: number; title: string; url: string; source?: { title?: string } }> };
    const item = data.results?.[0];
    if (!item) throw new Error("No stories");
    return Response.json({ live: true, story: { id: String(item.id), title: item.title, summary: "Selected for your assets and investor profile.", source: item.source?.title ?? "CryptoPanic", url: item.url } });
  } catch {
    return Response.json({ live: false, story: fallback });
  }
}
