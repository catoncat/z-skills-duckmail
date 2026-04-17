# AGENTS.md — z-skills-duckmail

Working context for coding agents operating in this repository.

## Project in one paragraph

Self-hosted temporary email service on Cloudflare. Domain: `z-skills.com`. Inbound email (`*@z-skills.com`) is routed by Cloudflare Email Routing to an Email Worker (`apps/ingest-worker`), which parses MIME and will eventually persist to D1/R2 and broadcast to SSE subscribers via a Durable Object. A REST API (`apps/api-worker`, Mail.tm-compatible contract) exposes data to a DuckMail-based frontend (`apps/web`, fork added later). v1 is recv-only. No anonymous API. Rate limit: 10 accounts / IP / day. v1 only `@z-skills.com` — no subdomains.

## Tech stack

- **Runtime:** Cloudflare Workers (ES modules), Node-compat where needed.
- **Language:** TypeScript (strict).
- **Package manager:** pnpm workspaces (`pnpm@9`, Node 20).
- **Storage:** D1 (metadata), R2 (raw `.eml` + attachments), Durable Object (SSE pub/sub, rate-limit counters).
- **Frontend (future):** Next.js (DuckMail fork) on Cloudflare Pages.
- **MIME parser:** [`postal-mime`](https://github.com/postalsys/postal-mime).
- **Routing/HTTP:** Hono (planned for api-worker).

## Repo layout

```
apps/
  ingest-worker/   # Email Worker entry (src/index.ts); wrangler.toml has [[email]] binding.
  api-worker/      # Hono REST API (M2+). Placeholder for now.
packages/
  shared/          # Shared TS types + helpers.
docs/              # Design docs, ADRs.
```

## Conventions

- **Branches:** `feat/*`, `fix/*`, `chore/*`, `docs/*`, `test/*`, `refactor/*`. Milestone branches prefixed `feat/mN-*`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`). Keep commits small and focused.
- **Code style:** 2-space indent, LF, UTF-8, final newline. `strict` TS; no `any` without justification.
- **Imports:** `@z-skills/shared` for cross-package code. No deep relative paths across packages.
- **Secrets:** never commit. Use `wrangler secret put` and `.dev.vars` (gitignored). Document required vars in each app's README.
- **Logs:** `console.log` is fine for Workers; include a short tag like `[ingest]` for grepability.

## Build / dev / deploy

Root scripts:

- `pnpm install` — install all workspaces.
- `pnpm typecheck` — typecheck every package.
- `pnpm dev:ingest` — `wrangler dev` on the ingest worker.
- `pnpm tail:ingest` — `wrangler tail` against deployed ingest worker.
- `pnpm deploy:ingest` — `wrangler deploy` the ingest worker.

Per-app: run `pnpm --filter <name> <script>` (e.g. `pnpm --filter @z-skills/ingest-worker dev`).

### Cloudflare setup (one-time, manual via dashboard)

1. Add `z-skills.com` to Cloudflare (done).
2. Email → Email Routing → enable, verify MX records (Cloudflare will add them).
3. Routes → catch-all `*@z-skills.com` → **Send to a Worker** → `ingest-worker`.
4. After `wrangler deploy`, confirm route binding; then send a test email and watch `wrangler tail`.

## Testing / verification ladder

When applicable:

1. `pnpm typecheck` (or `tsc --noEmit` in the changed app).
2. `pnpm --filter <app> test` — focused tests.
3. Smoke test:
   - ingest-worker: `wrangler dev --test-scheduled`? no — use `wrangler tail` after deploy and send a real email; or use `wrangler email --local` if available.
   - api-worker: `curl` against local `wrangler dev` port.

For M1, smoke test is: send email to `hello@z-skills.com`, observe parsed fields in `wrangler tail`.

## Security / abuse notes

- No anonymous API. All account creation/reads require a token; the account-creation endpoint is gated (Turnstile / Origin check) at the edge.
- Rate limit: 10 account creations per IP per 24h (Durable Object counter, sliding window).
- HTML email rendered client-side inside a sandboxed iframe.
- Strip unsafe headers before persisting; keep raw `.eml` in R2 for audit but never serve it unauthenticated.

## Non-goals (v1)

Sending email, user auth/registration, paid tiers, custom domains for other users, native apps.

## Useful links

- DuckMail upstream: <https://github.com/MoonWeSif/DuckMail>
- `postal-mime`: <https://github.com/postalsys/postal-mime>
- CF Email Workers: <https://developers.cloudflare.com/email-routing/email-workers/>
- Mail.tm API (contract we mimic): <https://docs.mail.tm/>
