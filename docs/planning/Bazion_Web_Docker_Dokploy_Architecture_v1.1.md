# Docker Engine and Dokploy Deployment Architecture

## 1. Decision

Keep Docker and Dokploy in the Bazion plan. They are complementary:
- **Docker Engine** runs containers.
- **Docker Compose** declares multi-container applications.
- **Dokploy Self-Hosted OSS** provides deployment management, domains, TLS, application/database lifecycle, logs and Compose workflow.
- **Traefik**, managed through Dokploy, owns public ingress and routing.

This replaces the earlier Podman + Caddy proposal for the initial production host. Do not run competing container engines or reverse proxies on the same host without a specific migration plan.

## 2. Licensing

Docker Engine (Moby) is an open-source Apache-2.0 project. Docker Compose is Apache-2.0. Docker Desktop is a separate product under Docker's Subscription Service Agreement; it is not required for Bazion and is not to be labelled open source. Install Docker Engine directly inside WSL2 Ubuntu for the local FOSS-oriented build environment.

Dokploy's current repository `LICENSE.MD` states content outside `/proprietary` is Apache License 2.0, while `/proprietary` content is covered by Dokploy Source Available License (DSAL). Use only the Self-Hosted OSS edition and do not depend on DSAL/proprietary modules or enterprise-only features. Recheck the exact release tag before every upgrade.

## 3. Local development and build machine

Windows 11 remains the user's workstation. Ubuntu 24.04 WSL2 hosts GitHub Actions runner, Node/pnpm and Docker Engine + Compose plugin. The runner is repository-scoped and assigned labels `self-hosted`, `linux`, `x64`, `bazion-local`.

The runner is only for trusted builds after code review on protected `main` or approved manual release dispatch. PRs, including forks or external contributions, run on GitHub-hosted runners. A self-hosted runner persists between jobs; a compromised build can affect its host. Use a dedicated account, keep personal files out of its environment, prefer rootless Docker, limit permissions and do not expose production secrets during test jobs.

WSL2 is not an always-on server. The Windows device must stay powered on/awake and online, and the distribution, Docker Engine and runner must be running. Set up/verify a Windows Task Scheduler startup or logon task only after interactive validation. A sleeping/offline machine cannot accept jobs.

## 4. Production VPS

Ubuntu 24.04 LTS, 3 vCPU, 6 GB RAM and 50 GB disk. Docker Engine + Compose run the containers. Dokploy OSS manages application deployments and integrates its Traefik instance for domains/HTTPS/routing. PostgreSQL, API, web, worker and file storage run on private container networks/volumes. Only required public ports are opened; dashboard/API access is restricted to trusted operators.

Do not install Caddy as another public reverse proxy on ports 80/443 while Dokploy Traefik owns them. Caddy remains a valid alternative only if Dokploy/Traefik is deliberately removed and the architecture is re-approved.

## 5. Keep builds off the VPS

Normal release path:
1. GitHub pull request → hosted clean runner checks.
2. Merge to protected main.
3. GitHub dispatches trusted full CI to the local WSL2 runner.
4. Runner tests and builds Docker images, scans images and creates SBOMs.
5. Runner pushes immutable images to the selected OCI registry.
6. Approved workflow calls Dokploy API/webhook.
7. Dokploy pulls the prebuilt images and restarts/replaces services.

Production Compose should reference immutable `image:` values and not contain a `build:` instruction. The registry choice (GHCR vs a self-hosted OCI registry vs validated direct transfer) is a Phase 0 ADR. GHCR is a provisional convenience choice only; check current plan pricing/storage/egress. A local/self-hosted registry keeps control but consumes VPS storage and needs TLS/auth/retention/backup.

Dokploy also offers remote build servers. Current docs require a registry for that path, and say build-server support is for Applications, not Docker Compose. We are not adopting it for initial monorepo CI; GitHub Actions plus local runner builds the monorepo and Compose service images together.

## 6. Dokploy boundaries

Dokploy is not the Bazion multi-tenant kernel. Never create one Dokploy user/project per Bazion customer as a substitute for product tenancy. Tenant data, membership and RBAC belong in Bazion's app, Better Auth and PostgreSQL RLS. Dokploy is an internal operator tool.

Current Dokploy Self-Hosted OSS edition documentation shows core app/database/Compose/domain/SSL features and basic roles; advanced custom roles, SSO/SCIM, audit logs and whitelabeling are not in OSS. These limits are acceptable for a small operator-only control plane only if access is restricted and privileged operations are separately audited in Bazion/host logs.

## 7. Resource and operations rules

Dokploy itself, Traefik and application containers share a constrained VPS. Measure real memory, CPU and disk after install. Do not assume vendor estimates apply to the full stack. Set container resource/log limits deliberately; monitor image cache growth and prune only unused images after preserving rollback versions. Back up Compose config, Dokploy data/config, PostgreSQL and files off-site. Upgrade Dokploy and Docker under a maintenance window with a recovery plan.

## 8. Implementation checks

Phase 0 must determine whether Docker/Dokploy already exist. If already installed, inspect version, edition, containers, volumes, networks, ports, firewall and backups. Do not reinstall, reset Docker, prune volumes or rerun installation scripts as an audit step. Phase 1 should build a harmless test image locally and deploy a staging/test Compose app through Dokploy before production automation is enabled.
