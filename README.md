# OPdex

A One Piece Card Game dex: browse every set, track your collection in
English, Japanese and French (duplicates included) and check Cardmarket prices.

## Stack

| Package                          | Description                                                              |
| -------------------------------- | ------------------------------------------------------------------------ |
| [`apps/web`](./apps/web)         | TanStack Start + shadcn (Base UI) + Tailwind v4, on Cloudflare Workers   |
| [`packages/api`](./packages/api) | Hono API, Drizzle ORM + PostgreSQL (uuid ids), served by the same Worker |
| [`tooling/*`](./tooling)         | Shared ESLint and TypeScript configs                                     |

The Worker entry ([apps/web/src/server.ts](apps/web/src/server.ts)) sends
`/api/*` to Hono and everything else to TanStack Start. During SSR the Hono app
is called in-process ([apps/web/src/lib/api.ts](apps/web/src/lib/api.ts)).
PostgreSQL is reached through Cloudflare Hyperdrive in production and through
`localConnectionString` (docker compose) locally.

## Getting started

```bash
pnpm install                 # installs all packages + Git hooks
cp .env.example .env         # local config (matches docker defaults)
pnpm env-symlink             # symlink .env to apps and packages
pnpm docker:up               # start Postgres (dev :5432, test :5433)
pnpm db:migrate              # create tables
pnpm db:seed                 # small card fixture (or `pnpm cards:import` for everything)
pnpm dev                     # http://localhost:3000
```

## Card data

Cards come from [punk-records](https://github.com/buhbbl/punk-records), a
dataset generated from the official Bandai card lists in English, Japanese and
French. `pnpm cards:import` loads all of it (idempotent upserts, print ids stay
stable), `pnpm db:seed` loads a small committed fixture
([packages/api/fixtures](packages/api/fixtures/punk-records)).

- **set** — a product (OP-01, ST-10, EB-02…) shared by every language
- **card** — gameplay identity (`OP01-001`)
- **print** — a printing of a card: base, parallels `_p1…`, reprints `_r1…`
- **localization** — name, text and image of a print in one language, and the
  set it was released in for that language

Official images send `Cross-Origin-Resource-Policy: same-site`, so they are
served through `/api/images/:lang/:file` (edge-cached).

## Prices

Prices come from Cardmarket public catalog files for One Piece (game 18,
`products_singles_18.json`, `products_nonsingles_18.json` and
`price_guide_18.json`), refreshed daily by a Cloudflare Cron Trigger
(`0 4 * * *`, [apps/web/src/server.ts](apps/web/src/server.ts)) or manually with
`pnpm prices:sync`.

Cardmarket sells Japanese cards in their own expansions (their sealed products
are named "… (Non-English)"), while English and French copies share the English
expansion. Each print therefore has one price per market: `jp` for Japanese
copies, `en` for English and French ones. In a market, the code home expansion
holds its base print (the cheapest product) and its parallels (creation order);
reprints and promos are not matched yet. Prices are stored in euro cents.

## Authentication

[Better Auth](https://better-auth.com) is mounted at `/api/auth/*` with Discord as
the only provider for now. Create an app at
<https://discord.com/developers/applications>, add the redirect
`http://localhost:3000/api/auth/callback/discord` and fill `DISCORD_CLIENT_ID` /
`DISCORD_CLIENT_SECRET` in `.env`. All ids (users, sessions, accounts…) are uuids.

E2E tests sign in through the `signIn` fixture ([apps/web/e2e/fixtures.ts](apps/web/e2e/fixtures.ts)),
which uses Better Auth `testUtils` to create a user and a signed session cookie.

## Deployment

One Cloudflare Worker (`apps/web`) serves the pages, the `/api` Hono app and
the daily Cardmarket cron. Each environment has its own database:

| Environment | Where                                  | Database                                        | Deployed by                                                    |
| ----------- | -------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------- |
| Local       | `pnpm dev` → http://localhost:3000     | docker compose Postgres (`:5432`)               | you                                                            |
| PR preview  | `opdex-pr-<n>.<subdomain>.workers.dev` | Neon branch `preview/pr-<n>`                    | [preview.yml](.github/workflows/preview.yml), on every PR push |
| Production  | your domain (Worker `opdex`)           | Neon main branch, through Cloudflare Hyperdrive | [deploy.yml](.github/workflows/deploy.yml), on push to `main`  |

Both workflows are **skipped until they are configured**, so CI stays green
before that. The full runbook is [docs/deploy.md](docs/deploy.md); the
essentials are below.

### PR preview deployments

Every pull request gets its own app **and** its own database:

```text
PR opened / pushed
  ├─ Neon branch preview/pr-<n>     copied from the `preview` branch (catalog + prices, no users)
  │    └─ pnpm db:migrate + pnpm db:seed
  ├─ Worker opdex-pr-<n>            CLOUDFLARE_ENV=preview build (no Hyperdrive, no cron)
  │    └─ secrets: DATABASE_URL = the PR branch, BETTER_AUTH_*, DISCORD_*, OAUTH_PROXY_*
  ├─ smoke test GET /api/health
  └─ sticky PR comment with the preview URL
PR closed
  └─ Worker and Neon branch deleted
```

#### Set it up (once)

You need a [Neon](https://neon.tech) account (database branching) and a
[Cloudflare](https://dash.cloudflare.com) account (Workers). Then, from the repo
root (Git Bash on Windows):

```bash
gh auth login                      # if not done yet: the script sets GitHub secrets with gh
bash scripts/setup-previews.sh
```

The [setup script](scripts/setup-previews.sh) opens each page, tells you what
to copy and does the rest. Values are kept in `.env.preview` (git-ignored), so
you can stop and re-run it at any time.

| Stage | What you do                                                      | What it sets                                                                           |
| ----- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1     | Create a Neon project, copy its Project ID                       | variable `NEON_PROJECT_ID`                                                             |
| 2     | Create a Neon branch named `preview`, copy its connection string | `.env.preview` only                                                                    |
| 3     | Confirm                                                          | migrates + imports the full catalog and prices into `preview`                          |
| 4     | Create a Neon API key                                            | secret `NEON_API_KEY`                                                                  |
| 5     | Pick your workers.dev subdomain, copy the Cloudflare Account ID  | secret `CLOUDFLARE_ACCOUNT_ID`                                                         |
| 6     | Create an "Edit Cloudflare Workers" API token                    | secret `CLOUDFLARE_API_TOKEN`                                                          |
| 7     | (optional) Discord client id/secret                              | secrets `BETTER_AUTH_SECRET` (generated), `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` |
| 8     | Confirm                                                          | re-runs the Preview workflow on every open PR                                          |

About 3 minutes later every open PR has a comment with its preview link. From
then on, previews are created and updated automatically.

<details>
<summary>Manual setup (without the script)</summary>

1. Neon: create a project, then a branch named `preview`. Load it once (never
   with user data on it):
   ```bash
   DATABASE_URL="<preview branch url>" pnpm db:migrate
   DATABASE_URL="<preview branch url>" pnpm cards:import
   DATABASE_URL="<preview branch url>" pnpm prices:sync
   ```
2. Neon: Account settings → API keys → create one.
3. Cloudflare: enable a workers.dev subdomain, note the Account ID, create an
   API token from the "Edit Cloudflare Workers" template.
4. GitHub (Settings → Secrets and variables → Actions):

   | Kind     | Name                                          | Value                                   |
   | -------- | --------------------------------------------- | --------------------------------------- |
   | variable | `NEON_PROJECT_ID`                             | Neon project id                         |
   | variable | `NEON_PREVIEW_PARENT_BRANCH`                  | optional, defaults to `preview`         |
   | secret   | `NEON_API_KEY`                                | Neon API key                            |
   | secret   | `CLOUDFLARE_ACCOUNT_ID`                       | Cloudflare account id                   |
   | secret   | `CLOUDFLARE_API_TOKEN`                        | Cloudflare API token                    |
   | secret   | `BETTER_AUTH_SECRET`                          | preview-only, `openssl rand -base64 32` |
   | secret   | `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET` | optional, see below                     |
   | variable | `PRODUCTION_URL`                              | optional, see below                     |
   | secret   | `OAUTH_PROXY_SECRET`                          | optional, see below                     |

5. Push a commit to a PR (or re-run its Preview workflow).

</details>

#### Discord sign-in on previews

Discord only accepts redirect URLs registered in advance, so previews sign in
**through production** with Better Auth's OAuth proxy. Once production is live:

- GitHub: variable `PRODUCTION_URL` (`https://<your-domain>`) and secret
  `OAUTH_PROXY_SECRET` (≥ 32 chars, shared with production).
- Production Worker (`cd apps/web`):
  ```bash
  pnpm exec wrangler secret put OAUTH_PROXY_URL      # https://<your-domain> (itself)
  pnpm exec wrangler secret put OAUTH_PROXY_SECRET   # same value as above
  pnpm exec wrangler secret put TRUSTED_ORIGINS      # https://opdex-pr-*.<subdomain>.workers.dev
  ```

Until then previews work for everything except Discord sign-in.

#### Troubleshooting

| Symptom                                                          | Fix                                                                                                                             |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| The "Preview" check is **skipped**                               | `NEON_PROJECT_ID` is not set, or the PR comes from a fork (no secrets for forks)                                                |
| No preview after configuring                                     | Push any commit to the PR branch (runs created before the setup stay skipped)                                                   |
| "Create the preview database branch" fails                       | The step prints Neon's message; check `NEON_API_KEY`, `NEON_PROJECT_ID` and that a branch named `preview` exists                |
| "Branches with an expiration date cannot have child branches"    | Remove the expiration date of the `preview` branch (Neon console → Branches → `preview`)                                        |
| A "Workers Builds" check fails with "missing a `previews` block" | The repo is connected to Cloudflare Workers Builds: disable it (Worker → Settings → Build → Disconnect), GitHub Actions deploys |
| `wrangler deploy` fails with auth errors                         | The API token needs the "Edit Cloudflare Workers" permissions and no IP filtering (`code: 9109` = IP restricted)                |
| Preview URL returns 500                                          | Look at the Worker logs: Cloudflare dashboard → Workers → `opdex-pr-<n>` → Logs                                                 |
| Preview has no cards                                             | Fill the `preview` branch (stage 3 / manual step 1), then push to the PR again                                                  |

### Production

Summary of [docs/deploy.md](docs/deploy.md):

1. Load the Neon main branch once: `DATABASE_URL=… pnpm db:migrate && pnpm cards:import && pnpm prices:sync`.
2. `wrangler hyperdrive create opdex --connection-string=…` and put the id in
   [apps/web/wrangler.jsonc](apps/web/wrangler.jsonc).
3. Discord app redirect: `https://<your-domain>/api/auth/callback/discord`.
4. Worker secrets: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DISCORD_CLIENT_ID`,
   `DISCORD_CLIENT_SECRET` (`wrangler secret put …`).
5. GitHub `production` environment: secrets `DATABASE_URL`,
   `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, variable `PUBLIC_URL`.

Every push to `main` then runs migrations → build → `wrangler deploy` →
`/api/health`. Cardmarket prices refresh daily at 04:00 UTC (Cron Trigger).

## Tests

| Command                 | What                                                     |
| ----------------------- | -------------------------------------------------------- |
| `pnpm test:unit`        | Vitest unit tests (api + web components)                 |
| `pnpm test:api`         | Hono routes with mocked lib functions                    |
| `pnpm test:integration` | Lib functions against the test Postgres (`:5433`)        |
| `pnpm test:e2e`         | Playwright against `pnpm dev`                            |
| `pnpm screenshots`      | Regenerates `docs/screenshots/*.png` for PR descriptions |

## Deployment

Production and preview are two Workers built from the same script
(`apps/web` → `vite build && wrangler deploy`). The only difference is the
[Wrangler environment](https://developers.cloudflare.com/workers/wrangler/environments/)
picked at build time with `CLOUDFLARE_ENV`, declared in
[apps/web/wrangler.jsonc](apps/web/wrangler.jsonc):

| Command                  | `CLOUDFLARE_ENV` | Worker          |
| ------------------------ | ---------------- | --------------- |
| `pnpm deploy:production` | _(unset)_        | `opdex`         |
| `pnpm deploy:preview`    | `preview`        | `opdex-preview` |

Use `pnpm deploy:*`, not `pnpm deploy` (a built-in pnpm command). The examples
below are for production; for preview add `--env preview` to `wrangler` commands
and use the `opdex-preview` names.

### One-time setup (per environment)

Run from `apps/web` after `pnpm wrangler login`:

1. **Database**: create a PostgreSQL database (Neon, Supabase…) reachable from
   Cloudflare, one per environment.
2. **Hyperdrive**: create the config and paste the printed id into
   `wrangler.jsonc` (top-level `hyperdrive` for production,
   `env.preview.hyperdrive` for preview).

   ```bash
   pnpm wrangler hyperdrive create opdex --connection-string="postgresql://…"
   ```

3. **Secrets**: the Worker reads the same variables as `.env`, except the
   database which comes from Hyperdrive.

   ```bash
   pnpm wrangler secret put BETTER_AUTH_SECRET     # openssl rand -base64 32
   pnpm wrangler secret put BETTER_AUTH_URL        # e.g. https://opdex.<account>.workers.dev
   pnpm wrangler secret put DISCORD_CLIENT_ID
   pnpm wrangler secret put DISCORD_CLIENT_SECRET
   pnpm wrangler secret put TRUSTED_ORIGINS        # optional, comma-separated
   ```

4. **Discord**: add `<BETTER_AUTH_URL>/api/auth/callback/discord` to the app's
   redirects (or use a separate Discord app for preview).

### Automatic production deploy (merge to main)

Every push to `main` (i.e. a merged PR) runs CI; once all checks pass, the
`deploy-production` job in [.github/workflows/ci.yml](.github/workflows/ci.yml)
runs `pnpm db:migrate` then `pnpm deploy:production`. Runs on `main` are never
cancelled, and deploys are queued one at a time.

In GitHub → Settings → Environments, create a `production` environment with:

| Kind     | Name                    | Value                                                                   |
| -------- | ----------------------- | ----------------------------------------------------------------------- |
| Secret   | `CLOUDFLARE_API_TOKEN`  | API token from the "Edit Cloudflare Workers" template                   |
| Secret   | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → Workers & Pages → Account ID                     |
| Secret   | `DATABASE_URL`          | Direct connection string of the production database (for migrations)    |
| Variable | `PRODUCTION_URL`        | Optional, shown as the deployment link (e.g. same as `BETTER_AUTH_URL`) |

Worker secrets (`BETTER_AUTH_SECRET`, Discord…) stay in Cloudflare (step 3
above); `wrangler deploy` keeps them across deploys.

### Manual release (preview, or production by hand)

```bash
# 1. Apply pending migrations to the target database (direct URL, not Hyperdrive)
DATABASE_URL="postgresql://…" pnpm db:migrate

# 2. Build and deploy
pnpm deploy:production   # or: pnpm deploy:preview
```

Migrate before deploying so the new code never runs against an old schema. Logs
are available with `pnpm wrangler tail` (add `--env preview` for preview).

To run the production build locally, use `pnpm --filter @opdex/web build` then
`pnpm --filter @opdex/web preview` (served on :3000 against the docker database).

## Quality gate

A [Husky](https://typicode.github.io/husky/) pre-commit hook
([.husky/pre-commit](.husky/pre-commit)) runs typecheck, Prettier, ESLint,
knip, unit and API tests. CI ([.github/workflows/ci.yml](.github/workflows/ci.yml))
runs the same checks plus the integration and e2e suites.
