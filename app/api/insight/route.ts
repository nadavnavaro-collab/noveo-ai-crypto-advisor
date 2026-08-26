const fallback = { id: "balanced-btc-momentum", title: "Bitcoin momentum is building — but patience may pay.", body: "BTC is holding its recent trend while short-term volatility remains elevated. A balanced profile favors position discipline over chasing a single daily move.", signal: "Cautiously bullish", confidence: 82, horizon: "7–14 days" };

export async function POST(request: Request) {
  const input = await request.json().catch(() => ({})) as { assets?: string[]; investorType?: string };
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return Response.json({ live: false, insight: fallback });
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", { method: "POST", headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" }, body: JSON.stringify({ model: "openrouter/free", messages: [{ role: "system", content: "Return concise educational crypto market context, never financial advice." }, { role: "user", content: `Give one short insight for a ${input.investorType ?? "balanced"} investor following ${(input.assets ?? ["BTC", "ETH", "SOL"]).join(", ")}.` }] }) });
    if (!response.ok) throw new Error("AI unavailable");
    const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const body = data.choices?.[0]?.message?.content;
    if (!body) throw new Error("Empty insight");
    return Response.json({ live: true, insight: { ...fallback, id: `ai-${Date.now()}`, body } });
  } catch {
    return Response.json({ live: false, insight: fallback });
  }
}
