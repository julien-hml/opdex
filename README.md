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
pnpm dev                     # http://localhost:3000
```

## Authentication

[Better Auth](https://better-auth.com) is mounted at `/api/auth/*` with Discord as
the only provider for now. Create an app at
<https://discord.com/developers/applications>, add the redirect
`http://localhost:3000/api/auth/callback/discord` and fill `DISCORD_CLIENT_ID` /
`DISCORD_CLIENT_SECRET` in `.env`. All ids (users, sessions, accounts…) are uuids.

E2E tests sign in through the `signIn` fixture ([apps/web/e2e/fixtures.ts](apps/web/e2e/fixtures.ts)),
which uses Better Auth `testUtils` to create a user and a signed session cookie.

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
