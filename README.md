# z-skills-duckmail

Self-hosted temporary email service for `z-skills.com`, built entirely on Cloudflare (Email Routing + Workers + D1 + R2 + Durable Objects). Frontend is a fork of [MoonWeSif/DuckMail](https://github.com/MoonWeSif/DuckMail) (added later under `apps/web`).

See [`docs/`](./docs) for design; Notion project page is the source of truth for requirements.

## Layout

```
apps/
  ingest-worker/   # Email Worker: receives SMTP traffic from Email Routing, parses MIME.
  api-worker/      # REST API (Mail.tm-compatible) — not yet implemented in M1.
  web/             # DuckMail fork — added in M3.
packages/
  shared/          # Shared types/utilities across workers.
```

## Quick start

```bash
pnpm install
pnpm dev:ingest        # wrangler dev
pnpm tail:ingest       # wrangler tail (production logs)
pnpm deploy:ingest     # wrangler deploy
```

See [`AGENTS.md`](./AGENTS.md) for the agent-focused working context.
