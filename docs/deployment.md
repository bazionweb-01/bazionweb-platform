# Deployment Reference — Bazion Platform

> Condensed operational reference for the Docker + Dokploy + GitHub Actions
> deployment path. The governing docs are
> `upload/Bazion_Web_Docker_Dokploy_Architecture_v1.1.md` and
> `upload/Bazion_Web_CI_CD_and_Release_Reference_v1.1.md`; when this file
> disagrees with them, they win. Companion files: `Dockerfile`,
> `.dockerignore`, `docker-compose.yml`, `.env.example`,
> `.github/workflows/ci.yml`, `.github/workflows/release.yml`.

## 1. Responsibilities

| Component | Responsibility | Must not do |
|---|---|---|
| GitHub | Git hosting, PRs, branch protection, workflow coordination | Store production customer data or act as the app runtime |
| GitHub-hosted runner | Isolated PR validation for untrusted changes (ci.yml) | Touch the local build machine or any production secret |
| Local WSL2 runner (`self-hosted, linux, x64, bazion-local`) | Trusted builds, lint/typecheck, image packaging, SBOM + scans, push | Run fork/unreviewed PR code; host customer-facing apps |
| Docker Engine + Compose | Build (on the local runner) and run OCI containers | Define tenant authorization |
| Image registry (GHCR, provisional) | Store immutable image artifacts between build and deploy | Be the only copy of application data/backups |
| Dokploy (Self-Hosted OSS) | Deployment control plane: Compose/app lifecycle, domains, TLS, logs; pulls prebuilt images | Replace Bazion tenant/app RBAC; build normal releases on the VPS |
| VPS (Ubuntu 24.04, 3 vCPU / 6 GB) | Run production containers and persistent data | Run full monorepo builds |

## 2. Build once, deploy immutable (matches `release.yml`)

1. **PR validation (hosted).** A PR runs `ci.yml` on GitHub-hosted runners
   only: lint, `tsc --noEmit`, Gitleaks. Untrusted code never reaches the
   local runner, and PR jobs carry no production secrets.
2. **Merge to protected `main`** (or approved manual dispatch) triggers
   `release.yml` on the **local trusted runner**.
3. **Build once.** The runner installs locked deps, generates the Prisma
   client, lints/typechecks, then builds exactly **one** image with
   `docker buildx build --push`, tagged immutably:
   `sha-<full commit SHA>` (deployable), an optional release tag (`vX.Y.Z`),
   and a mutable branch alias (`main`) that is never used for pinning.
   Never deploy mutable `latest` alone.
4. **Scan + SBOM.** Syft produces `bazion-sbom.spdx.json`; Trivy scans the
   pushed image and **fails the release on CRITICAL/HIGH** findings with an
   available fix (unfixed/UNKNOWN findings are reported, not gating).
5. **Record.** The release manifest (commit SHA, image ID, registry manifest
   digest, build time) is uploaded as an artifact.
6. **Approval-gated deploy.** The `deploy` job runs in the protected
   `production` GitHub Environment (required approval). It POSTs the
   immutable tag to the Dokploy webhook (`DOKPLOY_WEBHOOK_URL` secret lives
   only in that environment — never in YAML, never in PR context).
7. **Pull, don't build.** Dokploy pulls the prebuilt image onto the VPS and
   replaces the service. The VPS never compiles source.
8. **Verify.** Container HEALTHCHECK and Docker/Dokploy health gate on
   `GET /api/health` → `{"ok":true,…}`; a smoke check curls the public origin
   after the deploy window (commented step in `release.yml`).
9. **Rollback** = redeploy the previously recorded digest from a prior
   release manifest.

## 3. Local runner setup checklist

- Ubuntu 24.04 in **WSL2** on the operator workstation; the device must stay
  powered on/awake and online — jobs queue only while the runner is alive.
- Dedicated, **non-personal** user account for the runner; keep personal
  files out of its environment; limit runner-group/repository access.
- Docker Engine + Compose plugin + Buildx installed. **Prefer rootless
  Docker** for builds. If the runner uses the rootful Docker socket, treat it
  as host-root-equivalent: a compromised build job owns the machine — hence
  the strict "trusted code only" rule.
- Install and **pin versions** of: Bun 1.3.14 (matches the Dockerfile
  builder), Syft (SBOM), Trivy (image scan). Gitleaks runs via its action on
  hosted runners.
- Runner labels exactly: `self-hosted`, `linux`, `x64`, `bazion-local`.
  Never share this runner with public repositories.
- The runner executes only trusted protected-`main` pushes and approved
  manual dispatches — PR/fork code goes to GitHub-hosted runners only.

## 4. Dockerfile and Compose rationale

- **Multi-stage, minimal runtime.** Stage 1 (`oven/bun:1.3.14-alpine`)
  installs locked deps, runs `prisma generate`, and `next build` (standalone
  output; the package.json build script also copies `.next/static` and
  `public` into the standalone tree). Stage 2 (`node:22-alpine`) copies only
  the standalone server, static assets and `public`. Both base images must
  be **pinned by digest before production**.
- **Non-root runtime.** The container runs as user `next` (uid 101);
  `/app/db` is created and chowned for SQLite.
- **Health check.** Dockerfile HEALTHCHECK and the Compose healthcheck both
  hit `http://127.0.0.1:3000/api/health` (busybox wget) with 30s interval /
  5s timeout / 3 retries / 20s start period.
- **`image:` only in production Compose.** `docker-compose.yml` references
  `ghcr.io/bazionweb/platform:${BAZION_IMAGE_TAG:?…}` and deliberately has no
  `build:` stanza — the rule the architecture doc makes explicit. Set
  `BAZION_IMAGE_TAG` to the `sha-<commit>` tag or a recorded `sha256:`
  digest; Dokploy owns the actual deploy.
- **No host ports.** The service `expose`s 3000 only; Dokploy's Traefik owns
  public ingress/TLS. Do not publish 80/443 from the app stack.
- **Resource + log limits.** 1 GB / 1 CPU deliberately leaves headroom on the
  shared 3 vCPU / 6 GB VPS (Dokploy + Traefik live there too); json-file
  logs rotate at 10m × 3.
- **SQLite persistence.** Named volume `bazion-data:/app/db`. A volume is
  **not a backup** — see §8.

## 5. Registry ADR (placeholder)

**GHCR is a provisional Phase-0 choice**, not a locked decision. Before
production, verify current plan entitlements, private-package cost,
storage/egress and retention/deletion behavior. Alternatives: self-hosted
OCI registry (Distribution or Zot) — costs VPS storage and needs TLS, auth,
retention and off-site backup. Keep image naming and registry auth confined
to CI (release.yml) and the deployment Compose so a registry swap never
touches application code. Record the final decision here when made.

## 6. Dokploy boundaries

- Use the **Self-Hosted OSS edition only**; do not depend on DSAL /
  proprietary or enterprise-only features; recheck the release tag before
  each upgrade.
- Dokploy is an **internal operator tool**, not Bazion's multi-tenant kernel:
  never one Dokploy user/project per customer as tenancy. Tenant data,
  membership and RBAC belong in the app.
- Do not run a second public reverse proxy (Caddy or otherwise) on ports
  80/443 while Dokploy's Traefik owns ingress and TLS.

## 7. Secrets policy

- `.env.docker` (modeled on `.env.example`) holds production env values on
  the VPS and is **never committed**; `.env*` is git-ignored and Gitleaks
  gates PRs that introduce secrets.
- `VAULT_ENCRYPTION_KEY` (AES-256-GCM, `openssl rand -hex 32`) is **required
  in production** — the app refuses to fall back to the dev key when
  `NODE_ENV=production`.
- The Dokploy webhook token exists only as `DOKPLOY_WEBHOOK_URL` in the
  protected `production` GitHub Environment with required approval; PR jobs
  never see any production credential.
- Before production, pin every GitHub Action `uses:` to a full commit SHA
  (workflows currently use major version tags) and pin base images by
  digest.

## 8. Rollback & recovery

- **Retention:** keep prior release manifests (digest + tag per commit) and
  do not prune those images from the registry until they are beyond any
  plausible rollback horizon.
- **Rollback:** set `BAZION_IMAGE_TAG` (or the Dokploy image field) back to
  the previously recorded digest/tag and redeploy — no rebuild involved.
- **Database:** SQLite is a single file on `bazion-data`. Back it up
  off-site on a schedule (`sqlite3 … ".backup …"` or a cold copy while the
  container is stopped, including WAL/journal files). To restore: stop the
  container, replace the file in the volume, start, verify `/api/health`.
- **Migrations:** apply additive/compatible schema changes through the
  release image under a maintenance window; contract/destructive steps only
  after the rollback path has been proven for that release.
- **Restore drills:** rehearse the backup restore and the digest rollback
  before any paid launch — an untested backup is not a backup.

## 9. Current limitations

- **SQLite** is a single-file database on one volume — fine for the pilot,
  but multi-instance/HA scaling requires migrating to PostgreSQL
  (the schema is already Prisma-driven).
- **No test suite runs in CI yet** — PR/release gates are lint + typecheck
  only (`tsc --noEmit` is currently advisory while the repo tree carries
  type errors outside `src/`). Add real tests before scaling traffic.
- **Health endpoint** is `GET /api/health`; the API surface is versioned
  under `/api/v1/*`. Smoke checks should probe both once TLS + domain are
  live.
- The local build runner depends on the operator workstation being online;
  releases stall when it is asleep.
