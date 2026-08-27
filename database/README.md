# Database review package

The production application uses two data services:

- **Supabase Authentication** manages user identities, password verification and sessions. Passwords are never stored in the application database.
- **Cloudflare D1** stores the application-owned `profiles`, `preferences` and `feedback` tables.

## Relationship overview

```text
Supabase Auth user
       |
       | same authenticated user id
       v
profiles
   |
   +--> preferences
   |      - selected assets
   |      - investor/risk type
   |      - preferred content types
   |
   +--> feedback
          - content/item identifier
          - content type
          - up/down vote
          - user identifier
          - timestamp
```

`preferences.user_id` has an enforced foreign-key relationship to `profiles.id`.
`feedback.user_id` uses the same authenticated user identifier as a logical
relationship; the deployed schema does not currently enforce it as a foreign key.

## Reviewing the export

[`sanitized-export.sql`](./sanitized-export.sql) reproduces the relevant D1
schema and includes fictional sample data. It can be opened directly or imported
into any SQLite-compatible database.

The export deliberately excludes real email addresses, passwords, access tokens,
JWT keys, Supabase service-role keys and private API credentials. Live read-only
database access can be provided upon request.

