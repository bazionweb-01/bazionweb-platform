import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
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

// ─── helpers ─────────────────────────────────────────────────────────────────

const ok = (data: Record<string, unknown> = {}) => NextResponse.json({ ok: true, ...data });

export function fail(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json({ ok: false, error: error.code, message: error.message }, { status: error.status });
  }
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      { ok: false, error: "VALIDATION", message: error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  console.error("[api/auth]", error);
  return NextResponse.json({ ok: false, error: "INTERNAL", message: "An unexpected error occurred." }, { status: 500 });
}

const registerSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  businessName: z.string().min(2, "Enter your business or organization name"),
  businessType: z.string().default("SME"),
  country: z.string().default("Kenya"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// ─── GET /api/auth/me ────────────────────────────────────────────────────────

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

// ─── POST /api/auth/login ─────────────────────────────────────────────────────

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

// ─── POST /api/auth/register ──────────────────────────────────────────────────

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

// ─── POST /api/auth/logout ────────────────────────────────────────────────────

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

// ─── POST /api/auth/exit-sandbox ─────────────────────────────────────────────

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
    const { action } = await params;
    const path = action.join("/");
    if (path === "me") return await me();
    throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    const { action } = await params;
    const path = action.join("/");
    switch (path) {
      case "login":
        return await login(req);
      case "register":
        return await register(req);
      case "logout":
        return await logout();
      case "exit-sandbox":
        return await exitSandbox();
      default:
        throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
    }
  } catch (e) {
    return fail(e);
  }
}
