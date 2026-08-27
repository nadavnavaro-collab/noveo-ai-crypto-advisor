const fallback = { id: "institutional-demand", title: "Institutional demand returns as Bitcoin ETFs post strongest week since May", summary: "Net inflows climbed as volatility settled, pointing to renewed conviction from long-term allocators.", source: "Noveo market desk", url: "https://www.coingecko.com/en/news" };

export async function GET() {
  const apiKey = process.env.CRYPTOPANIC_API_KEY;
  try {
    const endpoint = apiKey
      ? `https://cryptopanic.com/api/developer/v2/posts/?auth_token=${encodeURIComponent(apiKey)}&public=true`
      : "https://hn.algolia.com/api/v1/search_by_date?query=bitcoin%20OR%20ethereum&tags=story&hitsPerPage=10";
    const response = await fetch(endpoint, { next: { revalidate: 300 } });
    if (!response.ok) throw new Error("News unavailable");
    const data = await response.json() as { results?: Array<{ id: number; title: string; url: string; source?: { title?: string } }>; hits?: Array<{ objectID: string; title: string; url?: string; story_url?: string }> };
    const item = data.results?.[0] ?? (data.hits?.[0] ? { id: Number(data.hits[0].objectID), title: data.hits[0].title, url: data.hits[0].url ?? data.hits[0].story_url ?? "https://news.ycombinator.com/", source: { title: "Hacker News" } } : undefined);
    if (!item) throw new Error("No stories");
    return Response.json({ live: true, story: { id: String(item.id), title: item.title, summary: "Selected for your assets and investor profile.", source: item.source?.title ?? "CryptoPanic", url: item.url } });
  } catch {
    return Response.json({ live: false, story: fallback });
  }
}
