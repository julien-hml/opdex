# Self-hosting OPdex (Docker, VPS, Kubernetes)

Besides the Cloudflare Worker ([deploy.md](deploy.md)), OPdex runs as a single
Node process: the pages, the `/api` and the daily catalog refresh. It needs
only PostgreSQL 15+ and a directory for card images.

The image is published to `ghcr.io/julien-hml/opdex` by
[docker.yml](../.github/workflows/docker.yml) (`latest` from `main`, `sha-…`
per commit, `x.y.z` per `v*` tag, amd64 and arm64). Build it yourself with
`docker build -t opdex .` from the repo root.

## How it differs from the Worker

`OPDEX_TARGET=node vite build` (`pnpm build:node`) bundles
[apps/web/src/server.node.ts](../apps/web/src/server.node.ts) instead of
`src/server.ts`, with everything inlined: the image ships no `node_modules`.

| Cloudflare                   | Self-hosted                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------ |
| Hyperdrive                   | `DATABASE_URL`                                                                       |
| R2 bucket `CARD_IMAGES`      | `CARD_IMAGES_DIR` (a volume): an image is copied from the official site on first use |
| Cron Trigger (prices only)   | in-process timer at `CRON_TIME` UTC: card import **and** prices                      |
| `wrangler secret` / bindings | environment variables                                                                |
| migrations in GitHub Actions | on start (`MIGRATE_ON_START`), behind a Postgres advisory lock                       |

On a fresh database the server imports the card catalog and today's prices
in the background right after starting (a few minutes): no `cards:import`,
`prices:sync` or `images:mirror` to run by hand.

## Configuration

The API's variables are the same as in [.env.example](../.env.example):
`DATABASE_URL`, `BETTER_AUTH_SECRET` (32+ characters), `BETTER_AUTH_URL` (the
public URL), `TRUSTED_ORIGINS`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`.
Add the redirect `<BETTER_AUTH_URL>/api/auth/callback/discord` to the
Discord application.

The Node server also reads:

| Variable           | Default        | Meaning                                                  |
| ------------------ | -------------- | -------------------------------------------------------- |
| `PORT`             | `3000`         | HTTP port                                                |
| `HOST`             | `0.0.0.0`      | listen address                                           |
| `CARD_IMAGES_DIR`  | `/data/images` | card image cache, keep it on a volume                    |
| `MIGRATE_ON_START` | `true`         | apply `packages/api/drizzle` migrations before listening |
| `MIGRATIONS_DIR`   | `dist/drizzle` | where the migrations are (set by the image)              |
| `CRON_ENABLED`     | `true`         | daily refresh, and the first import of an empty catalog  |
| `CRON_TIME`        | `04:00`        | daily refresh time, `HH:MM` UTC                          |

Serve it over HTTPS in production: Better Auth's session cookies are secure
when `BETTER_AUTH_URL` is `https://…`.

## VPS with Docker Compose

[deploy/compose](../deploy/compose) runs OPdex, PostgreSQL and, optionally,
Caddy for an automatic Let's Encrypt certificate.

```bash
git clone https://github.com/julien-hml/opdex && cd opdex/deploy/compose
cp .env.example .env   # POSTGRES_PASSWORD, BETTER_AUTH_SECRET, DOMAIN, Discord…
docker compose --profile https up -d   # https://$DOMAIN (ports 80/443 open)
# or: docker compose up -d             # http://<host>:3000, behind your own proxy
docker compose logs -f opdex
```

Update with `docker compose pull && docker compose up -d`. Use
`docker compose build` instead of `pull` to run your own checkout
(`OPDEX_IMAGE=opdex:local` to keep it apart from the published image).
Back up the `postgres` volume (`docker compose exec postgres pg_dump -U opdex
opdex > opdex.sql`); the `images` volume is only a cache.

## Kubernetes

[deploy/kubernetes](../deploy/kubernetes) is a Kustomize base: namespace
`opdex`, a PostgreSQL StatefulSet, the OPdex Deployment with a volume for
images, and an Ingress (cert-manager annotation).

```bash
cd deploy/kubernetes
cp secrets.env.example secrets.env   # passwords, auth secret, Discord
# Set your domain in ingress.yaml and BETTER_AUTH_URL in kustomization.yaml.
kubectl apply -k .
kubectl -n opdex logs -f deploy/opdex
```

- Pin a version with `images[0].newTag` in
  [kustomization.yaml](../deploy/kubernetes/kustomization.yaml) (`sha-…` or
  `x.y.z`) rather than `latest`.
- With a managed PostgreSQL, remove `postgres.yaml` from the resources and set
  `DATABASE_URL` in `secrets.env`.
- The images volume is `ReadWriteOnce`, so the Deployment runs one replica
  with the `Recreate` strategy. With a `ReadWriteMany` storage class it can
  scale out: migrations are serialized by an advisory lock, and only one
  catalog refresh runs at a time (the `catalog_refreshes` table).

## Admins

As on Cloudflare (see [deploy.md](deploy.md#admins)), once you have signed in:

```bash
docker compose exec postgres psql -U opdex -c \
  "UPDATE users SET role = 'admin' WHERE email = 'you@example.com';"
```

Admins can refresh cards and prices from the user menu at any time.
