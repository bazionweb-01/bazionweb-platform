// ─── GET /api/v1/openapi — server-owned API document (Blueprint §9) ────────
// "Generate OpenAPI from server-owned schemas": the public/auth request
// bodies below are derived from the SAME zod schemas the routes validate with
// (src/server/schemas.ts), so documentation and validation cannot drift.
// Authenticated client/admin surfaces are documented with their envelopes and
// semantics; full response-model contracts are a tracked roadmap item (see
// docs/gap-analysis-v1.1.md).

import { NextResponse } from "next/server";
import { z } from "zod";
import { ok } from "@/server/http";
import { loginSchema, registerSchema, leadSchema, newsletterSchema, paySchema } from "@/server/schemas";

export const dynamic = "force-dynamic";

const envelope = (props: Record<string, unknown>) => ({
  type: "object",
  properties: { ok: { type: "boolean" }, ...props },
});

const errorEnvelope = envelope({
  error: { type: "string", description: "Stable machine-readable code (e.g. VALIDATION, RATE_LIMITED)." },
  message: { type: "string" },
  requestId: { type: "string", format: "uuid", description: "Correlation id; also echoed as the x-request-id response header." },
});

function body(schema: z.ZodType) {
  return {
    required: true,
    content: { "application/json": { schema: z.toJSONSchema(schema) } },
  };
}

function json(schema: Record<string, unknown>) {
  return { content: { "application/json": { schema } } };
}

function op(summary: string, opts: { body?: z.ZodType; auth?: boolean; extra?: Record<string, unknown> }) {
  return {
    summary,
    ...(opts.auth ? { security: [{ sessionCookie: [] }] } : {}),
    ...opts.extra,
  };
}

const doc = {
  openapi: "3.1.0",
  info: {
    title: "Bazion Unified Platform API",
    version: "1.1.0",
    description:
      "Multi-tenant platform API. All responses share the { ok, error?, message?, requestId? } envelope. " +
      "State-changing requests are origin-checked; sensitive endpoints are rate-limited (429 + Retry-After). " +
      "Tenant-scoped endpoints accept the x-tenant-id selector header, verified against the caller's memberships server-side.",
  },
  servers: [{ url: "/", description: "same-origin" }],
  security: [{ sessionCookie: [] }],
  components: {
    securitySchemes: {
      sessionCookie: {
        type: "apiKey",
        in: "cookie",
        name: "bz_session",
        description: "HttpOnly session cookie issued by POST /api/v1/auth/login.",
      },
    },
  },
  tags: [
    { name: "Auth", description: "Global identity + sessions" },
    { name: "Public", description: "Unauthenticated marketing/commerce surface" },
    { name: "Client", description: "Tenant-scoped client dashboard (requires CLIENT membership)" },
    { name: "Admin", description: "Platform staff console (PLATFORM_OWNER/ADMIN/SUPPORT)" },
    { name: "Ops", description: "Infrastructure probes" },
  ],
  paths: {
    "/api/health": {
      get: op("Liveness/readiness probe (DB check, release id)", { extra: { tags: ["Ops"], responses: { 200: { description: "healthy", ...json(envelope({ status: { type: "string" }, release: { type: "string" } })) } } } }),
    },
    "/api/v1/auth/me": {
      get: op("Current session user, workspace memberships and notifications", { auth: false, extra: { tags: ["Auth"], responses: { 200: { description: "session state (user is null when signed out)", ...json(envelope({ user: {}, memberships: {}, notifications: {} })) } } } }),
    },
    "/api/v1/auth/login": {
      post: op("Sign in with email + password; sets the bz_session cookie", {
        auth: false,
        extra: {
          tags: ["Auth"],
          requestBody: body(loginSchema),
          responses: {
            200: { description: "signed in", ...json(envelope({})) },
            401: { description: "invalid credentials", ...json(errorEnvelope) },
            429: { description: "rate limited (10/min per IP)", ...json(errorEnvelope) },
          },
        },
      }),
    },
    "/api/v1/auth/register": {
      post: op("Register a global user and provision their first workspace (tenant)", {
        auth: false,
        extra: {
          tags: ["Auth"],
          requestBody: body(registerSchema),
          responses: {
            200: { description: "registered; first workspace provisioned", ...json(envelope({ tenant: { type: "object" } })) },
            409: { description: "email already registered", ...json(errorEnvelope) },
          },
        },
      }),
    },
    "/api/v1/auth/logout": { post: op("Revoke the current session", { extra: { tags: ["Auth"], responses: { 200: { description: "signed out", ...json(envelope({})) } } } }) },
    "/api/v1/auth/exit-sandbox": { post: op("Exit the read-only impersonation sandbox", { extra: { tags: ["Auth"], responses: { 200: { description: "sandbox session destroyed", ...json(envelope({})) } } } }) },
    "/api/v1/public/catalog": {
      get: op("Commercial catalog: offerings, hosting/care plans, solution bundles", {
        auth: false,
        extra: { tags: ["Public"], responses: { 200: { description: "catalog", ...json(envelope({ offerings: { type: "array", items: {} }, plans: { type: "array", items: {} }, solutions: { type: "array", items: {} } })) } } },
      }),
    },
    "/api/v1/public/leads": {
      post: op("Submit a lead (Project Builder wizard, contact forms)", {
        auth: false,
        extra: {
          tags: ["Public"],
          requestBody: body(leadSchema),
          responses: {
            200: { description: "lead stored; reference returned", ...json(envelope({ reference: { type: "string", example: "LEAD-8F3K2A1B" } })) },
            429: { description: "rate limited (5/min per IP)", ...json(errorEnvelope) },
          },
        },
      }),
    },
    "/api/v1/public/newsletter": {
      post: op("Subscribe to The Build newsletter (stored as a lead, source=newsletter)", {
        auth: false,
        extra: {
          tags: ["Public"],
          requestBody: body(newsletterSchema),
          responses: {
            200: { description: "subscribed (or already subscribed: already=true)", ...json(envelope({ already: { type: "boolean" } })) },
            429: { description: "rate limited (3/min per IP)", ...json(errorEnvelope) },
          },
        },
      }),
    },
    "/api/v1/client/overview": { get: op("Workspace KPIs, subscription, recent activity", { extra: { tags: ["Client"], responses: { 200: { description: "overview payload", ...json(envelope({})) } } } }) },
    "/api/v1/client/billing": { get: op("Subscription, invoices, payment history, available plans", { extra: { tags: ["Client"], responses: { 200: { description: "billing payload", ...json(envelope({})) } } } }) },
    "/api/v1/client/projects": { get: op("Projects with tasks", { extra: { tags: ["Client"], responses: { 200: { description: "projects", ...json(envelope({})) } } } }) },
    "/api/v1/client/hosting": { get: op("Hosting accounts, domains, backups", { extra: { tags: ["Client"], responses: { 200: { description: "hosting payload", ...json(envelope({})) } } } }) },
    "/api/v1/client/support": { get: op("Support tickets with comment threads", { extra: { tags: ["Client"], responses: { 200: { description: "tickets", ...json(envelope({})) } } } }) },
    "/api/v1/client/team": { get: op("Workspace members and your role", { extra: { tags: ["Client"], responses: { 200: { description: "members", ...json(envelope({})) } } } }) },
    "/api/v1/client/vault": { get: op("Encrypted credential vault metadata (masked)", { extra: { tags: ["Client"], responses: { 200: { description: "secrets metadata", ...json(envelope({})) } } } }) },
    "/api/v1/client/site": { get: op("CMS pages, media, 14-day analytics, enquiries inbox", { extra: { tags: ["Client"], responses: { 200: { description: "site payload", ...json(envelope({})) } } } }) },
    "/api/v1/client/account": { get: op("Profile and active sessions", { extra: { tags: ["Client"], responses: { 200: { description: "account payload", ...json(envelope({})) } } } }) },
    "/api/v1/client/billing/change-plan": {
      post: op("Switch the workspace hosting plan (OWNER/ADMIN)", {
        extra: {
          tags: ["Client"],
          requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["planId"], properties: { planId: { type: "string" } } } } } },
          responses: { 403: { description: "role forbidden", ...json(errorEnvelope) } },
        },
      }),
    },
    "/api/v1/client/invoices/pay": {
      post: op("Settle an invoice (M-Pesa STK / card / bank; idempotent per invoice+method)", {
        extra: {
          tags: ["Client"],
          requestBody: body(paySchema),
          responses: { 409: { description: "already paid", ...json(errorEnvelope) } },
        },
      }),
    },
    "/api/v1/client/projects/tasks/toggle": { post: op("Move a task status and recompute completion (EDITOR+)", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/support/tickets": { post: op("Open a support ticket", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/support/comments": { post: op("Reply on a ticket thread", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/team/invite": { post: op("Invite/add a member (OWNER/ADMIN; returns temp password for new users)", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/vault/secrets": { post: op("Store an AES-256-GCM encrypted secret (OWNER/ADMIN)", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/vault/reveal": { post: op("Reveal a secret's plaintext (OWNER/ADMIN; audited)", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/site/pages/save": { post: op("Save CMS page content (EDITOR+)", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/site/pages/publish": { post: op("Publish a CMS page (EDITOR+)", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/site/enquiries/status": { post: op("Set enquiry status (EDITOR+)", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/account/password": { post: op("Change own password (current password required)", { extra: { tags: ["Client"] } }) },
    "/api/v1/client/account/sessions/revoke": { post: op("Revoke another own session", { extra: { tags: ["Client"] } }) },
    "/api/v1/admin/overview": { get: op("Platform KPIs, revenue trends, alerts", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/tenants": { get: op("Tenant directory", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/leads": { get: op("Sales pipeline", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/billing": { get: op("Subscriptions, invoices, payments", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/users": { get: op("Users, workspaces, sessions", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/projects": { get: op("All projects", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/hosting": { get: op("Hosting fleet and backups", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/support": { get: op("All tickets, SLA breaches", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/diagnostics": { get: op("Proactive rule scan across billing/hosting/tenants", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/provisioning": { get: op("Provisioning saga operations", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/audit": { get: op("Audit trail feed (filterable)", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/settings": { get: op("Module catalog and platform settings", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/tenants/action": { post: op("Tenant lifecycle/entitlement/domain actions (OWNER/ADMIN)", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/tenants/impersonate": { post: op("Read-only 30-min impersonation sandbox (staff+)", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/leads/action": { post: op("Pipeline status changes (OWNER/ADMIN)", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/billing/action": { post: op("Mark paid / refund / run dunning (OWNER/ADMIN)", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/users/action": { post: op("Revoke sessions / toggle MFA (OWNER/ADMIN)", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/hosting/action": { post: op("Start/stop/redeploy/remove hosting workloads (OWNER/ADMIN)", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/support/action": { post: op("Assign / transition ticket status (OWNER/ADMIN)", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/diagnostics/remediate": { post: op("One-click remediation of a diagnosed issue (OWNER/ADMIN)", { extra: { tags: ["Admin"] } }) },
    "/api/v1/admin/provisioning/action": { post: op("Retry/advance/compensate a provisioning saga (OWNER/ADMIN)", { extra: { tags: ["Admin"] } }) },
  },
};

export async function GET() {
  return ok({ openapi: doc });
}
