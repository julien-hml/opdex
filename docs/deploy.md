# Deploying OPdex to Cloudflare

One Worker (`apps/web`) serves the pages, the `/api` Hono app and the daily
Cardmarket cron. PostgreSQL is reached through Hyperdrive.

**Quick path:** run `bash scripts/setup-production.sh` (Git Bash on Windows)
from the repo root. It walks through steps 1–5 below, and first turns off
Cloudflare Workers Builds if the Worker is connected to the repository:
production is deployed by GitHub Actions only, so migrations always run first.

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

The `deploy-production` job in [ci.yml](../.github/workflows/ci.yml) runs on
every push to `main`, once every check has passed: migrations → `vite build` →
`wrangler deploy` → `/api/health` smoke test. `gh workflow run ci.yml --ref main`
redeploys without a new commit.

| Where                         | Kind     | Name                    | Value                                                                |
| ----------------------------- | -------- | ----------------------- | -------------------------------------------------------------------- |
| `production` environment      | secret   | `DATABASE_URL`          | direct connection string (migrations)                                |
| repository (shared, previews) | secret   | `CLOUDFLARE_API_TOKEN`  | "Edit Cloudflare Workers" template **+ Account · Hyperdrive · Read** |
| repository (shared, previews) | secret   | `CLOUDFLARE_ACCOUNT_ID` | your account id                                                      |
| repository                    | variable | `PRODUCTION_URL`        | `https://<your-domain>` (or the `*.workers.dev` URL)                 |

The job is skipped while `PRODUCTION_URL` is unset: set it last, once steps
1–4 are done. It must be a **repository** variable (job conditions cannot read
environment variables); previews use it too, for Discord sign-in.

## Card images

The official sites refuse to be hot-linked and drop many connections from
Workers, so card images are served from the `opdex-card-images` R2 bucket
(binding `CARD_IMAGES`, shared by production and previews). Create it once and
fill it from your machine:

```bash
pnpm --filter @opdex/web exec wrangler r2 bucket create opdex-card-images
CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_API_TOKEN=… pnpm images:mirror
```

The Worker only reads the bucket: an image that is not mirrored is a 404. Only
missing images are downloaded, so run it again after `pnpm cards:import`.
[images.yml](../.github/workflows/images.yml) runs it every Monday (and by
hand: `gh workflow run images.yml`) to pick up new sets.

## Cron

Every day, in this order:

- 03:30 UTC, GitHub Actions ([cards.yml](../.github/workflows/cards.yml)):
  `pnpm cards:import` imports the punk-records card catalog (new sets and
  languages) into the production database (`DATABASE_URL` secret of the
  `production` environment).
- 04:00 UTC, the Worker's Cron Trigger (`wrangler.jsonc`): refreshes
  Cardmarket prices.

The import reads ~170 files from GitHub, more than the 50 subrequests a Worker
run gets on the Workers free plan: run in the Worker it was cut short, and the
price files after it were refused too. For the same reason the admin refresh of
the cards (below) only works on the Workers Paid plan. Locally:
`curl "http://localhost:3000/cdn-cgi/handler/scheduled?cron=0+4+*+*+*"`.

## Admins

Admins get a **Refresh cards & prices** entry in the user menu
(`POST /api/admin/refresh`: the card import and/or the price sync, on
demand; the card import needs the Workers Paid plan, see [Cron](#cron)). Roles
come from the Better Auth [admin plugin](https://better-auth.com/docs/plugins/admin) (`users.role`).
Grant one by SQL once the user has signed in:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

The session cookie caches the user for 5 minutes: sign out and in again to see
the entry right away.

## PR previews

[preview.yml](../.github/workflows/preview.yml) gives every pull request its
own environment, refreshed on each push and deleted when the PR is closed:

```text
Neon branch  preview/pr-<n>   <- branched from the `preview` branch, then db:migrate + cards:import + prices:sync
Worker       opdex-pr-<n>     <- CLOUDFLARE_ENV=preview build (no Hyperdrive, no cron), DATABASE_URL secret
PR comment   preview URL      <- sticky, updated on every deploy
```

Production Postgres must be on [Neon](https://neon.tech) for the database
branches.

**Quick path:** run `bash scripts/setup-previews.sh` (Git Bash on Windows) from
the repo root. It walks through steps 1–3 below in the browser, fills the
`preview` branch, sets the GitHub secrets and re-runs the open PR previews.

1. In Neon, create a branch named `preview` **without user data** (e.g. right
   after the first `pnpm cards:import` + `pnpm prices:sync`, before anyone
   signs in, or truncate `users` on it). PR branches are copies of it.
2. In the Cloudflare dashboard, enable the `workers.dev` subdomain.
3. Create a `preview` GitHub environment:

| Kind     | Name                            | Value                                                |
| -------- | ------------------------------- | ---------------------------------------------------- |
| secret   | `NEON_API_KEY`                  | Neon API key                                         |
| variable | `NEON_PROJECT_ID`               | Neon project id                                      |
| variable | `NEON_PREVIEW_PARENT_BRANCH`    | optional, defaults to `preview`                      |
| secret   | `CLOUDFLARE_API_TOKEN`          | same as production                                   |
| secret   | `CLOUDFLARE_ACCOUNT_ID`         | same as production                                   |
| secret   | `BETTER_AUTH_SECRET`            | a preview-only secret (≥ 32 chars)                   |
| secret   | `DISCORD_CLIENT_ID` / `_SECRET` | same Discord app as production                       |
| variable | `PRODUCTION_URL`                | `https://<your-domain>` (Discord sign-in, see below) |
| secret   | `OAUTH_PROXY_SECRET`            | shared with production (≥ 32 chars)                  |

### Discord sign-in on previews

Discord only accepts registered redirect URLs, so previews use Better Auth's
OAuth proxy: Discord calls back **production**, which hands the session to the
preview. On the production Worker also set:

```bash
pnpm exec wrangler secret put OAUTH_PROXY_URL      # https://<your-domain> (itself)
pnpm exec wrangler secret put OAUTH_PROXY_SECRET   # same value as the preview one
pnpm exec wrangler secret put TRUSTED_ORIGINS      # https://opdex-pr-*.<subdomain>.workers.dev
```

Without these, previews work for everything except Discord sign-in.
