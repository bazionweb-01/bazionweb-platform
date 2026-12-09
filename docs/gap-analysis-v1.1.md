# Bazion Web — Document-vs-Code Gap Analysis (v1.1)

**Compared against:** `Bazion_Web_Master_Blueprint_v1.1.md`, `Bazion_Web_Master_Implementation_Prompt_v1.1.md`, `Bazion_Web_Docker_Dokploy_Architecture_v1.1.md`, `Bazion_Web_CI_CD_and_Release_Reference_v1.1.md`
**Code baseline:** `bazionweb-platform` @ `f495cf6` (single Next.js 16 app, hash-routed SPA, Prisma/SQLite, 24-model schema)
**Date:** December 2026 · **Status:** best-practice gaps implemented where feasible; remainder phased per the documents' own delivery plan

---

## 1. Positives — where the current code already meets the documents

| Document requirement | Code evidence |
|---|---|
| Tenant isolation by design across API + DB (Blueprint §1.4) | Every `/api/v1/client/*` handler scopes by `tc.tenant.id`; cross-tenant object access returns 404 (`invoices/pay`, `vault/reveal`, `site/pages/*` all re-check tenant ownership) |
| Global identity, organization membership (§1.5) | `User` (global) ↔ `TenantMember` (multi-tenant roles OWNER/ADMIN/EDITOR/VIEWER) — no duplicated identity directories |
| Modular monolith first (§1.7) | One deployable Next.js app; `src/server/*` kernel (auth, provisioning, http, rate-limit, schemas) with explicit boundaries |
| One maintained codebase, many tenants (§1.6) | No customer forks; per-tenant modules via `ModuleEntitlement` |
| Server-side verification of membership on every tenant-scoped operation (Implementation Prompt) | `resolveTenantContext` verifies membership per request; invalid selectors fail closed (hardened in this pass) |
| Validate inputs; stable error codes (Blueprint §9) | Zod validation everywhere; stable codes (`VALIDATION`, `UNAUTHENTICATED`, `FORBIDDEN`, `RATE_LIMITED`, …) in uniform envelopes |
| Idempotency for payments (§9) | `PaymentLog.idempotencyKey` unique per `invoice+method`; replays return the settled payment |
| Audit trail (§3.1 kernel) | Append-only `AuditLog` on every mutation incl. vault reveals, impersonation, hosting ops |
| Secrets hygiene (§10) | Vault secrets AES-256-GCM encrypted; passwords scrypt + `timingSafeEqual`; sessions stored as SHA-256 token hashes |
| Tenant lifecycle + entitlements + provisioning saga (§3.1) | `Tenant.status` lifecycle, `ModuleEntitlement`, `ProvisioningOperation` saga, self-serve registration provisioning (owner member, preview domain, module defaults) |
| Operator console separate from customer tenancy (Docker/Dokploy §6) | Admin console is Bazion-owned RBAC (PLATFORM_OWNER/ADMIN/SUPPORT), not Dokploy |
| Build-once posture (CI/CD §4) | `output: "standalone"` Next build; Dockerfile multi-stage, runtime `image:` only in compose (added in this pass) |

## 2. Gaps identified and **implemented** in this pass

| # | Gap (docs → code) | Implementation | Doc basis |
|---|---|---|---|
| 1 | Tenant switcher was cosmetic — API never received the selected tenant; server silently picked the first ACTIVE membership | `x-tenant-id` selector header sent by `api-client` from the persisted selection; `resolveTenantContext` honors it **only after verifying membership**, else 403; views remount on switch so every resource refetches under the new tenant | Blueprint §6.1 (steps 2–4); Implementation Prompt "Identity and tenancy" |
| 2 | Tenant context could silently fall back when a selector was supplied but invalid | Fail-closed: invalid selector → `403 FORBIDDEN`; no memberships → `403 NO_TENANT` | Blueprint §6.1 "missing context fails closed" |
| 3 | RBAC only checked on `team/invite` — any member role could reveal vault secrets, change plans, publish pages | `requireTenantRole` enforced per operation: plan change/pay/vault/team-invite = OWNER+ADMIN; tasks/pages/enquiries = EDITOR+; account actions remain self-scoped | Implementation Prompt "Verify current membership and action/resource permission on every tenant-scoped operation" |
| 4 | No `/v1` API prefix | All routes moved to `/api/v1/*`; `/api` root is a discovery index; `api-client` + catalog loader + every literal fetch updated | Blueprint §9 "API prefix /v1" |
| 5 | No request IDs | `src/proxy.ts` stamps `x-request-id` on every API request/response; error envelopes include `requestId`; `ApiError` surfaces it client-side | Blueprint §9 "request IDs" |
| 6 | No OpenAPI | `GET /api/v1/openapi` — OpenAPI 3.1 doc; public/auth request bodies generated from the **same zod schemas** routes validate with (`src/server/schemas.ts` + `z.toJSONSchema`) | Blueprint §9 "generate OpenAPI from server-owned schemas" |
| 7 | No rate limiting | In-memory sliding-window limiter per IP per endpoint group (login 10/min, register 5/min, leads 5/min, newsletter 3/min, reads 120/min, writes 60/min); 429 + `Retry-After` + stable `RATE_LIMITED` code | Blueprint §10 "rate limits/quotas"; OWASP API Top 10 (API4) |
| 8 | No CSRF defense beyond SameSite cookies | `assertSameOrigin` on every state-changing endpoint — browser posts must match serving host; non-browser clients unaffected | Blueprint §10 "CSRF/CORS"; ASVS V5 |
| 9 | No security headers | CSP (strict; `unsafe-eval` dev-only), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS — applied via `next.config.ts` headers on every route | Blueprint §10; OWASP secure headers |
| 10 | No health probe | `GET /api/health` — DB check, release id, uptime; wired into Dockerfile HEALTHCHECK + compose healthcheck; unversioned by convention | CI/CD reference §7 step 9; Docker doc §4 |
| 11 | Vault key had a silent dev fallback constant | Lazy key resolution: production without `VAULT_ENCRYPTION_KEY` fails closed (`VAULT_KEY_MISSING`); dev warns loudly; `.env.example` documents generation | Blueprint §14 gate "no committed secret"; §10 secret rotation |
| 12 | Newsletter form was fake (setTimeout) | `POST /api/v1/public/newsletter` — zod-validated, rate-limited, idempotent (repeat signups return `already: true`), stored as Lead (`source: newsletter`) so subscribers surface in the sales pipeline; footer form wired for real with error/success states | Implementation Prompt honesty rule ("Never invent… results"); product gap |
| 13 | No Docker/Compose/CI artifacts at all | `Dockerfile` (multi-stage bun→node, non-root, pinned bases, HEALTHCHECK), `docker-compose.yml` (production, `image:` only — **no `build:`**, resource/log limits, SQLite volume), `.dockerignore`, `.github/workflows/ci.yml` (PR validation on hosted runners + Gitleaks), `release.yml` (trusted local-runner build, SBOM via Syft, Trivy gate, immutable SHA tags to GHCR, approval-gated Dokploy webhook deploy), `.env.example`, `docs/deployment.md` | Docker/Dokploy doc §5; CI/CD reference §§2–7 |
| 14 | No `.env.example` despite README referencing it; `.gitignore` swallowed it | Created; `!.env.example` negation added | Blueprint §14; CI/CD §5 secrets policy |
| 15 | Prisma query-logging flooded the dev log (perf noise) | `log: ["warn","error"]` | Ops hygiene |
| 16 | Multi-workspace demo data absent (switcher couldn't be exercised end-to-end) | Seed: Mark Kiptoo is EDITOR on Safari Retail **and** VIEWER on Pamoja NGO — exercises selector verification + role-limited operations | Implementation Prompt first-milestone acceptance spirit |
| 17 | Dead code (`mutation` marker, unused `INVOICE_NUMBER`), cross-route `fail()` imports | Centralized `ok()/fail()` in `src/server/http.ts`; dead markers removed | Zero-repetition architecture |
| 18 | Typecheck broken by template junk (`examples/`, `skills/`) | `tsconfig` excludes non-app dirs; `tsc --noEmit` now meaningful as a CI gate | CI/CD §1 responsibilities |

**Verification evidence (this environment):** `/api/health` 200 + all security headers + `x-request-id`; 11th rapid login → `429 RATE_LIMITED` + `Retry-After: 60` + `requestId`; foreign-origin POST → `403 ORIGIN_FORBIDDEN`; newsletter → `LEAD-…` reference then `already: true`; tenant selector switch returns per-tenant data; VIEWER role denied on vault reveal (`403 FORBIDDEN`).

## 3. Gaps intentionally **not** implemented now (with rationale + target phase)

Per the Master Implementation Prompt: *"Work one approved milestone at a time… Never invent benchmarks, test outcomes, deployment status."* These remain open, phased exactly as the documents schedule them:

| Gap | Why not now | Document phase |
|---|---|---|
| PostgreSQL + RLS, restricted runtime role, `set_config('app.tenant_id', …)` | The app-layer tenancy model (verified membership + per-query tenant scoping) is intact on SQLite; RLS requires the Postgres migration, dedicated DB roles and cross-tenant regression suites the docs gate behind Phase 1 acceptance evidence. Single-instance SQLite matches "small-server discipline" today; compose isolates the DB volume for a later swap | Phase 1 (security proof) |
| Fastify API service + monorepo (`apps/api`, `apps/worker`, packages/*) | Current modular monolith (Next.js API routes + `src/server` kernel) is the documented "modular monolith first" posture (§1.7); extraction is Phase 6 "service extraction only when evidence requires" | Phases 2/6 |
| Better Auth migration | Blueprint §2: preserve an existing approved membership implementation instead of creating a second competing directory — the platform's User/TenantMember model satisfies the identity requirements and is preserved | Phase 2 review |
| Real M-Pesa Daraja / Paystack adapters + signed webhooks + replay controls | PaymentLog/idempotency envelope is ready; the documents forbid live payment data until RLS, backup and restore gates pass (§14: "no live customer/payment data until RLS, backup and restore gates pass") | Phase 4 |
| Email/SMS notification dispatch, outbox events, Graphile Worker | Notification model + in-app delivery exist; external dispatch is Phase 4 hardening | Phase 4 |
| Vitest/Playwright suites incl. cross-tenant regression | No tests exist yet; adding a meaningful suite is a milestone of its own (and writing the cross-tenant suite is a Phase 1 acceptance gate tied to the Postgres/RLS work) | Phase 1/2 |
| Valkey, SeaweedFS, Prometheus/Grafana, OpenBao | Blueprint §12: "add only when measured need justifies them" — not yet measured | Phase 4+ |
| Response-model contracts (full serialization of every endpoint) | Envelope + request schemas documented in OpenAPI; full output DTOs are a contract-hardening pass as the API moves toward the v1 Fastify service | Phase 2 |
| Actual runner/registry/Dokploy operations (WSL2 runner install, GHCR account, VPS install) | Requires real infrastructure access; all code artifacts + ADR placeholders are in place, with the docs' own Phase 0 checklist preserved in `docs/deployment.md` | Phase 0 ops |

## 4. Doc-to-code terminology map (for future milestones)

| Document term | Current code |
|---|---|
| Tenant/organization | `Tenant` (+ slug, type, status) |
| Membership | `TenantMember` (OWNER/ADMIN/EDITOR/VIEWER) |
| Entitlement | `ModuleEntitlement` (14-module catalog) |
| Tenant activation of a product | `ModuleEntitlement.enabled` + module defaults per tenant type at provisioning |
| Runtime role (restricted, non-superuser) | Not yet applicable (SQLite); app-level guards: `requireTenantRole`, `requirePlatformRole`, `assertNotSandbox`, `assertTenantActive` |
| Transaction-local tenant context | App-layer equivalent: `resolveTenantContext` per request (never session-persisted) |
| Immutable release artifacts | Docker image SHA tags + recorded digests (release.yml) |
