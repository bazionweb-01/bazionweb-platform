# Bazion Web — Universal Multi-Tenant Platform Master Blueprint

**Version:** 1.1 | **Baseline date:** 9 December 2026 | **Status:** revised implementation baseline; repository audit still required  
**Production target:** rented Ubuntu 24.04 LTS VPS, 3 vCPU / 6 GB RAM / 50 GB disk  
**Development control plane:** GitHub repository and GitHub Actions  
**Build machine:** Windows workstation running Ubuntu 24.04 under WSL2, with a repository-scoped self-hosted runner  
**Deployment control plane:** Dokploy Self-Hosted OSS  
**Container runtime:** Docker Engine + Docker Compose  

## 1. Executive direction

Bazion Web is a reusable multi-tenant platform foundation for multiple independent applications: Commerce first, then Church Management, School Management, CRM, bookings and future products. The platform shares centrally maintained application code while each customer organization receives logically isolated data, settings, users/memberships, permissions, domains, quotas and application activation.

A person has one global identity and may belong to several organizations. A customer does not receive a new repository, code workspace or application deployment by default. The tenant boundary is an organization and its data, not a fork of the codebase.

### 1.1 Current non-negotiable principles
1. **Open-source application core:** frameworks, runtime libraries, database, container engine, deployment software and security tools must be genuine open-source software with verified licenses. No source-available, non-commercial or field-of-use restricted component may become a required part of the Bazion product core.
2. **Explicit hosted-service exception:** the user has selected GitHub as the primary source-control host and GitHub Actions as workflow orchestrator. GitHub.com and its hosted control plane are proprietary hosted services, not open-source software. This is an explicit convenience exception; keep workflows portable and source recoverable. A strict no-proprietary-hosted-services variant would require moving to Forgejo + Woodpecker.
3. **No AWS dependency:** deploy to the existing rented Ubuntu VPS and preserve portability to another Linux host.
4. **Tenant isolation by design:** enforce tenant ownership across API, database, cache, files, search, queues, webhooks, reports and audit.
5. **Global identity, organization membership:** one person can belong to multiple tenants without duplicate accounts.
6. **Reusable applications:** centrally versioned products/modules, not customer-specific forks.
7. **Modular monolith first:** explicit bounded contexts and contracts; defer microservices until evidence justifies them.
8. **Security before feature breadth:** RLS and cross-tenant regression tests are release gates.
9. **Small-server discipline:** production VPS runs customer workloads and deployment services; compilation and full CI builds run on the local workstation when it is online.
10. **Build once, deploy immutable artifacts:** CI builds and tests a release image off-server; Dokploy deploys prebuilt image tags/digests and must not compile application source on the production VPS.

## 2. Product and tenancy model

| Term | Meaning |
|---|---|
| Platform | Bazion's centrally operated software and operator control plane |
| Application/product | Reusable business application such as Commerce |
| Module | Cohesive capability with an explicit contract |
| Tenant/organization | Customer boundary that owns business data/configuration |
| User | Global human identity |
| Membership | Relationship allowing a user to act within a tenant |
| Workspace | Product-specific work area; not automatically a security tenant |
| Entitlement | Right for a tenant to activate an app, plan or feature |

Better Auth Organization is the proposed canonical organization/membership lifecycle unless repository discovery shows an existing approved implementation that should be preserved. Do not create a second competing membership directory. Product-specific permissions and entitlements remain Bazion-owned.

### 2.1 Default isolation model

Use a pooled model initially: one PostgreSQL cluster, shared schema and shared application runtime. Every tenant-owned row has a non-null `tenant_id` referencing the verified organization identity. PostgreSQL RLS enforces row access. Composite keys/foreign keys prevent cross-tenant relationships. Dedicated schemas/databases/deployments are future options for tenants with concrete compliance, isolation or performance requirements.

## 3. Target architecture

### 3.1 Logical application layers
1. **Experience:** platform operator console, tenant admin, staff workspaces and public storefronts.
2. **API:** Fastify, authenticated request context, tenant resolver, authorization, validation, serialization and rate limiting.
3. **Platform kernel:** identity integration, tenancy, RBAC, application registry, entitlements, billing abstractions, audit, files, notifications, payments and events.
4. **Products:** Commerce, Church Management, School Management, CRM and future applications.
5. **Data/execution:** PostgreSQL + RLS, Graphile Worker, optional Valkey, tenant-aware object storage and outbox events.
6. **Delivery/operations:** GitHub Actions, local WSL2 runner, Docker Engine/Compose, Dokploy Self-Hosted OSS, Dokploy-managed Traefik, backups and observability.

### 3.2 Target monorepo shape
```text
apps/web/                     # shared tenant-aware web shell
apps/api/                     # Fastify entrypoint
apps/worker/                  # asynchronous job process
packages/contracts/           # shared API/event contracts
packages/database/            # Drizzle schema + reviewed SQL migrations
packages/auth/                # Better Auth configuration/adapters
packages/tenancy/              # tenant resolution and context propagation
packages/authorization/        # platform and tenant/app RBAC
packages/module-runtime/       # registry, manifests and activation
packages/audit/ files/ payments/ notifications/ events/ ui/
products/commerce/
products/church-management/
products/school-management/
products/crm/
infra/docker/                  # Dockerfiles and Compose definitions
.github/workflows/             # GitHub Actions CI/release workflows
ci/                            # helper scripts and CI policy
backup/ observability/ scripts/ docs/
```
This is a logical target, not an instruction to create empty packages. Audit the current monorepo first. Add a package only when it has an owner, API and tests.

### 3.3 Application execution model

Application code is shipped centrally. A tenant activates a product through a `tenant_applications` record and configures it through validated settings. Do not execute arbitrary tenant-uploaded code in the first release. Extensibility is declarative: manifests, settings, permissions, features, routes and registered handlers compiled into reviewed releases. Activation is checked on every protected route and job. Public storefront caches include tenant/domain identity; private responses must not leak through shared caches.

## 4. Approved technology and delivery baseline

| Capability | Baseline | Decision / license posture |
|---|---|---|
| Web | Next.js + React + TypeScript | MIT projects; self-hosted |
| API | Fastify + TypeScript | MIT; JSON Schema |
| Authentication | Better Auth | MIT; Organization plugin proposed |
| Database | PostgreSQL | PostgreSQL License; RLS |
| ORM/migrations | Drizzle + reviewed SQL | Apache-2.0; SQL for RLS and constraints |
| Jobs | Graphile Worker OSS | MIT; exclude Worker Pro |
| Cache | Valkey | BSD-3-Clause; optional after measurement |
| Container runtime | Docker Engine (Moby) | Apache-2.0; required by Dokploy |
| Container packaging | Docker Compose plugin | Apache-2.0; Compose v2 |
| Deployment manager | Dokploy Self-Hosted OSS | Core outside `/proprietary` is Apache-2.0 in current license file; exclude DSAL/proprietary parts and recheck selected tag |
| Public ingress | Dokploy-managed Traefik | Use one ingress owner; do not also bind Caddy to ports 80/443 |
| Object storage | Local persistent volume first; evaluate SeaweedFS later | SeaweedFS Apache-2.0 |
| Metrics/tracing | Prometheus + OpenTelemetry; Grafana OSS if justified | Verify exact distributions/licenses; AGPL obligations for Grafana |
| Secrets | SOPS + age initially; OpenBao later | MPL/BSD components; keep secrets off Git |
| Source control | GitHub.com | Accepted hosted-service exception; source remains portable Git |
| CI orchestration | GitHub Actions | Accepted hosted-service exception; use hosted runners for untrusted PRs and local runner for trusted builds |
| Local CI runner | GitHub Actions runner in Ubuntu 24.04 WSL2 | Dedicated workstation build capacity; GitHub runner software is open source, hosted orchestration is not |
| Image registry | Registry adapter; GHCR is a provisional convenience candidate | Verify current costs/limits; keep replaceable with Distribution/Zot or another OCI registry |
| Security tooling | Syft, Trivy, OSV-Scanner, Gitleaks | Open-source projects; pin versions and review database/source provenance |
| Tests | Vitest + Playwright | MIT / Apache-2.0 projects; verify exact packages |
| Coding agent (optional) | OpenCode; local model runtime may be Ollama | Optional; model's license is reviewed separately against OSI Open Source AI Definition |

Docker Engine and Docker Compose are the chosen container foundation because Dokploy depends on Docker. **Do not substitute Podman in the production deployment host while Dokploy is managing it.** Podman remains a possible future alternative only if Bazion deliberately replaces Dokploy and revalidates the deployment design.

Docker Desktop is not required. For the strict open-source local setup, install Docker Engine directly inside Ubuntu 24.04 on WSL2. Docker Desktop is a separately licensed convenience product; it is not the Docker Engine license and must not be represented as open-source software. If Docker Desktop already exists, retain it only as an optional local convenience subject to its current commercial terms.

Dokploy must be the self-hosted OSS edition. Current documentation identifies missing enterprise features such as custom roles, SSO/SCIM, audit logs and whitelabeling in the OSS edition. Dokploy is an operator deployment console, not Bazion's customer tenant-management or authorization system.

## 5. Identity and authorization

Better Auth manages global identity, sessions, verification and organization membership. Better Auth owns its generated authentication tables; Bazion must not duplicate `user`, `organization` or `member` into a competing directory. Separate authorization into platform, tenant administration and application permissions. Verify membership and authorization server-side on every protected operation. Dokploy users/roles must never be used as Bazion application roles.

## 6. Tenant context and database access

### 6.1 Request sequence
1. Authenticate caller.
2. Resolve tenant from selected organization, verified custom domain or trusted server context.
3. Treat request-supplied tenant IDs/headers as selectors only.
4. Verify current membership/service authorization.
5. Check app activation, entitlement and resource permission.
6. Build immutable request context (actor, tenant, app, permissions, request/trace IDs).
7. Begin database transaction.
8. Set tenant context transaction-locally with `set_config('app.tenant_id', tenant_id, true)`.
9. Execute tenant SQL inside that transaction; commit/rollback.

Never use session-level tenant `SET` with pooled connections. Missing context fails closed. Use separate migration and runtime roles; runtime role is not superuser, table owner or BYPASSRLS. See `docs/DB_ACCESS_AND_ROLE_MODEL.md` and `docs/SECURITY_TENANT_ISOLATION.md`.

## 7. Data ownership and module contracts

Better Auth owns generated identity/authentication tables. Bazion owns tenant profile, app registry, tenant app activation, verified domains, product permissions, subscriptions, hashed API keys, storage metadata, audit events and outbox events. Product modules own their business schemas. Each module documents tables, RLS, routes, permissions, events, settings schema, migrations and tests. No module may silently modify another module's tables.

## 8. CI/CD, containers and deployment

### 8.1 Workload placement
- **GitHub-hosted Ubuntu runners:** pull-request validation and untrusted code. No self-hosted secrets or access to local Docker credentials.
- **Local workstation runner:** trusted `main` branch builds, heavier test suites, image packaging and release checks. Runs in Ubuntu 24.04 WSL2 on a dedicated account. The workstation must be awake, online and the WSL distribution running.
- **Production VPS:** runs Dokploy OSS, Docker Engine, Dokploy-managed Traefik and production application/database containers. It does not run full source builds in normal release flow.

A self-hosted runner is free as a GitHub Actions runner feature but hardware, power, internet and maintenance are the user's responsibility. A persistent self-hosted runner is a trust boundary: never run fork/unreviewed pull-request code on it. Docker socket access can be equivalent to host-root access; prefer rootless Docker for the build account where compatible, otherwise document and accept the privilege boundary or use an isolated build VM.

### 8.2 Release flow
1. Developer opens a pull request. GitHub-hosted runner runs clean PR validation.
2. Reviewers approve and merge to protected `main`.
3. GitHub Actions dispatches trusted full CI to the local WSL2 runner.
4. Local runner performs frozen dependency install, lint/type checks, unit/integration tests, PostgreSQL/RLS tests, E2E as appropriate, license/security scans, SBOM and Docker Buildx builds.
5. Images are tagged immutably with commit SHA and release version, then published to the chosen OCI registry. Registry choice/cost is a Phase 0 implementation ADR; GHCR is the provisional convenience candidate, not a hard-coded architectural dependency.
6. Release metadata records commit SHA, image digests, SBOMs, checksums and migration version.
7. A protected production environment approval allows the workflow to trigger Dokploy through a scoped API token/webhook, or a constrained deployment script if the Dokploy API permissions require it.
8. Dokploy pulls prebuilt images and applies the production Compose/application deployment. Production Compose uses `image:` references and must not contain `build:` for normal releases.
9. Health checks and smoke tests run. Keep previous image digests and a tested rollback procedure.

The VPS may pull images and start containers, but it should not compile the application. Avoid making Dokploy run repository builds on the VPS in the normal production path. Dokploy's custom remote build server is not selected for the initial flow; current docs state it needs a registry and is not supported for Compose deployments.

### 8.3 Docker/Dokploy boundaries
- Docker Engine is the container runtime; Docker Compose describes app stacks.
- Dokploy manages deployments, domains, TLS, environment configuration, logs and application/database containers.
- Dokploy's integrated Traefik is the public ingress. Do not install Caddy as a second listener on the same public ports.
- Dokploy is available only to authorized platform operators. Do not expose it as a customer-facing admin portal and do not use its basic role model for tenant authorization.
- Back up Dokploy configuration/database and persistent volumes, plus application databases/files independently. Test restore.

## 9. API and event standards

API prefix `/v1`; generate OpenAPI from server-owned schemas. Validate inputs and serialize outputs; never return ORM rows blindly. Use stable error codes, request IDs, integer minor units plus ISO currency, idempotency for checkout/payments/refunds, signed webhook verification/replay controls, transactional outbox and idempotent consumers. Workers re-establish tenant context and re-check permissions. Exclude secrets and unnecessary personal data from events/logs.

## 10. Security, privacy and compliance

Use OWASP ASVS 5.0 as a risk-appropriate verification baseline, initially Level 2 controls, and review OWASP API Security Top 10. Implement secure sessions, server-side object/function authorization, tenant isolation on every data path, input validation, rate limits/quotas, CSRF/CORS, secure webhooks, secret rotation, audit, backups, restore tests, SBOM and vulnerability scans. Obtain separate Kenya/East Africa legal review for privacy, payments, tax and consumer requirements; engineering controls do not prove legal compliance.

Protect CI secrets. PR jobs must not have production credentials. Keep Dokploy credentials in a protected production environment, least privilege and rotation schedule. Never put long-lived deployment credentials in repository files or expose them to untrusted workflows.

## 11. Open-source and provider policy

The Bazion product/runtime core and self-hosted components remain open source. Explicit hosted exceptions approved by the owner are GitHub.com and GitHub Actions. These are not open-source software; they are accepted for workflow convenience and must be replaceable. Do not claim the entire engineering service chain is 100% open source while these services are used. If the owner later requires zero proprietary hosted services, migrate to Forgejo + Woodpecker.

Docker Engine and Compose are open-source projects; Docker Desktop is separately licensed. Dokploy's current repository license file states code outside `/proprietary` is Apache-2.0 and code under `/proprietary` is governed by its source-available license. Use only the OSS self-hosted edition and verify the exact tagged release. M-Pesa Daraja, Paystack, banks, SMS carriers, domain registrars/DNS and some email relays are external provider services allowed only behind Bazion-owned adapters. No AWS dependency is permitted.

## 12. Deployment on the initial VPS

The intended host stack is Ubuntu 24.04, Docker Engine, Docker Compose, Dokploy Self-Hosted OSS and its managed Traefik ingress, plus Next.js, Fastify, PostgreSQL, Graphile Worker and persistent application files. Dokploy's own deployment/control-plane overhead and all container resource use must be measured. The VPS is constrained and is not a build server. Do not install a second reverse proxy on ports 80/443. Keep PostgreSQL and internal APIs off public ingress; use private container networks. Pin base images, set health checks, run app containers as non-root where feasible, rotate logs and alert on disk/RAM/CPU. Add Valkey, SeaweedFS, Prometheus/Grafana/OpenTelemetry and OpenBao only when measured need justifies them. No Kubernetes on this VPS initially.

A single VPS is a single point of failure. No paid production launch until encrypted off-site backups and a successful restore drill exist. Keep application/database backups independent of the same server.

## 13. Delivery phases
- **Phase 0 — Discovery:** inspect repo, branches/PRs, packages, auth, migrations, payments, tests, existing Docker/Dokploy files, VPS state, GitHub Actions, runner readiness and license graph. No broad refactor or reinstall.
- **Phase 1 — Security proof:** lock Better Auth schema, tenant middleware, RLS, restricted DB roles and two-tenant/pooling tests.
- **Phase 2 — Kernel MVP:** tenant lifecycle, membership, RBAC, app registry/activation, audit, config, contracts and shared UI shell.
- **Phase 3 — Commerce pilot:** storefront, catalog, inventory, orders, idempotent checkout, payment adapters and sandbox tests.
- **Phase 4 — Hardening:** subscriptions/entitlements, live payment adapters, notifications, off-site backups, restore drills, monitoring and load tests.
- **Phase 5 — Portfolio:** Church Management, School Management, CRM and other products under the module contract.
- **Phase 6 — Scale:** additional runners/build machines, dedicated workers/databases, read replicas, distributed storage or service extraction only when evidence requires them.

## 14. Production readiness gates

A release includes approved requirements/ADR, migration and recovery plan, passing unit/integration/E2E/isolation tests, SBOM/license and vulnerability scans, API/module docs, health checks, alerts, backup/restore proof and resource evidence. Hard gates: zero failing tenant-isolation tests; no committed secret; no unknown/prohibited license; no unreviewed breaking schema/API/event changes; no production credentials in PR jobs; no VPS source builds in standard release path; successful restore test before paid production.

## 15. Phase 0 questions
- What is the actual current repository/package/auth/migration state and branch/PR status?
- What Dockerfiles and Compose files already exist, and is Docker Engine/Dokploy already installed on the VPS?
- What is the exact Dokploy version/edition/license and its current resource footprint?
- What local Windows/WSL2 CPU/RAM/storage and Docker Engine setup is available?
- Which OCI image registry is economical and acceptable after checking GHCR limits/cost versus self-hosting?
- What GitHub Actions workflows/permissions/protected environments already exist?
- What off-site backup target and RPO/RTO are affordable?
- What local privacy/payment/tax requirements apply before launch?

**Architecture rule:** One platform foundation, one maintained application codebase, many tenants, many users and multiple reusable applications. Tenant separation is enforced throughout the product. GitHub coordinates source and workflows; the local WSL2 machine builds; Dokploy deploys; the production VPS serves customers.
