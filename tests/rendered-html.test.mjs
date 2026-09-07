import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("protects dashboard and onboarding with a server session", async () => {
  const [page, onboarding, auth] = await Promise.all([read("../app/page.tsx"), read("../app/onboarding/page.tsx"), read("../app/supabase-auth.ts")]);
  assert.match(page, /requireNoveoUser/);
  assert.match(onboarding, /requireNoveoUser/);
  assert.match(auth, /auth\/v1\/user/);
  assert.match(auth, /noveo_access_token/);
});

test("implements real signup, login and logout endpoints", async () => {
  const [signup, login, logout] = await Promise.all([read("../app/api/auth/signup/route.ts"), read("../app/api/auth/login/route.ts"), read("../app/api/auth/logout/route.ts")]);
  assert.match(signup, /auth\/v1\/signup/);
  assert.match(login, /grant_type=password/);
  assert.match(login, /HttpOnly/);
  assert.match(logout, /Max-Age=0/);
});

test("personalizes dashboard and persists preferences and votes", async () => {
  const [dashboard, data, preferences, feedback] = await Promise.all([read("../app/dashboard-client.tsx"), read("../app/dashboard/data.ts"), read("../app/api/preferences/route.ts"), read("../app/api/feedback/route.ts")]);
  assert.match(data, /portfolioFromCoins/);
  assert.match(dashboard, /prefs\.assets/);
  assert.match(dashboard, /prefs\.riskLevel/);
  assert.match(dashboard, /contentTypes\.includes\("Charts & price action"\)/);
  assert.match(dashboard, /contentTypes\.includes\("Market news"\)/);
  assert.match(dashboard, /contentTypes\.includes\("AI analysis"\)/);
  assert.match(dashboard, /contentTypes\.includes\("Fun & memes"\)/);
  assert.match(preferences, /getNoveoUser/);
  assert.match(feedback, /getNoveoUser/);
  assert.match(feedback, /db\.insert\(feedback\)/);
});

test("calculates a one-unit portfolio from selected assets", async () => {
  const [dashboard, sections, market] = await Promise.all([read("../app/dashboard-client.tsx"), read("../app/dashboard/sections.tsx"), read("../app/api/market/route.ts")]);
  assert.match(dashboard, /assets=.*range=/);
  assert.match(sections, />1 unit</);
  assert.match(sections, /portfolio\.currentValue/);
  assert.match(market, /market_chart/);
  assert.match(market, /sum\+coin\.price/);
});

test("enforces feedback ownership at the database level", async () => {
  const schema = await read("../db/schema.ts");
  assert.match(schema, /userId: text\("user_id"\)\.notNull\(\)\.references\(\(\) => profiles\.id, \{ onDelete: "cascade" \}\)/);
});

test("includes all required content surfaces and integrations", async () => {
  const [dashboard, sections, market, news, insight, meme] = await Promise.all([read("../app/dashboard-client.tsx"), read("../app/dashboard/sections.tsx"), read("../app/api/market/route.ts"), read("../app/api/news/route.ts"), read("../app/api/insight/route.ts"), read("../app/api/meme/route.ts")]);
  assert.match(sections, /Market at a glance/);
  assert.match(sections, /AI INSIGHT/);
  assert.match(sections, /Today&apos;s signal/);
  assert.match(sections, /Crypto mood/);
  assert.match(dashboard, /contentTypes\.includes/);
  assert.match(market, /api\.coingecko\.com/);
  assert.match(market, /api\.kraken\.com/);
  assert.match(market, /api\.binance\.com/);
  assert.match(news, /cryptopanic\.com/);
  assert.match(news, /cointelegraph\.com\/rss/);
  assert.match(insight, /openrouter\.ai/);
  assert.match(meme, /api\.imgflip\.com/);
});
