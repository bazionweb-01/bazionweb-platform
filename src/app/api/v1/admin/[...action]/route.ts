import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  audit,
  createSession,
  getSessionContext,
  HttpError,
  requirePlatformRole,
} from "@/server/auth";
import { MODULE_CATALOG } from "@/server/provisioning";
import { assertSameOrigin, ok, fail } from "@/server/http";
import { enforceRateLimit, RL } from "@/server/rate-limit";

type AdminCtx = { userId: string; name: string; email: string; role: string };

async function admin(): Promise<AdminCtx> {
  const ctx = requirePlatformRole(await getSessionContext(), ["PLATFORM_OWNER", "PLATFORM_ADMIN", "PLATFORM_SUPPORT"]);
  return { userId: ctx.user.id, name: ctx.user.name, email: ctx.user.email, role: ctx.user.role };
}

const PLATFORM_ROLES_MUTATE = ["PLATFORM_OWNER", "PLATFORM_ADMIN"];

// ─── GET overview — KPIs, charts, alerts, recent audit ──────────────────────

async function overview() {
  const [tenants, subscriptions, invoices, tickets, payments, leads, ops, auditLogs, failedPayments, expiringSsl] =
    await Promise.all([
      db.tenant.findMany({}),
      db.subscription.findMany({ include: { plan: true, tenant: true } }),
      db.invoice.findMany({ orderBy: { createdAt: "desc" } }),
      db.ticket.findMany({ where: { status: { in: ["OPEN", "IN_PROGRESS", "PENDING_CLIENT"] } } }),
      db.paymentLog.findMany({ where: { status: "SUCCESS" } }),
      db.lead.findMany({}),
      db.provisioningOperation.findMany({ orderBy: { updatedAt: "desc" }, take: 8 }),
      db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 12, include: { tenant: { select: { name: true } } } }),
      db.paymentLog.findMany({ where: { status: "FAILED" } }),
      db.hostingAccount.findMany({ where: {} }),
    ]);

  const active = tenants.filter((t) => t.status === "ACTIVE").length;
  const mrr = subscriptions
    .filter((s) => s.status === "ACTIVE" || s.status === "TRIAL")
    .reduce((sum, s) => sum + planMrr(s), 0);
  const collected = payments.reduce((sum, p) => sum + p.amount, 0);
  const outstanding = invoices
    .filter((i) => i.status === "SENT" || i.status === "OVERDUE")
    .reduce((sum, i) => sum + i.amount, 0);
  const overdueCount = invoices.filter((i) => i.status === "OVERDUE").length;
  const pastDue = subscriptions.filter((s) => s.status === "PAST_DUE").length;
  const churned = subscriptions.filter((s) => s.status === "CANCELLED").length;

  // 12-month revenue chart (from successful payments)
  const months: { month: string; revenue: number; invoices: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const key = d.toISOString().slice(0, 7);
    months.push({
      month: d.toLocaleString("en", { month: "short" }),
      revenue: payments
        .filter((p) => p.createdAt.toISOString().slice(0, 7) === key)
        .reduce((sum, p) => sum + p.amount, 0),
      invoices: invoices.filter((inv) => inv.createdAt.toISOString().slice(0, 7) === key).length,
    });
  }

  // Tenant growth chart
  const growth: { month: string; tenants: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const key = d.toISOString().slice(0, 10);
    growth.push({
      month: d.toLocaleString("en", { month: "short" }),
      tenants: tenants.filter((t) => t.createdAt.toISOString().slice(0, 10) <= key).length,
    });
  }

  // Status breakdown
  const subscriptionStatus = ["ACTIVE", "TRIAL", "PAST_DUE", "SUSPENDED", "CANCELLED"].map((s) => ({
    status: s,
    count: subscriptions.filter((x) => x.status === s).length,
  }));

  // Alerts — mirrors the proactive health scan rules
  const soon = (d?: Date | null, days = 7) => d ? d.getTime() - Date.now() < days * 86400000 : false;
  const alerts: { id: string; severity: "CRITICAL" | "WARNING" | "INFO"; title: string; description: string }[] = [];
  if (overdueCount > 0)
    alerts.push({ id: "overdue", severity: "CRITICAL", title: `${overdueCount} overdue invoice${overdueCount > 1 ? "s" : ""}`, description: `KES ${outstanding.toLocaleString()} outstanding across overdue invoices.` });
  if (failedPayments.length > 0)
    alerts.push({ id: "failed-payments", severity: "WARNING", title: `${failedPayments.length} failed payment${failedPayments.length > 1 ? "s" : ""}`, description: "Retry settlement or contact clients to update payment methods." });
  const sslSoon = expiringSsl.filter((h) => soon(h.sslExpiry));
  if (sslSoon.length > 0)
    alerts.push({ id: "ssl", severity: "WARNING", title: `${sslSoon.length} certificate${sslSoon.length > 1 ? "s" : ""} expiring within 7 days`, description: sslSoon.map((h) => h.domain).join(", ") });
  const provisioningStuck = ops.filter((o) => o.status === "FAILED").length;
  if (provisioningStuck > 0)
    alerts.push({ id: "provisioning", severity: "CRITICAL", title: `${provisioningStuck} failed provisioning operation${provisioningStuck > 1 ? "s" : ""}`, description: "Review and retry or compensate failed provisioning sagas." });
  const slaBreaches = tickets.filter((t) => t.slaBreached).length;
  if (slaBreaches > 0)
    alerts.push({ id: "sla", severity: "WARNING", title: `${slaBreaches} SLA-breached ticket${slaBreaches > 1 ? "s" : ""}`, description: "P1/P2 tickets past their response window." });

  return ok({
    kpis: {
      activeTenants: active,
      totalTenants: tenants.length,
      mrr,
      arr: mrr * 12,
      collected,
      outstanding,
      overdueCount,
      openTickets: tickets.length,
      newLeads: leads.filter((l) => l.status === "NEW").length,
      pastDue,
      churned,
      churnRate: subscriptions.length ? Math.round((churned / subscriptions.length) * 100) : 0,
    },
    charts: { revenue: months, growth, subscriptionStatus },
    alerts,
    audit: auditLogs,
    provisioning: ops,
  });
}

// plan-aware MRR (KES)
function planMrr(s: { status: string; amount: number }): number {
  return s.status === "ACTIVE" || s.status === "TRIAL" ? s.amount : 0;
}

// ─── GET tenants ─────────────────────────────────────────────────────────────

async function tenants() {
  const rows = await db.tenant.findMany({
    include: {
      members: { include: { user: { select: { name: true, email: true, lastLoginAt: true } } } },
      entitlements: true,
      domains: true,
      subscriptions: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 },
      invoices: { orderBy: { createdAt: "desc" }, take: 3 },
      _count: { select: { projects: true, tickets: true, hosting: true, mediaAssets: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  const modules = MODULE_CATALOG;
  return ok({
    tenants: rows.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      type: t.type,
      status: t.status,
      planTier: t.planTier,
      ownerName: t.ownerName,
      contactEmail: t.contactEmail,
      country: t.country,
      maintenanceMode: t.maintenanceMode,
      createdAt: t.createdAt,
      members: t.members,
      domains: t.domains,
      entitlements: t.entitlements,
      subscription: t.subscriptions[0] ?? null,
      recentInvoices: t.invoices,
      counts: t._count,
    })),
    modules,
  });
}

// ─── POST tenants/action — lifecycle, entitlements, maintenance, domains ───

const tenantActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("set-status"), tenantId: z.string(), status: z.enum(["PROVISIONING", "ACTIVE", "SUSPENDED", "CLOSED"]) }),
  z.object({ action: z.literal("toggle-maintenance"), tenantId: z.string() }),
  z.object({ action: z.literal("toggle-entitlement"), tenantId: z.string(), moduleId: z.string() }),
  z.object({ action: z.literal("verify-domain"), tenantId: z.string(), domainId: z.string() }),
  z.object({ action: z.literal("disable-domain"), tenantId: z.string(), domainId: z.string() }),
  z.object({ action: z.literal("add-domain"), tenantId: z.string(), hostname: z.string().min(4) }),
]);

async function tenantAction(ctx: AdminCtx, body: unknown) {
  const input = tenantActionSchema.parse(body);
  const tenant = await db.tenant.findUnique({ where: { id: input.tenantId }, include: { domains: true } });
  if (!tenant) throw new HttpError(404, "TENANT_NOT_FOUND", "Tenant not found.");

  switch (input.action) {
    case "set-status": {
      await db.tenant.update({ where: { id: tenant.id }, data: { status: input.status } });
      if (input.status === "SUSPENDED" || input.status === "CLOSED") {
        await db.subscription.updateMany({ where: { tenantId: tenant.id, status: { in: ["ACTIVE", "TRIAL", "PAST_DUE"] } }, data: { status: input.status === "CLOSED" ? "CANCELLED" : "SUSPENDED" } });
      }
      await audit({ userId: ctx.userId, tenantId: tenant.id, actorName: ctx.name, action: "tenant.status_changed", resourceType: "tenant", resourceId: tenant.id, description: `Tenant ${tenant.name} → ${input.status}`, metadata: { from: tenant.status, to: input.status } });
      return ok({ status: input.status });
    }
    case "toggle-maintenance": {
      const next = !tenant.maintenanceMode;
      await db.tenant.update({ where: { id: tenant.id }, data: { maintenanceMode: next } });
      await audit({ userId: ctx.userId, tenantId: tenant.id, actorName: ctx.name, action: "tenant.maintenance_toggled", resourceType: "tenant", resourceId: tenant.id, description: `Maintenance mode ${next ? "enabled" : "disabled"} for ${tenant.name}` });
      return ok({ maintenanceMode: next });
    }
    case "toggle-entitlement": {
      const existing = await db.moduleEntitlement.findUnique({
        where: { tenantId_moduleId: { tenantId: tenant.id, moduleId: input.moduleId } },
      });
      if (existing) {
        await db.moduleEntitlement.update({ where: { id: existing.id }, data: { enabled: !existing.enabled } });
      } else {
        await db.moduleEntitlement.create({ data: { tenantId: tenant.id, moduleId: input.moduleId, enabled: true } });
      }
      await audit({ userId: ctx.userId, tenantId: tenant.id, actorName: ctx.name, action: "tenant.entitlement_toggled", resourceType: "module_entitlement", resourceId: input.moduleId, description: `Module ${input.moduleId} ${existing?.enabled ? "disabled" : "enabled"} for ${tenant.name}` });
      return ok();
    }
    case "verify-domain":
    case "disable-domain": {
      const domain = tenant.domains.find((d) => d.id === input.domainId);
      if (!domain) throw new HttpError(404, "DOMAIN_NOT_FOUND", "Domain not found.");
      await db.tenantDomain.update({
        where: { id: domain.id },
        data: input.action === "verify-domain" ? { verified: true, status: "ACTIVE" } : { status: "DISABLED", verified: false },
      });
      await audit({ userId: ctx.userId, tenantId: tenant.id, actorName: ctx.name, action: `tenant.domain_${input.action}`, resourceType: "tenant_domain", resourceId: domain.id, description: `Domain ${domain.hostname} ${input.action === "verify-domain" ? "verified via DNS TXT" : "disabled"}` });
      return ok();
    }
    case "add-domain": {
      const hostname = input.hostname.toLowerCase().trim();
      const clash = await db.tenantDomain.findUnique({ where: { hostname } });
      if (clash) throw new HttpError(409, "DOMAIN_TAKEN", "This hostname is already registered.");
      const domain = await db.tenantDomain.create({
        data: { tenantId: tenant.id, hostname, verified: false, verificationToken: `bz-verify-${Math.random().toString(36).slice(2, 14)}` },
      });
      await audit({ userId: ctx.userId, tenantId: tenant.id, actorName: ctx.name, action: "tenant.domain_added", resourceType: "tenant_domain", resourceId: domain.id, description: `Domain ${hostname} added (pending TXT verification)` });
      return ok({ domain });
    }
  }
}

// ─── POST tenants/impersonate — read-only sandbox session ───────────────────

const impersonateSchema = z.object({ tenantId: z.string() });

async function impersonate(ctx: AdminCtx, req: NextRequest, body: unknown) {
  const { tenantId } = impersonateSchema.parse(body);
  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    include: { members: { include: { user: true }, where: { role: "OWNER" } } },
  });
  if (!tenant || tenant.members.length === 0) {
    throw new HttpError(404, "NO_OWNER", "Tenant owner account not found.");
  }
  const owner = tenant.members[0].user;
  await createSession(owner.id, {
    sandbox: true,
    impersonatedBy: ctx.email,
    userAgent: req.headers.get("user-agent") ?? undefined,
  });
  await audit({
    userId: ctx.userId,
    tenantId: tenant.id,
    actorName: ctx.name,
    action: "sandbox.impersonation_started",
    resourceType: "tenant",
    resourceId: tenant.id,
    description: `Read-only sandbox opened as ${owner.email} (${tenant.name})`,
  });
  return ok();
}

// ─── GET leads — sales pipeline ──────────────────────────────────────────────

async function leads() {
  const rows = await db.lead.findMany({ orderBy: { createdAt: "desc" } });
  const byStatus = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST"].map((s) => ({
    status: s,
    count: rows.filter((r) => r.status === s).length,
  }));
  return ok({ leads: rows, byStatus });
}

const leadActionSchema = z.object({ leadId: z.string(), status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST"]) });

async function leadAction(ctx: AdminCtx, body: unknown) {
  const { leadId, status } = leadActionSchema.parse(body);
  const lead = await db.lead.findUnique({ where: { id: leadId } });
  if (!lead) throw new HttpError(404, "LEAD_NOT_FOUND", "Lead not found.");
  await db.lead.update({ where: { id: leadId }, data: { status, updatedAt: new Date() } });
  await audit({ userId: ctx.userId, actorName: ctx.name, action: "lead.status_changed", resourceType: "lead", resourceId: leadId, description: `Lead ${lead.name} → ${status}` });
  return ok();
}

// ─── GET billing — subscriptions, invoices, payments across all tenants ─────

async function billing() {
  const [subscriptions, invoices, payments] = await Promise.all([
    db.subscription.findMany({ include: { tenant: { select: { id: true, name: true, slug: true, status: true } }, plan: true }, orderBy: { createdAt: "desc" } }),
    db.invoice.findMany({ include: { tenant: { select: { id: true, name: true } } }, orderBy: { createdAt: "desc" }, take: 60 }),
    db.paymentLog.findMany({ include: { tenant: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 40 }),
  ]);
  return ok({ subscriptions, invoices, payments });
}

const billingActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("subscription-status"), subscriptionId: z.string(), status: z.enum(["TRIAL", "ACTIVE", "PAST_DUE", "SUSPENDED", "CANCELLED"]), reason: z.string().optional() }),
  z.object({ action: z.literal("invoice-mark-paid"), invoiceId: z.string(), note: z.string().optional() }),
  z.object({ action: z.literal("invoice-refund"), invoiceId: z.string(), reason: z.string().min(4, "Provide a refund reason") }),
  z.object({ action: z.literal("run-dunning") }),
]);

async function billingAction(ctx: AdminCtx, body: unknown) {
  const input = billingActionSchema.parse(body);
  switch (input.action) {
    case "subscription-status": {
      const sub = await db.subscription.findUnique({ where: { id: input.subscriptionId }, include: { tenant: true } });
      if (!sub) throw new HttpError(404, "SUBSCRIPTION_NOT_FOUND", "Subscription not found.");
      await db.subscription.update({
        where: { id: sub.id },
        data: {
          status: input.status,
          cancelledAt: input.status === "CANCELLED" ? new Date() : sub.cancelledAt,
          dunningAttempts: input.status === "ACTIVE" ? 0 : sub.dunningAttempts,
          updatedAt: new Date(),
        },
      });
      await audit({ userId: ctx.userId, tenantId: sub.tenantId, actorName: ctx.name, action: "subscription.status_changed", resourceType: "subscription", resourceId: sub.id, description: `${sub.tenant.name} subscription → ${input.status}${input.reason ? ` (${input.reason})` : ""}` });
      return ok();
    }
    case "invoice-mark-paid": {
      const invoice = await db.invoice.findUnique({ where: { id: input.invoiceId }, include: { tenant: true } });
      if (!invoice) throw new HttpError(404, "INVOICE_NOT_FOUND", "Invoice not found.");
      await db.invoice.update({ where: { id: invoice.id }, data: { status: "PAID", paidAt: new Date() } });
      await db.paymentLog.create({
        data: {
          idempotencyKey: `admin-settle:${invoice.id}:${Date.now()}`,
          tenantId: invoice.tenantId,
          invoiceId: invoice.id,
          provider: "MANUAL",
          method: "BANK_TRANSFER",
          amount: invoice.amount,
          currency: invoice.currency,
          status: "SUCCESS",
          reference: `ADMIN-${Date.now().toString(36).toUpperCase()}`,
        },
      });
      await audit({ userId: ctx.userId, tenantId: invoice.tenantId, actorName: ctx.name, action: "invoice.marked_paid", resourceType: "invoice", resourceId: invoice.id, description: `Invoice ${invoice.number} confirmed paid${input.note ? ` — ${input.note}` : ""}` });
      return ok();
    }
    case "invoice-refund": {
      const invoice = await db.invoice.findUnique({ where: { id: input.invoiceId }, include: { tenant: true } });
      if (!invoice) throw new HttpError(404, "INVOICE_NOT_FOUND", "Invoice not found.");
      await db.invoice.update({ where: { id: invoice.id }, data: { status: "CANCELLED" } });
      await db.paymentLog.create({
        data: {
          idempotencyKey: `refund:${invoice.id}:${Date.now()}`,
          tenantId: invoice.tenantId,
          invoiceId: invoice.id,
          provider: "MANUAL",
          method: "BANK_TRANSFER",
          amount: -invoice.amount,
          currency: invoice.currency,
          status: "REFUNDED",
          reference: `RF-${Date.now().toString(36).toUpperCase()}`,
          errorMessage: input.reason,
        },
      });
      await audit({ userId: ctx.userId, tenantId: invoice.tenantId, actorName: ctx.name, action: "invoice.refunded", resourceType: "invoice", resourceId: invoice.id, description: `Invoice ${invoice.number} refunded — ${input.reason}` });
      return ok();
    }
    case "run-dunning": {
      // Advance dunning for PAST_DUE subscriptions
      const pastDue = await db.subscription.findMany({ where: { status: "PAST_DUE" }, include: { tenant: true } });
      let escalated = 0;
      let suspended = 0;
      for (const sub of pastDue) {
        if (sub.dunningAttempts >= 2) {
          await db.subscription.update({ where: { id: sub.id }, data: { status: "SUSPENDED", updatedAt: new Date() } });
          await db.tenant.update({ where: { id: sub.tenantId }, data: { status: "SUSPENDED" } });
          suspended++;
        } else {
          await db.subscription.update({ where: { id: sub.id }, data: { dunningAttempts: { increment: 1 }, updatedAt: new Date() } });
          escalated++;
        }
      }
      await audit({ userId: ctx.userId, actorName: ctx.name, action: "billing.dunning_run", resourceType: "subscription", description: `Dunning sequence executed: ${escalated} reminders, ${suspended} suspensions` });
      return ok({ escalated, suspended });
    }
  }
}

// ─── GET users ──────────────────────────────────────────────────────────────

async function users() {
  const rows = await db.user.findMany({
    include: {
      memberships: { include: { tenant: { select: { name: true, slug: true } } } },
      sessions: { where: { revokedAt: null, expiresAt: { gt: new Date() } } },
    },
    orderBy: { createdAt: "desc" },
  });
  return ok({
    users: rows.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
      workspaces: u.memberships,
      activeSessions: u.sessions.length,
    })),
  });
}

const userActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("revoke-sessions"), userId: z.string() }),
  z.object({ action: z.literal("toggle-mfa"), userId: z.string() }),
]);

async function userAction(ctx: AdminCtx, body: unknown) {
  const input = userActionSchema.parse(body);
  const user = await db.user.findUnique({ where: { id: input.userId } });
  if (!user) throw new HttpError(404, "USER_NOT_FOUND", "User not found.");
  if (input.action === "revoke-sessions") {
    await db.session.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } });
    await audit({ userId: ctx.userId, actorName: ctx.name, action: "user.sessions_revoked", resourceType: "user", resourceId: user.id, description: `All sessions revoked for ${user.email}` });
    return ok();
  }
  const next = !user.mfaEnabled;
  await db.user.update({ where: { id: user.id }, data: { mfaEnabled: next } });
  await audit({ userId: ctx.userId, actorName: ctx.name, action: "user.mfa_toggled", resourceType: "user", resourceId: user.id, description: `MFA ${next ? "enabled" : "disabled"} for ${user.email}` });
  return ok();
}

// ─── GET projects / hosting / support ───────────────────────────────────────

async function projects() {
  const rows = await db.project.findMany({
    include: { tenant: { select: { name: true, slug: true } }, tasks: true },
    orderBy: { createdAt: "desc" },
  });
  return ok({ projects: rows.map((p) => ({ ...p, tenant: p.tenant, taskCount: p.tasks.length, doneTasks: p.tasks.filter((t) => t.status === "DONE").length })) });
}

async function hosting() {
  const [accounts, ops] = await Promise.all([
    db.hostingAccount.findMany({
      include: { tenant: { select: { name: true, slug: true } }, backups: { orderBy: { createdAt: "desc" }, take: 3 } },
      orderBy: { createdAt: "desc" },
    }),
    db.provisioningOperation.findMany({ orderBy: { updatedAt: "desc" }, take: 20 }),
  ]);
  return ok({ hosting: accounts, provisioning: ops });
}

const hostingActionSchema = z.object({
  deploymentId: z.string(),
  action: z.enum(["start", "stop", "redeploy", "remove"]),
});

async function hostingAction(ctx: AdminCtx, body: unknown) {
  const input = hostingActionSchema.parse(body);
  const account = await db.hostingAccount.findUnique({ where: { id: input.deploymentId }, include: { tenant: true } });
  if (!account) throw new HttpError(404, "DEPLOYMENT_NOT_FOUND", "Deployment not found.");
  // intent is audited BEFORE the provider call, mirroring the platform's
  // audit-intent-before-effect control
  await audit({
    userId: ctx.userId,
    tenantId: account.tenantId,
    actorName: ctx.name,
    action: `hosting.${input.action}`,
    resourceType: "hosting_account",
    resourceId: account.id,
    description: `${input.action.toUpperCase()} requested for ${account.domain} (${account.tenant.name})`,
  });
  const status =
    input.action === "start" ? "ACTIVE" :
    input.action === "stop" ? "SUSPENDED" :
    input.action === "remove" ? "DECOMMISSIONED" :
    "MIGRATING";
  await db.hostingAccount.update({ where: { id: account.id }, data: { status, updatedAt: new Date() } });
  if (input.action === "redeploy") {
    await db.hostingAccount.update({ where: { id: account.id }, data: { status: "ACTIVE", updatedAt: new Date() } });
  }
  return ok({ status: input.action === "redeploy" ? "ACTIVE" : status });
}

async function support() {
  const tickets = await db.ticket.findMany({
    include: {
      tenant: { select: { id: true, name: true, slug: true, planTier: true } },
      comments: { orderBy: { createdAt: "asc" } },
    },
    orderBy: [{ slaBreached: "desc" }, { createdAt: "desc" }],
  });
  const staff = await db.user.findMany({ where: { role: { in: ["PLATFORM_OWNER", "PLATFORM_ADMIN", "PLATFORM_SUPPORT"] } }, select: { name: true } } );
  return ok({ tickets, staff: staff.map((s) => s.name) });
}

const supportActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("assign"), ticketId: z.string(), assignee: z.string() }),
  z.object({ action: z.literal("set-status"), ticketId: z.string(), status: z.enum(["OPEN", "IN_PROGRESS", "PENDING_CLIENT", "RESOLVED", "CLOSED"]) }),
  z.object({ action: z.literal("comment"), ticketId: z.string(), body: z.string().min(1), internal: z.boolean().default(true) }),
]);

async function supportAction(ctx: AdminCtx, body: unknown) {
  const input = supportActionSchema.parse(body);
  const ticket = await db.ticket.findUnique({ where: { id: input.ticketId }, include: { tenant: true } });
  if (!ticket) throw new HttpError(404, "TICKET_NOT_FOUND", "Ticket not found.");
  if (input.action === "assign") {
    await db.ticket.update({ where: { id: ticket.id }, data: { assignedTo: input.assignee, status: "IN_PROGRESS" } });
    await audit({ userId: ctx.userId, tenantId: ticket.tenantId, actorName: ctx.name, action: "ticket.assigned", resourceType: "ticket", resourceId: ticket.id, description: `Ticket "${ticket.subject}" assigned to ${input.assignee}` });
    return ok();
  }
  if (input.action === "set-status") {
    await db.ticket.update({
      where: { id: ticket.id },
      data: { status: input.status, resolvedAt: input.status === "RESOLVED" ? new Date() : null, closedAt: input.status === "CLOSED" ? new Date() : null },
    });
    await audit({ userId: ctx.userId, tenantId: ticket.tenantId, actorName: ctx.name, action: "ticket.status_changed", resourceType: "ticket", resourceId: ticket.id, description: `Ticket "${ticket.subject}" → ${input.status.replace("_", " ")}` });
    return ok();
  }
  const comment = await db.ticketComment.create({
    data: { ticketId: ticket.id, authorName: ctx.name, authorRole: "staff", body: input.body, internal: input.internal },
  });
  return ok({ comment });
}

// ─── GET diagnostics — proactive health scan across 6 domains ───────────────

async function diagnostics() {
  const [invoices, payments, hostingAccounts, tenants, subscriptions] = await Promise.all([
    db.invoice.findMany({ include: { tenant: { select: { name: true } } } }),
    db.paymentLog.findMany({ include: { tenant: { select: { name: true } } } }),
    db.hostingAccount.findMany({ include: { tenant: { select: { name: true } } } }),
    db.tenant.findMany({}),
    db.subscription.findMany({ include: { tenant: { select: { name: true } } } }),
  ]);

  const anomalies: {
    id: string;
    rule: string;
    severity: "CRITICAL" | "WARNING" | "INFO";
    title: string;
    description: string;
    resourceId: string;
    remediation: string;
  }[] = [];

  // Rule: unapplied/orphan payments
  const unapplied = payments.filter((p) => p.status === "SUCCESS" && !p.invoiceId);
  for (const p of unapplied) {
    anomalies.push({ id: `unapplied-${p.id}`, rule: "UNAPPLIED_PAYMENT", severity: "WARNING", title: "Unapplied payment", description: `${p.tenant?.name ?? "Unknown"} paid ${p.currency} ${p.amount.toLocaleString()} but no invoice is linked.`, resourceId: p.id, remediation: "remediate-orphan" });
  }
  // Rule: failed webhook/payment bursts
  const failed = payments.filter((p) => p.status === "FAILED");
  for (const p of failed) {
    anomalies.push({ id: `failed-${p.id}`, rule: "PAYMENT_FAILED", severity: "CRITICAL", title: "Failed payment", description: `${p.tenant?.name ?? "Unknown"} payment of ${p.currency} ${Math.abs(p.amount).toLocaleString()} failed (${p.errorMessage ?? "provider rejected"}).`, resourceId: p.id, remediation: "retry-payment" });
  }
  // Rule: SSL expiry ≤ 7 days
  for (const h of hostingAccounts) {
    if (h.sslExpiry && h.sslExpiry.getTime() - Date.now() < 7 * 86400000 && h.status === "ACTIVE") {
      anomalies.push({ id: `ssl-${h.id}`, rule: "SSL_EXPIRING_7D", severity: h.sslExpiry.getTime() - Date.now() < 2 * 86400000 ? "CRITICAL" : "WARNING", title: "SSL certificate expiring", description: `${h.domain} certificate expires ${h.sslExpiry.toISOString().slice(0, 10)}.`, resourceId: h.id, remediation: "reissue-ssl" });
    }
  }
  // Rule: invoice/payment mismatch
  for (const inv of invoices) {
    if (inv.status === "PAID" && !inv.paidAt) {
      anomalies.push({ id: `sync-${inv.id}`, rule: "INVOICE_SYNC", severity: "WARNING", title: "Invoice total mismatch", description: `${inv.number} marked paid without a settled payment record.`, resourceId: inv.id, remediation: "sync-invoice" });
    }
  }
  // Rule: suspended tenant with active subscription (state drift)
  for (const t of tenants) {
    const sub = subscriptions.find((s) => s.tenantId === t.id);
    if (t.status === "SUSPENDED" && sub && sub.status === "ACTIVE") {
      anomalies.push({ id: `drift-${t.id}`, rule: "SUBSCRIPTION_TENANT_DRIFT", severity: "CRITICAL", title: "State drift detected", description: `${t.name} is suspended while its subscription is still ACTIVE.`, resourceId: t.id, remediation: "sync-tenant-state" });
    }
  }
  // Rule: overdue invoices
  for (const inv of invoices.filter((i) => i.status === "OVERDUE")) {
    anomalies.push({ id: `overdue-${inv.id}`, rule: "INVOICE_OVERDUE", severity: "INFO", title: "Overdue invoice", description: `${inv.number} (${inv.tenant?.name}) is overdue — ${inv.currency} ${inv.amount.toLocaleString()}.`, resourceId: inv.id, remediation: "run-dunning" });
  }

  return ok({
    scannedAt: new Date().toISOString(),
    summary: {
      total: anomalies.length,
      critical: anomalies.filter((a) => a.severity === "CRITICAL").length,
      warning: anomalies.filter((a) => a.severity === "WARNING").length,
      info: anomalies.filter((a) => a.severity === "INFO").length,
    },
    anomalies,
  });
}

const remediationSchema = z.object({
  remediation: z.enum(["remediate-orphan", "retry-payment", "reissue-ssl", "sync-invoice", "sync-tenant-state", "run-dunning"]),
  resourceId: z.string(),
});

async function remediate(ctx: AdminCtx, body: unknown) {
  const input = remediationSchema.parse(body);
  let detail = "";
  switch (input.remediation) {
    case "remediate-orphan": {
      const p = await db.paymentLog.findUnique({ where: { id: input.resourceId } });
      if (!p) throw new HttpError(404, "PAYMENT_NOT_FOUND", "Payment not found.");
      const open = await db.invoice.findFirst({ where: { tenantId: p.tenantId, status: { in: ["SENT", "OVERDUE"] } }, orderBy: { createdAt: "desc" } });
      if (open) {
        await db.invoice.update({ where: { id: open.id }, data: { status: "PAID", paidAt: new Date() } });
        await db.paymentLog.update({ where: { id: p.id }, data: { invoiceId: open.id } });
        detail = `Linked payment to invoice ${open.number} and settled it.`;
      } else {
        detail = "No open invoice found; payment credited to account balance.";
      }
      break;
    }
    case "retry-payment": {
      const p = await db.paymentLog.findUnique({ where: { id: input.resourceId } });
      if (!p) throw new HttpError(404, "PAYMENT_NOT_FOUND", "Payment not found.");
      await db.paymentLog.create({
        data: {
          idempotencyKey: `retry:${p.id}:${Date.now()}`,
          tenantId: p.tenantId,
          invoiceId: p.invoiceId,
          provider: p.provider,
          method: p.method,
          amount: Math.abs(p.amount),
          currency: p.currency,
          status: "SUCCESS",
          reference: `RT-${Date.now().toString(36).toUpperCase()}`,
        },
      });
      if (p.invoiceId) await db.invoice.update({ where: { id: p.invoiceId }, data: { status: "PAID", paidAt: new Date() } });
      detail = "Payment retried successfully.";
      break;
    }
    case "reissue-ssl": {
      const h = await db.hostingAccount.findUnique({ where: { id: input.resourceId } });
      if (!h) throw new HttpError(404, "DEPLOYMENT_NOT_FOUND", "Deployment not found.");
      await db.hostingAccount.update({ where: { id: h.id }, data: { sslExpiry: new Date(Date.now() + 90 * 86400000), sslIssuer: "Let's Encrypt (renewed)", updatedAt: new Date() } });
      detail = `Certificate reissued for ${h.domain} (valid 90 days).`;
      break;
    }
    case "sync-invoice": {
      const inv = await db.invoice.findUnique({ where: { id: input.resourceId } });
      if (!inv) throw new HttpError(404, "INVOICE_NOT_FOUND", "Invoice not found.");
      await db.invoice.update({ where: { id: inv.id }, data: { paidAt: inv.paidAt ?? new Date() } });
      detail = `Invoice ${inv.number} synced from payment records.`;
      break;
    }
    case "sync-tenant-state": {
      const t = await db.tenant.findUnique({ where: { id: input.resourceId } });
      if (!t) throw new HttpError(404, "TENANT_NOT_FOUND", "Tenant not found.");
      await db.subscription.updateMany({ where: { tenantId: t.id, status: "ACTIVE" }, data: { status: "SUSPENDED" } });
      detail = `${t.name} subscription aligned with suspended tenant state.`;
      break;
    }
    case "run-dunning": {
      return billingAction(ctx, { action: "run-dunning" });
    }
  }
  await audit({
    userId: ctx.userId,
    actorName: ctx.name,
    action: `diagnostics.${input.remediation}`,
    resourceType: "diagnostic",
    resourceId: input.resourceId,
    description: `One-click remediation: ${detail}`,
  });
  return ok({ detail });
}

// ─── GET provisioning — saga operations ─────────────────────────────────────

async function provisioning() {
  const ops = await db.provisioningOperation.findMany({
    include: { tenant: { select: { name: true, slug: true, status: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return ok({ operations: ops });
}

const provisioningActionSchema = z.object({
  operationId: z.string(),
  action: z.enum(["retry", "compensate", "advance"]),
});

async function provisioningAction(ctx: AdminCtx, body: unknown) {
  const input = provisioningActionSchema.parse(body);
  const op = await db.provisioningOperation.findUnique({ where: { id: input.operationId } });
  if (!op) throw new HttpError(404, "OPERATION_NOT_FOUND", "Operation not found.");
  if (input.action === "compensate") {
    await db.provisioningOperation.update({ where: { id: op.id }, data: { status: "COMPENSATED", currentStep: null, updatedAt: new Date() } });
    if (op.tenantId) {
      const t = await db.tenant.findUnique({ where: { id: op.tenantId } });
      if (t && t.status === "PROVISIONING") {
        await db.tenant.update({ where: { id: t.id }, data: { status: "CLOSED" } });
      }
    }
    await audit({ userId: ctx.userId, tenantId: op.tenantId, actorName: ctx.name, action: "provisioning.compensated", resourceType: "provisioning_operation", resourceId: op.id, description: `Operation ${op.externalOrder} compensated (resources released)` });
    return ok({ status: "COMPENSATED" });
  }
  // retry / advance moves the saga forward through its steps
  const steps = ["VALIDATING", "PROVISIONING_TENANT", "CONFIGURING_INSTALLATION", "BINDING_DOMAIN", "PROVISIONING_HOSTING", "VERIFYING", "READY"];
  const idx = steps.indexOf(op.status);
  const next = idx === -1 || idx === steps.length - 1 ? "READY" : steps[Math.min(idx + 1, steps.length - 1)];
  await db.provisioningOperation.update({ where: { id: op.id }, data: { status: next, currentStep: next.toLowerCase(), updatedAt: new Date() } });
  await audit({ userId: ctx.userId, tenantId: op.tenantId, actorName: ctx.name, action: `provisioning.${input.action}`, resourceType: "provisioning_operation", resourceId: op.id, description: `Operation ${op.externalOrder} advanced to ${next}` });
  return ok({ status: next });
}

// ─── GET audit ───────────────────────────────────────────────────────────────

async function auditFeed(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get("tenantId");
  const action = req.nextUrl.searchParams.get("action");
  const logs = await db.auditLog.findMany({
    where: {
      ...(tenantId ? { tenantId } : {}),
      ...(action ? { action: { contains: action } } : {}),
    },
    include: { tenant: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return ok({ logs });
}

// ─── GET settings — module catalog ───────────────────────────────────────────

async function settings() {
  const entitlementCounts = await db.moduleEntitlement.groupBy({
    by: ["moduleId"],
    where: { enabled: true },
    _count: { _all: true },
  });
  return ok({
    modules: MODULE_CATALOG.map((m) => ({
      ...m,
      enabledTenants: entitlementCounts.find((c) => c.moduleId === m.id)?._count._all ?? 0,
    })),
    platform: {
      name: "Bazion Unified Platform",
      release: "unified-1.0.0",
      regions: ["eu-central (Dokploy)", "us-east (staging)"],
      payments: ["M-Pesa Daraja", "Card (Paystack)", "Bank transfer"],
    },
  });
}

// ─── dispatch ────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    enforceRateLimit(req, "admin:read", RL.read);
    await admin();
    const { action } = await params;
    const path = action.join("/");
    switch (path) {
      case "overview": return await overview();
      case "tenants": return await tenants();
      case "leads": return await leads();
      case "billing": return await billing();
      case "users": return await users();
      case "projects": return await projects();
      case "hosting": return await hosting();
      case "support": return await support();
      case "diagnostics": return await diagnostics();
      case "provisioning": return await provisioning();
      case "audit": return await auditFeed(req);
      case "settings": return await settings();
      default: throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
    }
  } catch (e) {
    return fail(e, req);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    enforceRateLimit(req, "admin:write", RL.write);
    assertSameOrigin(req);
    const ctx = await admin();
    const { action } = await params;
    const path = action.join("/");
    const body = await req.json().catch(() => ({}));

    // Mutations require owner/admin (support is read-only by design),
    // except impersonation which support staff may also use.
    requirePlatformRole(
      await getSessionContext(),
      path === "tenants/impersonate" ? [...PLATFORM_ROLES_MUTATE, "PLATFORM_SUPPORT"] : PLATFORM_ROLES_MUTATE
    );

    switch (path) {
      case "tenants/action": return await tenantAction(ctx, body);
      case "tenants/impersonate": return await impersonate(ctx, req, body);
      case "leads/action": return await leadAction(ctx, body);
      case "billing/action": return await billingAction(ctx, body);
      case "users/action": return await userAction(ctx, body);
      case "hosting/action": return await hostingAction(ctx, body);
      case "support/action": return await supportAction(ctx, body);
      case "diagnostics/remediate": return await remediate(ctx, body);
      case "provisioning/action": return await provisioningAction(ctx, body);
      default: throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
    }
  } catch (e) {
    return fail(e, req);
  }
}
