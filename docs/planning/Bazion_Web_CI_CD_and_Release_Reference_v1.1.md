# CI/CD, Container Build and Dokploy Release Standard

## 1. Responsibilities

| Component | Responsibility | Must not do |
|---|---|---|
| GitHub | Git hosting, PRs, branch protection, workflow coordination | Store production customer data or become the app runtime |
| GitHub-hosted runner | Isolated PR validation for untrusted changes | Access local build machine or production secrets |
| Local WSL2 runner | Trusted builds, tests, image packaging, SBOM/scans | Run fork/unreviewed PR code; host customer-facing apps |
| Docker Engine/Compose | Build and run OCI containers | Define tenant authorization |
| Image registry | Store immutable image artifacts between build and deploy | Hold application data/backups as the only copy |
| Dokploy OSS | Deployment control plane, Compose/app lifecycle, domains, TLS, logs | Replace Bazion tenant/app RBAC or build normal releases on VPS |
| VPS | Run production containers and persistent data | Run normal full monorepo builds |

## 2. Local runner environment

Use Ubuntu 24.04 on WSL2. Install Git, curl, jq, certificates, build essentials, Node version selected by repository, pnpm version from `packageManager`, PostgreSQL test capability as appropriate, Docker Engine + Compose plugin, Buildx, Syft, Trivy and OSV-Scanner. Install only tools actually required by repository workflows. Pin versions.

Create a dedicated non-personal WSL user for the runner. Prefer rootless Docker for build operations. If Docker socket access is rootful, document that this grants highly privileged control over the local Linux environment; no untrusted code is permitted. WSL distro and Docker daemon must remain alive for jobs.

## 3. Runner labels and scheduling

Repository-level runner labels: `self-hosted`, `linux`, `x64`, `bazion-local`. Do not share this runner with public repositories. Use GitHub-hosted Linux runners for PR checks. Use local runner only for pushes to protected `main` after merge and approved manual release dispatch. Limit runner groups and repository access.

## 4. Build once and deploy same image

For each application process (web, API, worker, scheduled worker as applicable):
- Define reviewed Dockerfile and multi-stage build.
- Use a trusted base image pinned by digest.
- Run as non-root in final image where feasible.
- Include only production dependencies and required assets.
- Emit SBOM and image scan results.
- Tag with source commit SHA and a release version; do not deploy mutable `latest` alone.
- Publish image and record digest.
- Production Compose uses `image: registry/path/name@sha256:...` or an immutable tag backed by a recorded digest; it does not use `build:`.

## 5. Dokploy integration

Install/use Dokploy Self-Hosted OSS on the Ubuntu VPS. Dokploy currently integrates Docker Engine and Traefik and supports Applications, databases and Docker Compose. The installed version must be pinned and manually upgraded under a tested maintenance procedure. Verify the exact tagged license; do not enable `/proprietary`/DSAL features.

The pipeline triggers Dokploy through its API/webhook or a reviewed constrained deployment script. Use a scoped token if supported by the selected version; otherwise protect the API key as a high-value secret in a GitHub Environment requiring approval. Do not paste API tokens into workflow YAML. Avoid putting deployment keys in general CI job context.

Dokploy deployment configuration must pull the prebuilt image. A normal production Compose stack should contain `image:` only, no source compilation `build:` stanza. Confirm during Phase 0 how Dokploy handles prebuilt Compose images and redeploy behavior for the selected release.

## 6. Registry ADR

No registry is hard-locked by this blueprint. Provisional candidate is GHCR for the first pilot because GitHub is already an approved hosted service. Before implementation, verify current GHCR plan entitlements, private package cost, storage/egress charges, image retention and deletion behavior. If not acceptable, evaluate a self-hosted OCI registry (Distribution/Zot) with disk retention and off-site backup. Keep image naming/auth in CI and deployment configuration so registry migration does not require application code changes.

## 7. Deployment sequence

1. Verify protected main commit and CI success.
2. Build images locally and scan.
3. Push immutable images to registry.
4. Save release manifest (commit, image digests, SBOM identifiers, schema migration level, timestamp).
5. Obtain production environment approval.
6. Run backup/pre-migration checks.
7. Apply additive/compatible migrations through release image using restricted migrator credentials.
8. Ask Dokploy to deploy the Compose/application spec pinned to image digest.
9. Wait for container health and run smoke checks.
10. Mark release successful only after health and key tenant-isolation checks.
11. If failure, roll back image digest; use forward migration or tested restore if schema rollback is unsafe.

## 8. Deployment control-plane security

Dokploy is for a small number of trusted platform operators only. Its OSS edition does not provide all Enterprise governance features (e.g., custom roles, SSO/SCIM, audit logs and whitelabeling in current edition documentation). Restrict dashboard/API access by firewall/IP allowlist or private VPN/SSH tunnel; enable available strong authentication; keep it off public discovery where practical; separate Dokploy credentials from app users. Do not rely on Dokploy roles for tenant security.

## 9. Rollback and recovery

Retain prior image digests, Compose revision, release metadata and migration history. Ensure migrations follow expand/migrate/contract. Back up PostgreSQL and file volumes off-site; back up Dokploy state/configuration; verify restore to a clean environment. Do not equate a container rollback with a database rollback.
