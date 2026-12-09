import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  assertNotSandbox,
  assertTenantActive,
  audit,
  encryptSecret,
  decryptSecret,
  getSessionContext,
  HttpError,
  maskSecret,
  requireTenantRole,
  requireUser,
  resolveTenantContext,
  hashPassword,
  verifyPassword,
  type TenantContext,
} from "@/server/auth";
import { assertSameOrigin, ok, fail } from "@/server/http";
import { enforceRateLimit, RL } from "@/server/rate-limit";
import { paySchema } from "@/server/schemas";

// All client endpoints require auth. Tenant scoping is enforced per request:
// the optional x-tenant-id selector header is verified against the caller's
// memberships server-side (Master Blueprint §6.1 — "request-supplied tenant
// IDs/headers are selectors only"), and missing/invalid context fails closed.

const TENANT_SELECTOR_HEADER = "x-tenant-id";

type Action = "GET" | "POST";

async function withTenant(
  action: Action,
  req: NextRequest,
  fn: (tc: TenantContext) => Promise<NextResponse>
) {
  enforceRateLimit(req, action === "GET" ? "client:read" : "client:write", action === "GET" ? RL.read : RL.write);
  if (action === "POST") assertSameOrigin(req);
  const ctx = requireUser(await getSessionContext());
  const tc = await resolveTenantContext(ctx, req.headers.get(TENANT_SELECTOR_HEADER) ?? undefined);
  if (action === "POST") {
    assertNotSandbox(tc);
    assertTenantActive(tc.tenant);
  }
  return fn(tc);
}

// ─── GET overview ──────────────────────────────────────────────────────────

async function overview(tc: TenantContext) {
  const [subscription, invoices, projects, tickets, hosting, enquiries, notifications] = await Promise.all([
    db.subscription.findFirst({
      where: { tenantId: tc.tenant.id },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    }),
    db.invoice.findMany({ where: { tenantId: tc.tenant.id }, orderBy: { createdAt: "desc" }, take: 5 }),
    db.project.findMany({
      where: { tenantId: tc.tenant.id },
      include: { tasks: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.ticket.findMany({ where: { tenantId: tc.tenant.id }, orderBy: { createdAt: "desc" }, take: 5 }),
    db.hostingAccount.findMany({ where: { tenantId: tc.tenant.id }, include: { backups: { orderBy: { createdAt: "desc" }, take: 3 } } }),
    db.enquiry.findMany({ where: { tenantId: tc.tenant.id }, orderBy: { createdAt: "desc" }, take: 5 }),
    db.notification.findMany({ where: { userId: tc.user.id }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const analytics = await db.analyticsEvent.groupBy({
    by: ["type"],
    where: { tenantId: tc.tenant.id },
    _count: { _all: true },
  });

  const outstanding = invoices
    .filter((i) => i.status === "SENT" || i.status === "OVERDUE")
    .reduce((sum, i) => sum + i.amount, 0);

  return ok({
    tenant: tc.tenant,
    role: tc.membership.role,
    subscription: subscription
      ? {
          ...subscription,
          plan: subscription.plan,
          daysToRenewal: Math.ceil((subscription.renewalDate.getTime() - Date.now()) / 86400000),
        }
      : null,
    kpis: {
      outstanding,
      openTickets: tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length,
      activeProjects: projects.filter((p) => p.status === "IN_PROGRESS" || p.status === "REVIEW").length,
      pageViews: analytics.find((a) => a.type === "PAGE_VIEW")?._count._all ?? 0,
      newEnquiries: enquiries.filter((e) => e.status === "NEW").length,
      mediaAssets: await db.mediaAsset.count({ where: { tenantId: tc.tenant.id } }),
    },
    invoices,
    projects: projects.map((p) => ({ ...p, taskCount: p.tasks.length, doneTasks: p.tasks.filter((t) => t.status === "DONE").length })),
    tickets,
    hosting,
    enquiries,
    notifications,
  });
}

// ─── GET billing ────────────────────────────────────────────────────────────

async function billing(tc: TenantContext) {
  const [subscription, invoices, payments] = await Promise.all([
    db.subscription.findFirst({
      where: { tenantId: tc.tenant.id },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    }),
    db.invoice.findMany({ where: { tenantId: tc.tenant.id }, orderBy: { createdAt: "desc" } }),
    db.paymentLog.findMany({
      where: { tenantId: tc.tenant.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);
  const plans = await db.plan.findMany({ where: { active: true, family: "HOSTING" }, orderBy: { priceMonthly: "asc" } });
  return ok({ subscription, invoices, payments, plans });
}

// ─── POST billing/change-plan — OWNER/ADMIN ─────────────────────────────────

const changePlanSchema = z.object({ planId: z.string().min(1) });

async function changePlan(tc: TenantContext, body: unknown) {
  requireTenantRole(tc, ["OWNER", "ADMIN"]);
  const { planId } = changePlanSchema.parse(body);
  const plan = await db.plan.findUnique({ where: { id: planId } });
  if (!plan) throw new HttpError(404, "PLAN_NOT_FOUND", "Plan not found.");
  const sub = await db.subscription.findFirst({ where: { tenantId: tc.tenant.id }, orderBy: { createdAt: "desc" } });
  if (!sub) throw new HttpError(404, "NO_SUBSCRIPTION", "No subscription on this workspace yet.");
  await db.subscription.update({ where: { id: sub.id }, data: { planId, amount: plan.priceMonthlyKes, updatedAt: new Date() } });
  await db.tenant.update({ where: { id: tc.tenant.id }, data: { planTier: plan.tier } });
  await audit({
    userId: tc.user.id,
    tenantId: tc.tenant.id,
    actorName: tc.user.name,
    action: "subscription.change_plan",
    resourceType: "subscription",
    resourceId: sub.id,
    description: `Plan changed to ${plan.name} (KES ${plan.priceMonthlyKes.toLocaleString()}/mo)`,
  });
  return ok();
}

// ─── POST invoices/pay — simulated M-Pesa STK / card / bank settlement ─────
// Idempotent per invoice+method (stable idempotency key) per Blueprint §9.

async function payInvoice(tc: TenantContext, body: unknown) {
  requireTenantRole(tc, ["OWNER", "ADMIN"]);
  const { invoiceId, method, phone } = paySchema.parse(body);
  const invoice = await db.invoice.findFirst({ where: { id: invoiceId, tenantId: tc.tenant.id } });
  if (!invoice) throw new HttpError(404, "INVOICE_NOT_FOUND", "Invoice not found.");
  if (invoice.status === "PAID") throw new HttpError(409, "ALREADY_PAID", "This invoice is already settled.");

  const idempotencyKey = `pay:${invoice.id}:${method}`;
  const existing = await db.paymentLog.findUnique({ where: { idempotencyKey } });
  if (existing && existing.status === "SUCCESS") {
    return ok({ payment: existing, invoice });
  }

  const payment = await db.paymentLog.create({
    data: {
      idempotencyKey,
      tenantId: tc.tenant.id,
      invoiceId: invoice.id,
      provider: method,
      method,
      amount: invoice.amount,
      currency: invoice.currency,
      status: "SUCCESS",
      reference: `${method === "MPESA" ? "QK" : method === "CARD" ? "PS" : "BT"}${Math.floor(100000 + Math.random() * 899999)}`,
    },
  });

  await db.invoice.update({ where: { id: invoice.id }, data: { status: "PAID", paidAt: new Date() } });

  // Clear dunning / restore subscription when the workspace settles up
  const sub = invoice.subscriptionId
    ? await db.subscription.findUnique({ where: { id: invoice.subscriptionId } })
    : null;
  if (sub && (sub.status === "PAST_DUE" || sub.status === "SUSPENDED")) {
    await db.subscription.update({ where: { id: sub.id }, data: { status: "ACTIVE", dunningAttempts: 0, updatedAt: new Date() } });
    await db.tenant.update({ where: { id: tc.tenant.id }, data: { status: "ACTIVE" } });
  }

  await db.notification.create({
    data: {
      userId: tc.user.id,
      type: "INVOICE_DUE",
      title: `Invoice ${invoice.number} settled`,
      message: `Payment of ${invoice.currency} ${invoice.amount.toLocaleString()} received via ${method === "MPESA" ? "M-Pesa" : method === "CARD" ? "card" : "bank transfer"}.`,
    },
  });

  await audit({
    userId: tc.user.id,
    tenantId: tc.tenant.id,
    actorName: tc.user.name,
    action: "invoice.paid",
    resourceType: "invoice",
    resourceId: invoice.id,
    description: `Invoice ${invoice.number} paid via ${method}`,
    metadata: { amount: invoice.amount, currency: invoice.currency, phone: phone ? `***${phone.slice(-4)}` : undefined },
  });

  return ok({ payment, invoice: { ...invoice, status: "PAID", paidAt: new Date() } });
}

// ─── GET projects ────────────────────────────────────────────────────────────

async function projects(tc: TenantContext) {
  const rows = await db.project.findMany({
    where: { tenantId: tc.tenant.id },
    include: { tasks: { orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return ok({ projects: rows });
}

// ─── POST projects/tasks/toggle — EDITOR and above ─────────────────────────

const taskToggleSchema = z.object({ taskId: z.string(), status: z.enum(["TODO", "IN_PROGRESS", "DONE", "BLOCKED"]) });

async function toggleTask(tc: TenantContext, body: unknown) {
  requireTenantRole(tc, ["OWNER", "ADMIN", "EDITOR"]);
  const { taskId, status } = taskToggleSchema.parse(body);
  const task = await db.projectTask.findUnique({ where: { id: taskId }, include: { project: true } });
  if (!task || task.project.tenantId !== tc.tenant.id) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task not found.");
  }
  await db.projectTask.update({
    where: { id: taskId },
    data: { status, completedAt: status === "DONE" ? new Date() : null },
  });
  const tasks = await db.projectTask.findMany({ where: { projectId: task.projectId } });
  const done = tasks.filter((t) => t.status === "DONE").length;
  await db.project.update({
    where: { id: task.projectId },
    data: { completionPct: Math.round((done / Math.max(1, tasks.length)) * 100) },
  });
  await audit({
    userId: tc.user.id,
    tenantId: tc.tenant.id,
    actorName: tc.user.name,
    action: "project.task_updated",
    resourceType: "project_task",
    resourceId: taskId,
    description: `Task "${task.title}" moved to ${status.replace("_", " ")}`,
  });
  return ok();
}

// ─── GET hosting ─────────────────────────────────────────────────────────────

async function hosting(tc: TenantContext) {
  const accounts = await db.hostingAccount.findMany({
    where: { tenantId: tc.tenant.id },
    include: { backups: { orderBy: { createdAt: "desc" }, take: 6 } },
  });
  const domains = await db.tenantDomain.findMany({ where: { tenantId: tc.tenant.id } });
  return ok({ hosting: accounts, domains });
}

// ─── GET support ─────────────────────────────────────────────────────────────

async function support(tc: TenantContext) {
  const tickets = await db.ticket.findMany({
    where: { tenantId: tc.tenant.id },
    include: { comments: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return ok({ tickets });
}

const ticketSchema = z.object({
  subject: z.string().min(4, "Enter a subject"),
  category: z.enum(["HOSTING", "DEVELOPMENT", "MAINTENANCE", "SECURITY", "BILLING", "PERFORMANCE", "OTHER"]),
  priority: z.enum(["P1", "P2", "P3", "P4"]),
  message: z.string().min(10, "Describe the issue (min 10 characters)"),
});

async function createTicket(tc: TenantContext, body: unknown) {
  const { subject, category, priority, message } = ticketSchema.parse(body);
  const ticket = await db.ticket.create({
    data: { tenantId: tc.tenant.id, subject, category, priority, status: "OPEN" },
  });
  await db.ticketComment.create({
    data: { ticketId: ticket.id, authorName: tc.user.name, authorRole: "client", body: message },
  });
  await audit({
    userId: tc.user.id,
    tenantId: tc.tenant.id,
    actorName: tc.user.name,
    action: "ticket.created",
    resourceType: "ticket",
    resourceId: ticket.id,
    description: `Support ticket opened: "${subject}" (${priority})`,
  });
  return ok({ ticket });
}

const commentSchema = z.object({ ticketId: z.string(), body: z.string().min(1) });

async function addComment(tc: TenantContext, body: unknown) {
  const { ticketId, body: text } = commentSchema.parse(body);
  const ticket = await db.ticket.findFirst({ where: { id: ticketId, tenantId: tc.tenant.id } });
  if (!ticket) throw new HttpError(404, "TICKET_NOT_FOUND", "Ticket not found.");
  const comment = await db.ticketComment.create({
    data: { ticketId, authorName: tc.user.name, authorRole: "client", body: text },
  });
  if (ticket.status === "PENDING_CLIENT") {
    await db.ticket.update({ where: { id: ticketId }, data: { status: "IN_PROGRESS" } });
  }
  return ok({ comment });
}

// ─── GET team ────────────────────────────────────────────────────────────────

async function team(tc: TenantContext) {
  const members = await db.tenantMember.findMany({
    where: { tenantId: tc.tenant.id },
    include: { user: { select: { id: true, name: true, email: true, lastLoginAt: true } } },
  });
  return ok({
    members: members.map((m) => ({ id: m.id, role: m.role, joinedAt: m.createdAt, user: m.user })),
    myRole: tc.membership.role,
  });
}

const inviteSchema = z.object({ email: z.string().email(), name: z.string().min(2), role: z.enum(["ADMIN", "EDITOR", "VIEWER"]) });

async function inviteMember(tc: TenantContext, body: unknown) {
  requireTenantRole(tc, ["OWNER", "ADMIN"]);
  const { email, name, role } = inviteSchema.parse(body);
  const emailLower = email.toLowerCase();
  let user = await db.user.findUnique({ where: { email: emailLower } });
  let tempPassword: string | null = null;
  if (!user) {
    tempPassword = `Bz-${Math.random().toString(36).slice(2, 10)}!`;
    const { hashPassword: hp } = await import("@/server/auth");
    user = await db.user.create({
      data: { email: emailLower, name, passwordHash: hp(tempPassword), role: "CLIENT" },
    });
  }
  const existing = await db.tenantMember.findUnique({
    where: { tenantId_userId: { tenantId: tc.tenant.id, userId: user.id } },
  });
  if (existing) throw new HttpError(409, "ALREADY_MEMBER", "This person is already a member of the workspace.");
  await db.tenantMember.create({ data: { tenantId: tc.tenant.id, userId: user.id, role } });
  await db.notification.create({
    data: {
      userId: user.id,
      type: "SYSTEM",
      title: `Added to ${tc.tenant.name}`,
      message: `You were added to the ${tc.tenant.name} workspace as ${role}.`,
    },
  });
  await audit({
    userId: tc.user.id,
    tenantId: tc.tenant.id,
    actorName: tc.user.name,
    action: "team.member_invited",
    resourceType: "tenant_member",
    resourceId: user.id,
    description: `Invited ${emailLower} as ${role}`,
  });
  return ok({ tempPassword });
}

// ─── GET vault ───────────────────────────────────────────────────────────────

async function vault(tc: TenantContext) {
  const secrets = await db.vaultSecret.findMany({
    where: { tenantId: tc.tenant.id },
    orderBy: { createdAt: "desc" },
  });
  return ok({
    secrets: secrets.map((s) => ({
      id: s.id,
      label: s.label,
      category: s.category,
      username: s.username,
      maskedHint: s.maskedHint,
      lastRevealedAt: s.lastRevealedAt,
      createdAt: s.createdAt,
    })),
  });
}

const vaultSchema = z.object({
  label: z.string().min(2),
  category: z.enum(["DOMAIN_REGISTRAR", "HOSTING_SSH", "API_KEY", "PAYMENT_GATEWAY", "DATABASE", "CMS_ADMIN", "OTHER"]),
  username: z.string().optional().nullable(),
  secret: z.string().min(4, "Enter the secret value"),
});

async function addSecret(tc: TenantContext, body: unknown) {
  requireTenantRole(tc, ["OWNER", "ADMIN"]);
  const { label, category, username, secret } = vaultSchema.parse(body);
  const enc = encryptSecret(secret);
  const row = await db.vaultSecret.create({
    data: {
      tenantId: tc.tenant.id,
      label,
      category,
      username: username ?? null,
      encryptedValue: enc.encryptedValue,
      iv: enc.iv,
      authTag: enc.authTag,
      maskedHint: maskSecret(secret),
    },
  });
  await audit({
    userId: tc.user.id,
    tenantId: tc.tenant.id,
    actorName: tc.user.name,
    action: "vault.secret_created",
    resourceType: "vault_secret",
    resourceId: row.id,
    description: `Vault secret "${label}" stored (AES-256-GCM encrypted)`,
  });
  return ok({ id: row.id });
}

const revealSchema = z.object({ secretId: z.string() });

async function revealSecret(tc: TenantContext, body: unknown) {
  requireTenantRole(tc, ["OWNER", "ADMIN"]);
  const { secretId } = revealSchema.parse(body);
  const s = await db.vaultSecret.findFirst({ where: { id: secretId, tenantId: tc.tenant.id } });
  if (!s) throw new HttpError(404, "SECRET_NOT_FOUND", "Secret not found.");
  const value = decryptSecret(s.encryptedValue, s.iv, s.authTag);
  await db.vaultSecret.update({ where: { id: s.id }, data: { lastRevealedAt: new Date() } });
  await audit({
    userId: tc.user.id,
    tenantId: tc.tenant.id,
    actorName: tc.user.name,
    action: "vault.secret_revealed",
    resourceType: "vault_secret",
    resourceId: s.id,
    description: `Vault secret "${s.label}" revealed`,
  });
  return ok({ value });
}

// ─── GET site (CMS pages + enquiries + media + analytics) ───────────────────

async function site(tc: TenantContext) {
  const [pages, media, analytics, enquiries] = await Promise.all([
    db.sitePage.findMany({ where: { tenantId: tc.tenant.id }, orderBy: { updatedAt: "desc" } }),
    db.mediaAsset.findMany({ where: { tenantId: tc.tenant.id }, orderBy: { createdAt: "desc" }, take: 24 }),
    db.analyticsEvent.findMany({ where: { tenantId: tc.tenant.id }, orderBy: { createdAt: "desc" }, take: 200 }),
    db.enquiry.findMany({ where: { tenantId: tc.tenant.id }, orderBy: { createdAt: "desc" }, take: 30 }),
  ]);

  const days: { date: string; views: number; clicks: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    days.push({
      date: key,
      views: analytics.filter((a) => a.type === "PAGE_VIEW" && a.createdAt.toISOString().slice(0, 10) === key).length,
      clicks: analytics.filter((a) => a.type === "CLICK" && a.createdAt.toISOString().slice(0, 10) === key).length,
    });
  }
  return ok({ pages, media, analyticsDays: days, enquiries });
}

const pageSchema = z.object({
  pageId: z.string(),
  title: z.string().min(2),
  content: z.string().min(2),
});

async function savePage(tc: TenantContext, body: unknown) {
  requireTenantRole(tc, ["OWNER", "ADMIN", "EDITOR"]);
  const { pageId, title, content } = pageSchema.parse(body);
  const page = await db.sitePage.findFirst({ where: { id: pageId, tenantId: tc.tenant.id } });
  if (!page) throw new HttpError(404, "PAGE_NOT_FOUND", "Page not found.");
  await db.sitePage.update({ where: { id: pageId }, data: { title, content, updatedAt: new Date() } });
  await audit({
    userId: tc.user.id,
    tenantId: tc.tenant.id,
    actorName: tc.user.name,
    action: "site.page_saved",
    resourceType: "site_page",
    resourceId: pageId,
    description: `Page "${page.key}" updated`,
  });
  return ok();
}

const publishSchema = z.object({ pageId: z.string() });

async function publishPage(tc: TenantContext, body: unknown) {
  requireTenantRole(tc, ["OWNER", "ADMIN", "EDITOR"]);
  const { pageId } = publishSchema.parse(body);
  const page = await db.sitePage.findFirst({ where: { id: pageId, tenantId: tc.tenant.id } });
  if (!page) throw new HttpError(404, "PAGE_NOT_FOUND", "Page not found.");
  await db.sitePage.update({
    where: { id: pageId },
    data: { status: "PUBLISHED", publishedAt: new Date(), updatedAt: new Date() },
  });
  await audit({
    userId: tc.user.id,
    tenantId: tc.tenant.id,
    actorName: tc.user.name,
    action: "site.page_published",
    resourceType: "site_page",
    resourceId: pageId,
    description: `Page "${page.key}" published`,
  });
  return ok();
}

const enquiryStatusSchema = z.object({ enquiryId: z.string(), status: z.enum(["NEW", "READ", "REPLIED", "ARCHIVED"]) });

async function setEnquiryStatus(tc: TenantContext, body: unknown) {
  requireTenantRole(tc, ["OWNER", "ADMIN", "EDITOR"]);
  const { enquiryId, status } = enquiryStatusSchema.parse(body);
  const enquiry = await db.enquiry.findFirst({ where: { id: enquiryId, tenantId: tc.tenant.id } });
  if (!enquiry) throw new HttpError(404, "ENQUIRY_NOT_FOUND", "Enquiry not found.");
  await db.enquiry.update({ where: { id: enquiryId }, data: { status } });
  return ok();
}

// ─── GET account ──────────────────────────────────────────────────────────────

async function account(tc: TenantContext) {
  const sessions = await db.session.findMany({
    where: { userId: tc.user.id, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  return ok({
    profile: {
      name: tc.user.name,
      email: tc.user.email,
      phone: tc.user.phone,
      role: tc.user.role,
      workspaceRole: tc.membership.role,
      mfaEnabled: tc.user.mfaEnabled,
      memberSince: tc.user.createdAt,
    },
    sessions: sessions.map((s) => ({
      id: s.id,
      current: s.id === tc.session.id,
      sandbox: s.sandbox,
      impersonatedBy: s.impersonatedBy,
      userAgent: s.userAgent,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
    })),
  });
}

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

async function changePassword(tc: TenantContext, body: unknown) {
  const { currentPassword, newPassword } = passwordSchema.parse(body);
  if (!verifyPassword(currentPassword, tc.user.passwordHash)) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Current password is incorrect.");
  }
  await db.user.update({ where: { id: tc.user.id }, data: { passwordHash: hashPassword(newPassword) } });
  await audit({
    userId: tc.user.id,
    actorName: tc.user.name,
    action: "account.password_changed",
    resourceType: "user",
    resourceId: tc.user.id,
    description: "Password changed",
  });
  return ok();
}

const revokeSessionSchema = z.object({ sessionId: z.string() });

async function revokeSession(tc: TenantContext, body: unknown) {
  const { sessionId } = revokeSessionSchema.parse(body);
  const s = await db.session.findFirst({ where: { id: sessionId, userId: tc.user.id } });
  if (!s) throw new HttpError(404, "SESSION_NOT_FOUND", "Session not found.");
  if (s.id === tc.session.id) throw new HttpError(400, "CURRENT_SESSION", "Use sign out to end the current session.");
  await db.session.update({ where: { id: sessionId }, data: { revokedAt: new Date() } });
  await audit({
    userId: tc.user.id,
    actorName: tc.user.name,
    action: "account.session_revoked",
    resourceType: "session",
    resourceId: sessionId,
    description: "Device session revoked",
  });
  return ok();
}

// ─── dispatch ────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    const { action } = await params;
    const path = action.join("/");
    const get = (fn: (tc: TenantContext) => Promise<NextResponse>) => withTenant("GET", req, fn);
    switch (path) {
      case "overview": return await get(overview);
      case "billing": return await get(billing);
      case "projects": return await get(projects);
      case "hosting": return await get(hosting);
      case "support": return await get(support);
      case "team": return await get(team);
      case "vault": return await get(vault);
      case "site": return await get(site);
      case "account": return await get(account);
      default: throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
    }
  } catch (e) {
    return fail(e, req);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    const { action } = await params;
    const path = action.join("/");
    const body = await req.json().catch(() => ({}));

    const post = (fn: (tc: TenantContext, body: unknown) => Promise<NextResponse>) => withTenant("POST", req, (tc) => fn(tc, body));

    switch (path) {
      case "billing/change-plan": return await post(changePlan);
      case "invoices/pay": return await post(payInvoice);
      case "projects/tasks/toggle": return await post(toggleTask);
      case "support/tickets": return await post(createTicket);
      case "support/comments": return await post(addComment);
      case "team/invite": return await post(inviteMember);
      case "vault/secrets": return await post(addSecret);
      case "vault/reveal": return await post(revealSecret);
      case "site/pages/save": return await post(savePage);
      case "site/pages/publish": return await post(publishPage);
      case "site/enquiries/status": return await post(setEnquiryStatus);
      case "account/password": return await post(changePassword);
      case "account/sessions/revoke": return await post(revokeSession);
      default: throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
    }
  } catch (e) {
    return fail(e, req);
  }
}
