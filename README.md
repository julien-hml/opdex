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
`products_singles_18.json` + `price_guide_18.json`), refreshed daily by a
Cloudflare Cron Trigger (`0 4 * * *`, [apps/web/src/server.ts](apps/web/src/server.ts))
or manually with `pnpm prices:sync`. A code home expansion on Cardmarket holds
its base print (the cheapest product) and its parallels (creation order);
reprints and promos are not matched yet. Prices are stored in euro cents and
apply to every language.

## Authentication

[Better Auth](https://better-auth.com) is mounted at `/api/auth/*` with Discord as
the only provider for now. Create an app at
<https://discord.com/developers/applications>, add the redirect
`http://localhost:3000/api/auth/callback/discord` and fill `DISCORD_CLIENT_ID` /
`DISCORD_CLIENT_SECRET` in `.env`. All ids (users, sessions, accounts…) are uuids.

E2E tests sign in through the `signIn` fixture ([apps/web/e2e/fixtures.ts](apps/web/e2e/fixtures.ts)),
which uses Better Auth `testUtils` to create a user and a signed session cookie.

## Deployment

Cloudflare Workers + Hyperdrive, deployed by GitHub Actions on `main`: see
[docs/deploy.md](docs/deploy.md).

## Tests

| Command                 | What                                                     |
| ----------------------- | -------------------------------------------------------- |
| `pnpm test:unit`        | Vitest unit tests (api + web components)                 |
| `pnpm test:api`         | Hono routes with mocked lib functions                    |
| `pnpm test:integration` | Lib functions against the test Postgres (`:5433`)        |
| `pnpm test:e2e`         | Playwright against `pnpm dev`                            |
| `pnpm screenshots`      | Regenerates `docs/screenshots/*.png` for PR descriptions |

## Quality gate

A [Husky](https://typicode.github.io/husky/) pre-commit hook
([.husky/pre-commit](.husky/pre-commit)) runs typecheck, Prettier, ESLint,
knip, unit and API tests. CI ([.github/workflows/ci.yml](.github/workflows/ci.yml))
runs the same checks plus the integration and e2e suites.
