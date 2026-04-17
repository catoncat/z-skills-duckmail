# @z-skills/ingest-worker

Cloudflare Email Worker. Entry point for `*@z-skills.com` inbound mail.

## M1 scope

Parse MIME with `postal-mime` and `console.log` the key fields. No persistence yet.

## Local dev

```bash
pnpm install
pnpm --filter @z-skills/ingest-worker dev
```

Email handlers cannot be triggered by `wrangler dev` directly; for a real smoke test, deploy and use `wrangler tail`:

```bash
pnpm --filter @z-skills/ingest-worker deploy
pnpm --filter @z-skills/ingest-worker tail
# then send an email to hello@z-skills.com from any mailbox
```

## Dashboard one-time setup

1. Email → Email Routing: enable for `z-skills.com`, verify MX.
2. Routes → **Catch-all address** → **Send to a Worker** → `ingest-worker`.

## Environment

No secrets in M1. Future vars (M2+):

- `ALLOWED_DOMAIN` — defaults to `z-skills.com`.
- D1 binding `DB`, R2 binding `RAW`, Durable Object `REALTIME`.
