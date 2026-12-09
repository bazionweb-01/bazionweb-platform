import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  audit,
  createSession,
  destroySession,
  getSessionContext,
  hashPassword,
  HttpError,
  requireUser,
  verifyPassword,
} from "@/server/auth";
import { createProvisionedTenant } from "@/server/provisioning";
import { assertSameOrigin, ok, fail } from "@/server/http";
import { enforceRateLimit, RL } from "@/server/rate-limit";
import { loginSchema, registerSchema } from "@/server/schemas";

// ─── GET /api/v1/auth/me ────────────────────────────────────────────────────

async function me() {
  const ctx = await getSessionContext();
  if (!ctx) return ok({ user: null });
  const memberships = await db.tenantMember.findMany({
    where: { userId: ctx.user.id },
    include: { tenant: { include: { domains: true } } },
  });
  const notifications = await db.notification.findMany({
    where: { userId: ctx.user.id },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  return ok({
    user: {
      id: ctx.user.id,
      email: ctx.user.email,
      name: ctx.user.name,
      role: ctx.user.role,
      avatarUrl: ctx.user.avatarUrl,
      sandbox: ctx.session.sandbox,
      impersonatedBy: ctx.session.impersonatedBy,
      sessionExpiresAt: ctx.session.expiresAt,
    },
    memberships: memberships.map((m) => ({
      tenantId: m.tenantId,
      role: m.role,
      tenant: {
        id: m.tenant.id,
        slug: m.tenant.slug,
        name: m.tenant.name,
        type: m.tenant.type,
        status: m.tenant.status,
        currency: m.tenant.currency,
        maintenanceMode: m.tenant.maintenanceMode,
        domains: m.tenant.domains.map((d) => ({ hostname: d.hostname, verified: d.verified })),
      },
    })),
    notifications,
  });
}

// ─── POST /api/v1/auth/login ─────────────────────────────────────────────────

async function login(req: NextRequest) {
  const body = loginSchema.parse(await req.json());
  const user = await db.user.findUnique({ where: { email: body.email.toLowerCase() } });
  if (!user || !verifyPassword(body.password, user.passwordHash)) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Incorrect email or password.");
  }
  await createSession(user.id, {
    userAgent: req.headers.get("user-agent") ?? undefined,
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await audit({
    userId: user.id,
    actorName: user.name,
    action: "auth.login",
    resourceType: "session",
    description: `Signed in as ${user.email}`,
    ip: req.headers.get("x-forwarded-for"),
  });
  return ok();
}

// ─── POST /api/v1/auth/register ──────────────────────────────────────────────

async function register(req: NextRequest) {
  const body = registerSchema.parse(await req.json());
  const email = body.email.toLowerCase();
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) throw new HttpError(409, "EMAIL_TAKEN", "An account with this email already exists.");
  const user = await db.user.create({
    data: { email, name: body.name, passwordHash: hashPassword(body.password), role: "CLIENT" },
  });
  const provisioned = await createProvisionedTenant({
    name: body.businessName,
    type: body.businessType,
    ownerName: body.name,
    contactEmail: email,
    country: body.country,
    ownerId: user.id,
  });
  await audit({
    userId: user.id,
    tenantId: provisioned.tenantId,
    actorName: user.name,
    action: "auth.register",
    resourceType: "tenant",
    resourceId: provisioned.tenantId,
    description: `New workspace provisioned for ${body.businessName}`,
  });
  await createSession(user.id, {
    userAgent: req.headers.get("user-agent") ?? undefined,
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });
  return ok({ tenant: { id: provisioned.tenantId, slug: provisioned.slug } });
}

// ─── POST /api/v1/auth/logout ────────────────────────────────────────────────

async function logout() {
  const ctx = await getSessionContext();
  if (ctx) {
    await audit({
      userId: ctx.user.id,
      actorName: ctx.user.name,
      action: "auth.logout",
      resourceType: "session",
      description: `Signed out (${ctx.session.sandbox ? "sandbox" : "session"})`,
    });
  }
  await destroySession();
  return ok();
}

// ─── POST /api/v1/auth/exit-sandbox ──────────────────────────────────────────

async function exitSandbox() {
  const ctx = requireUser(await getSessionContext());
  if (ctx.session.sandbox) {
    await audit({
      userId: ctx.user.id,
      actorName: ctx.session.impersonatedBy ?? "staff",
      action: "sandbox.exit",
      resourceType: "session",
      description: `Exited impersonation sandbox for ${ctx.user.email}`,
    });
    await destroySession();
  }
  return ok();
}

// ─── dispatch ────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    enforceRateLimit(req, "auth:me", RL.read);
    const { action } = await params;
    const path = action.join("/");
    if (path === "me") return await me();
    throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
  } catch (e) {
    return fail(e, req);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    assertSameOrigin(req);
    const { action } = await params;
    const path = action.join("/");
    switch (path) {
      case "login":
        enforceRateLimit(req, "auth:login", RL.login);
        return await login(req);
      case "register":
        enforceRateLimit(req, "auth:register", RL.register);
        return await register(req);
      case "logout":
        enforceRateLimit(req, "auth:logout", RL.logout);
        return await logout();
      case "exit-sandbox":
        enforceRateLimit(req, "auth:logout", RL.logout);
        return await exitSandbox();
      default:
        throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
    }
  } catch (e) {
    return fail(e, req);
  }
}
