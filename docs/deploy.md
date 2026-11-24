# Deploying OPdex to Cloudflare

One Worker (`apps/web`) serves the pages, the `/api` Hono app and the daily
Cardmarket cron. PostgreSQL is reached through Hyperdrive.

## 1. PostgreSQL

Any PostgreSQL 15+ reachable from Cloudflare works (Neon, Supabase, Crunchy,
self-hosted…). Note its connection string, then apply the schema and load the
catalog once from your machine:

```bash
DATABASE_URL="postgres://…" pnpm db:migrate
DATABASE_URL="postgres://…" pnpm cards:import   # en, jp, fr (~13k rows)
DATABASE_URL="postgres://…" pnpm prices:sync    # today's Cardmarket prices
```

## 2. Hyperdrive

```bash
cd apps/web
pnpm exec wrangler login
pnpm exec wrangler hyperdrive create opdex --connection-string="postgres://…"
```

Put the printed id in [apps/web/wrangler.jsonc](../apps/web/wrangler.jsonc)
(`hyperdrive[0].id`, replacing the zeros) and commit it — it is not a secret.

## 3. Discord application

In <https://discord.com/developers/applications> → OAuth2, add the redirect
`https://<your-domain>/api/auth/callback/discord`.

## 4. Worker secrets

```bash
cd apps/web
pnpm exec wrangler secret put BETTER_AUTH_SECRET     # openssl rand -base64 32
pnpm exec wrangler secret put BETTER_AUTH_URL        # https://<your-domain>
pnpm exec wrangler secret put DISCORD_CLIENT_ID
pnpm exec wrangler secret put DISCORD_CLIENT_SECRET
```

## 5. GitHub Actions

[deploy.yml](../.github/workflows/deploy.yml) runs on every push to `main`:
migrations → build → `wrangler deploy` → `/api/health` smoke test.

Create a `production` environment in the repository settings with:

| Kind     | Name                    | Value                                                               |
| -------- | ----------------------- | ------------------------------------------------------------------- |
| secret   | `DATABASE_URL`          | direct connection string (migrations)                               |
| secret   | `CLOUDFLARE_API_TOKEN`  | token with the "Edit Cloudflare Workers" template + Hyperdrive read |
| secret   | `CLOUDFLARE_ACCOUNT_ID` | your account id                                                     |
| variable | `PUBLIC_URL`            | `https://<your-domain>` (or the `*.workers.dev` URL)                |

## Cron

`wrangler.jsonc` declares `"crons": ["0 4 * * *"]`: the Worker refreshes
Cardmarket prices every day at 04:00 UTC. Locally:
`curl "http://localhost:3000/cdn-cgi/handler/scheduled?cron=0+4+*+*+*"`.
