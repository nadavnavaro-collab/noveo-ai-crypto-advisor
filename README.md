# Noveo AI — Crypto Advisor

Noveo AI is a personalized crypto intelligence dashboard that turns market data, news and AI analysis into a calm daily briefing tailored to each investor. The name combines the **N** of **Nadav Navaro** with **oveo** from **Moveo**.

## Product flow

1. A visitor creates an account or signs in at `/login`.
2. New users complete a three-step onboarding flow at `/onboarding`.
3. The dashboard prioritizes selected assets, investor horizon and content preferences.
4. Every insight, story and meme accepts feedback that is stored for future ranking improvements.

## Highlights

- Responsive premium dashboard for desktop, tablet and mobile
- Login/signup validation and reviewer-friendly demo access
- Personalized onboarding for assets, investor style and content mix
- Portfolio overview, watchlist, news, AI insight and daily meme
- Persistent feedback model backed by Cloudflare D1
- Graceful API fallback behavior for a reliable demo
- Accessible labels, keyboard-friendly controls and clear financial disclaimer
- Open Graph and X social preview metadata

## Architecture

- Vinext / React 19 / TypeScript
- Tailwind CSS 4 plus product-specific responsive CSS
- Cloudflare D1 with Drizzle ORM
- Cloudflare Worker-compatible deployment via OpenAI Sites

The schema contains `profiles`, `preferences` and `feedback`. Unique indexes prevent duplicate preference records and duplicate votes per user/content pair.

## Local development

Requirements: Node.js 22.13 or later.

```bash
npm ci
npm run dev
```

Run the production validation with `npm run build`. Database schema changes are converted into migrations with `npm run db:generate`.

## Demo

The UI includes realistic fallback content so reviewers can inspect the complete product even when a free external API is unavailable. The login screen accepts any valid email address and password of at least eight characters in demo mode.

## Recommendation-learning process

Each feedback event stores the user, content identifier, content type, vote and timestamp. A future ranking pipeline can aggregate signals by asset, format, topic and investor profile. Offline evaluation should compare ranking quality against a holdout period before any update is promoted. Raw votes should remain auditable, and models should never infer risk tolerance solely from engagement.

## AI collaboration

The required summary of AI-assisted work is documented in [AI_USAGE.md](./AI_USAGE.md).

## Disclaimer

Noveo AI provides educational market information only. It does not provide financial advice.
