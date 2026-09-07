# Noveo AI — Crypto Advisor

Noveo AI is a personalized crypto intelligence dashboard that turns market data, news and AI analysis into a calm daily briefing tailored to each investor. The name combines the **N** of **Nadav Navaro** with **oveo** from **Moveo**.

## Product flow

1. A visitor creates an account or signs in at `/login`.
2. New users complete a three-step onboarding flow at `/onboarding`.
3. The dashboard prioritizes selected assets, investor horizon and content preferences.
4. Every insight, story and meme accepts feedback that is stored for future ranking improvements.

## Highlights

- Responsive premium dashboard for desktop, tablet and mobile
- Real email/password authentication with Supabase Auth and secure HTTP-only sessions
- Personalized onboarding for assets, investor style and content mix
- Portfolio overview, watchlist, news, AI insight and daily meme
- Persistent feedback model backed by Cloudflare D1
- A live one-unit portfolio whose value and history follow the user-selected assets
- Graceful API fallback behavior for a reliable demo
- Accessible labels, keyboard-friendly controls and clear financial disclaimer
- Open Graph and X social preview metadata

## Architecture

- Vinext / React 19 / TypeScript
- Tailwind CSS 4 plus product-specific responsive CSS
- Cloudflare D1 with Drizzle ORM
- Cloudflare Worker-compatible deployment via OpenAI Sites

Cloudflare D1 is a serverless database built on SQLite. The schema contains `profiles`, `preferences` and `feedback`. Unique indexes prevent duplicate preference records and duplicate votes per user/content pair.

The UI is split into focused dashboard section components, while server routes under `app/api` own authentication, market data, news, AI, memes, preferences and feedback. Database definitions live separately under `db`.

## External APIs

- **CoinGecko** — live cryptocurrency prices and 24-hour changes
- **Kraken public market API** — keyless live price fallback using one market request
- **Binance public market API** — keyless live price fallback if CoinGecko is rate-limited
- **CryptoPanic** — market news when `CRYPTOPANIC_API_KEY` is configured
- **Cointelegraph RSS** — keyless crypto-specific live news source when CryptoPanic is not configured
- **OpenRouter** — personalized AI insight when `OPENROUTER_API_KEY` is configured
- **Imgflip** — dynamic meme templates without exposing credentials

Every external content route returns reliable fallback data if a free service is unavailable or rate-limited.

## Local development

Requirements: Node.js 22.13 or later.

```bash
npm ci
npm run dev
```

Run the production validation with `npm run build`. Database schema changes are converted into migrations with `npm run db:generate`.

The deployed application is available at [https://noveo-ai.nadav2803.chatgpt.site](https://noveo-ai.nadav2803.chatgpt.site).

## Reviewer flow

Create an account with a name, email address and password of at least eight characters. The dashboard is server-protected and cannot be opened without a valid Supabase session. New accounts complete onboarding before the dashboard loads. Preferences and feedback are stored per authenticated user in Cloudflare D1. Reliable fallback content keeps the four required dashboard sections available if a free external API is temporarily unavailable.

## Database access

The application uses Supabase Authentication for user identity management and Cloudflare D1 for application data. A sanitized database export containing the relevant schema and fictional sample data for `profiles`, `preferences` and `feedback` is included in [`database/sanitized-export.sql`](./database/sanitized-export.sql). A relationship diagram and review notes are available in [`database/README.md`](./database/README.md).

No passwords, secrets, JWT keys, service-role keys or private API credentials are included. Live read-only database access can be provided upon request.

## Recommendation-learning process

Each feedback event stores the user, content identifier, content type, vote and timestamp. A future ranking pipeline can aggregate signals by asset, format, topic and investor profile. Offline evaluation should compare ranking quality against a holdout period before any update is promoted. Raw votes should remain auditable, and models should never infer risk tolerance solely from engagement.

## AI collaboration

The required summary of AI-assisted work is documented in [AI_USAGE.md](./AI_USAGE.md).

## Disclaimer

Noveo AI provides educational market information only. It does not provide financial advice.
