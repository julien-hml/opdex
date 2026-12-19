# Self-hosted OPdex (docs/self-host.md): the web app, the /api and the daily
# catalog refresh in one Node process. The Cloudflare Worker build is not used.
#
#   docker build -t opdex .
#   docker run -p 3000:3000 --env-file .env -v opdex-images:/data/images opdex

ARG NODE_VERSION=24.18.0

# ---- build: install the web app and its workspace packages, bundle them ----
# The bundle is plain JavaScript: build it once on the builder's platform, even
# for an arm64 image.
FROM --platform=$BUILDPLATFORM node:${NODE_VERSION}-bookworm-slim AS build

ENV HUSKY=0 \
    CI=true
RUN npm install --global pnpm@12.25.1

WORKDIR /repo

# Manifests first, so dependencies stay cached until one of them changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY packages/api/package.json packages/api/
COPY tooling/eslint/package.json tooling/eslint/
COPY tooling/typescript/package.json tooling/typescript/
RUN pnpm install --frozen-lockfile --filter "@opdex/web..."

COPY tooling tooling
COPY packages/api packages/api
COPY apps/web apps/web
RUN pnpm --filter @opdex/web build:node

# ---- runtime: the bundle is self-contained, no node_modules needed ----
FROM node:${NODE_VERSION}-alpine AS runtime

ENV NODE_ENV=production \
    PORT=3000 \
    CARD_IMAGES_DIR=/data/images

WORKDIR /app

COPY --from=build /repo/apps/web/dist ./dist
COPY --from=build /repo/packages/api/drizzle ./dist/drizzle
COPY --from=build /repo/apps/web/start.mjs ./

RUN mkdir -p /data/images && chown node:node /data/images
VOLUME /data/images

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/api/health" > /dev/null || exit 1

CMD ["node", "start.mjs"]
