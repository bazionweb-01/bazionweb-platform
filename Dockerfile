# syntax=docker/dockerfile:1
# ═════════════════════════════════════════════════════════════════════════════
# Bazion Platform — production container image
#
# Strategy: "Build once, deploy immutable artifacts."
#   • This image is built ONLY on the trusted local GitHub Actions runner
#     (see .github/workflows/release.yml). The production VPS never compiles
#     source; it only pulls and runs this prebuilt image.
#   • Two stages keep the runtime small and free of build tooling:
#       stage 1 — bun + Next.js standalone build (builder)
#       stage 2 — plain Node running the standalone server (runtime)
#   • The final container runs as the non-root user `next` (uid 101) and
#     ships a HEALTHCHECK against GET /api/health.
#
# Base image pinning policy:
#   Both base images below are version-pinned by tag today. BEFORE PRODUCTION
#   each must be pinned by immutable digest as well, e.g.
#       FROM oven/bun:1.3.14-alpine@sha256:<digest>
#       FROM node:22-alpine@sha256:<digest>
#   Record the digests you pinned in docs/deployment.md so they are auditable.
# ═════════════════════════════════════════════════════════════════════════════

# ─────────────────────────────────────────────────────────────────────────────
# Stage 1 — builder (bun: install deps, generate Prisma client, next build)
# ─────────────────────────────────────────────────────────────────────────────
# NOTE: pin by @sha256 digest before production (see header).
FROM oven/bun:1.3.14-alpine AS builder

WORKDIR /app

# Build-time placeholder DATABASE_URL.
# `prisma generate` itself only reads the schema, but `next build` may
# prerender routes that instantiate PrismaClient, which resolves the
# datasource URL at module load. A throwaway path keeps the build hermetic;
# the real production value is set in the runtime stage (file:/app/db/custom.db).
ENV DATABASE_URL="file:/tmp/build-time.db"

# Copy only the dependency manifest + prisma schema first so that the
# expensive `bun install` layer is cached unless deps actually change.
COPY package.json bun.lock ./
COPY prisma ./prisma

# --frozen-lockfile: the lockfile is authoritative; never resolve on the fly.
RUN bun install --frozen-lockfile

# Copy the application source (what .dockerignore hasn't already filtered).
COPY . .

# Generate the Prisma client (prisma/client-js) into node_modules BEFORE
# `next build` so the standalone output traces it into the server bundle.
RUN bunx prisma generate

# `bun run build` = `next build && cp -r .next/static .next/standalone/.next/ &&
# cp -r public .next/standalone/` (see package.json), i.e. it produces a
# self-contained .next/standalone directory.
RUN bun run build

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2 — runtime (node:22-alpine runs the standalone server)
# ─────────────────────────────────────────────────────────────────────────────
# Alpine's busybox `wget` is used by the HEALTHCHECK below, which keeps the
# runtime free of curl.
# NOTE: pin by @sha256 digest before production (see header).
FROM node:22-alpine AS runtime

# OCI image labels — `version` can be overridden at build time with
# --build-arg APP_VERSION=<release tag> if CI chooses to set it.
ARG APP_VERSION=unified-1.0.0
ARG APP_SOURCE=https://github.com/bazionweb/platform
LABEL org.opencontainers.image.title="Bazion Platform" \
      org.opencontainers.image.source="${APP_SOURCE}" \
      org.opencontainers.image.version="${APP_VERSION}"

WORKDIR /app

# Non-root runtime user. uid 101 is chosen to match the conventional
# next-alpine convention and to leave 1000 (node) untouched.
RUN addgroup -g 101 -S next \
 && adduser -u 101 -S -G next -h /app -s /sbin/nologin next \
 && mkdir -p /app/db \
 && chown -R next:next /app/db
# /app/db is the SQLite data directory: it must exist, be owned by `next`, and
# be empty in the image — the production volume (bazion-data:/app/db) mounts
# over it and carries the real database between releases.

# Strip the bundled npm toolchain from the runtime image. The standalone
# server runs `node server.js` directly — nothing invokes npm/npx at
# runtime — while npm's own bundled dependency tree
# (/usr/local/lib/node_modules/npm) carries dozens of DoS-class CVEs that
# would otherwise trip the release Trivy gate despite being unreachable.
RUN rm -rf /usr/local/lib/node_modules/npm \
 && rm -f /usr/local/bin/npm /usr/local/bin/npx \
          /usr/local/bin/npm-cli.js /usr/local/bin/npx-cli.js

# Copy the standalone server tree. package.json's build script already copies
# .next/static and public INTO .next/standalone; the two extra COPYs below are
# belt-and-braces so the runtime layout is correct even if that script changes.
COPY --from=builder --chown=next:next /app/.next/standalone ./
COPY --from=builder --chown=next:next /app/.next/static ./.next/static
COPY --from=builder --chown=next:next /app/public ./public

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    DATABASE_URL=file:/app/db/custom.db
# PORT/HOSTNAME are consumed by the standalone server.js (Next.js standalone
# convention). DATABASE_URL points Prisma at the volume-mounted SQLite file.

USER next

EXPOSE 3000

# Liveness gate against the app's own health route: GET /api/health →
# {"ok":true,...}. Compose/Dokploy see the same check (docker-compose.yml).
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
