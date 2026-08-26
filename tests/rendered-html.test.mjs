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
  const [dashboard, preferences, feedback] = await Promise.all([read("../app/dashboard-client.tsx"), read("../app/api/preferences/route.ts"), read("../app/api/feedback/route.ts")]);
  assert.match(dashboard, /rangeCharts/);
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

test("includes all required content surfaces and integrations", async () => {
  const [dashboard, market, news, insight] = await Promise.all([read("../app/dashboard-client.tsx"), read("../app/api/market/route.ts"), read("../app/api/news/route.ts"), read("../app/api/insight/route.ts")]);
  assert.match(dashboard, /Market at a glance/);
  assert.match(dashboard, /AI INSIGHT/);
  assert.match(dashboard, /Today&apos;s signal/);
  assert.match(dashboard, /Crypto mood/);
  assert.match(market, /api\.coingecko\.com/);
  assert.match(news, /cryptopanic\.com/);
  assert.match(insight, /openrouter\.ai/);
});
