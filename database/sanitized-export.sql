-- Noveo AI sanitized database export for assignment review.
-- This file mirrors the deployed Cloudflare D1 schema and contains fictional
-- sample records only. It contains no real users, passwords, tokens or secrets.

PRAGMA foreign_keys = ON;

CREATE TABLE profiles (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  investor_type TEXT NOT NULL DEFAULT 'balanced',
  onboarding_complete INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE preferences (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  user_id TEXT NOT NULL,
  assets TEXT NOT NULL,
  content_types TEXT NOT NULL,
  risk_level TEXT NOT NULL DEFAULT 'balanced',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id)
);

CREATE UNIQUE INDEX idx_preferences_user_id
  ON preferences (user_id);

CREATE TABLE feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  user_id TEXT NOT NULL,
  content_id TEXT NOT NULL,
  content_type TEXT NOT NULL,
  vote TEXT NOT NULL CHECK (vote IN ('up', 'down')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX idx_feedback_user_content
  ON feedback (user_id, content_id);

-- Sanitized sample data. The user identifiers and email addresses are fictional.
INSERT INTO profiles
  (id, email, name, investor_type, onboarding_complete, created_at)
VALUES
  ('review-user-001', 'reviewer@example.com', 'Noveo Reviewer', 'Balanced', 1, '2026-08-27 09:00:00'),
  ('review-user-002', 'demo@example.com', 'Demo Investor', 'Day trader', 1, '2026-08-27 09:05:00');

INSERT INTO preferences
  (user_id, assets, content_types, risk_level, updated_at)
VALUES
  ('review-user-001', '["BTC","ETH","SOL"]', '["Market news","Charts & price action","AI analysis","Fun & memes"]', 'Balanced', '2026-08-27 09:10:00'),
  ('review-user-002', '["ADA","XRP"]', '["Charts & price action","Market news","AI analysis"]', 'Day trader', '2026-08-27 09:12:00');

INSERT INTO feedback
  (user_id, content_id, content_type, vote, created_at)
VALUES
  ('review-user-001', 'prices', 'prices', 'up', '2026-08-27 09:15:00'),
  ('review-user-001', 'market-news-sample', 'market-news-sample', 'up', '2026-08-27 09:16:00'),
  ('review-user-002', 'fallback-Day trader-ADA-XRP', 'fallback-Day trader-ADA-XRP', 'down', '2026-08-27 09:17:00');
