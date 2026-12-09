import { createHash, randomBytes, scryptSync, timingSafeEqual, createCipheriv, createDecipheriv } from "crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import type { Session, User, Tenant, TenantMember } from "@prisma/client";

// ─── Passwords (scrypt) ──────────────────────────────────────────────────────

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

// ─── Sessions ────────────────────────────────────────────────────────────────

export const SESSION_COOKIE = "bz_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const SANDBOX_TTL_MS = 1000 * 60 * 30; // 30 minutes for impersonation sandbox

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(
  userId: string,
  opts: { sandbox?: boolean; impersonatedBy?: string; userAgent?: string; ip?: string } = {}
): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const ttl = opts.sandbox ? SANDBOX_TTL_MS : SESSION_TTL_MS;
  await db.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      sandbox: opts.sandbox ?? false,
      impersonatedBy: opts.impersonatedBy ?? null,
      userAgent: opts.userAgent ?? null,
      ip: opts.ip ?? null,
      expiresAt: new Date(Date.now() + ttl),
    },
  });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(ttl / 1000),
  });
  return token;
}

export type SessionContext = {
  user: User;
  session: Session;
};

export async function getSessionContext(): Promise<SessionContext | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session) return null;
  if (session.revokedAt || session.expiresAt < new Date()) return null;
  return { user: session.user, session };
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.session.updateMany({
      where: { tokenHash: hashToken(token) },
      data: { revokedAt: new Date() },
    });
  }
  jar.delete(SESSION_COOKIE);
}

// ─── Guards ──────────────────────────────────────────────────────────────────

export class HttpError extends Error {
  status: number;
  code: string;
  /** Present on 429 responses so the error envelope can emit Retry-After. */
  retryAfterSec?: number;
  constructor(status: number, code: string, message: string, retryAfterSec?: number) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryAfterSec = retryAfterSec;
  }
}

export function requireUser(ctx: SessionContext | null): SessionContext {
  if (!ctx) throw new HttpError(401, "UNAUTHENTICATED", "Please sign in to continue.");
  return ctx;
}

export function requirePlatformRole(ctx: SessionContext | null, roles: string[]): SessionContext {
  const authed = requireUser(ctx);
  if (!roles.includes(authed.user.role)) {
    throw new HttpError(403, "FORBIDDEN", "You do not have permission to perform this action.");
  }
  return authed;
}

export type TenantContext = {
  user: User;
  session: Session;
  tenant: Tenant;
  membership: TenantMember;
  otherTenants: { tenant: Tenant; role: string }[];
};

/**
 * Resolves the caller's active tenant (Master Blueprint §6.1 request sequence:
 * a request-supplied tenant id is a *selector* — current membership is always
 * verified server-side, and an invalid selector fails closed instead of
 * silently falling back to another workspace).
 */
export async function resolveTenantContext(
  ctx: SessionContext | null,
  requestedTenantId?: string
): Promise<TenantContext> {
  const c = requireUser(ctx);
  const memberships = await db.tenantMember.findMany({
    where: { userId: c.user.id },
    include: { tenant: true },
  });
  if (memberships.length === 0) {
    throw new HttpError(403, "NO_TENANT", "Your account is not a member of any workspace yet.");
  }
  let membership: (typeof memberships)[number] | undefined;
  if (requestedTenantId) {
    membership = memberships.find((m) => m.tenantId === requestedTenantId);
    if (!membership) {
      throw new HttpError(403, "FORBIDDEN", "You are not a member of the requested workspace.");
    }
  } else {
    membership = memberships.find((m) => m.tenant.status === "ACTIVE") ?? memberships[0];
  }
  return {
    user: c.user,
    session: c.session,
    tenant: membership.tenant,
    membership,
    otherTenants: memberships
      .filter((m) => m.tenantId !== membership!.tenantId)
      .map((m) => ({ tenant: m.tenant, role: m.role })),
  };
}

/** Enforces the read-only impersonation sandbox: platform staff viewing as a client can never mutate. */
export function assertNotSandbox(ctx: { session: Session }): void {
  if (ctx.session.sandbox) {
    throw new HttpError(
      403,
      "SANDBOX_READ_ONLY",
      "Impersonation sandbox is read-only. Exit the sandbox to make changes."
    );
  }
}

export function requireTenantRole(tc: TenantContext, roles: string[]): void {
  if (!roles.includes(tc.membership.role)) {
    throw new HttpError(403, "FORBIDDEN", "Your workspace role does not allow this action.");
  }
}

/** Rejects mutations against suspended/closed tenants. */
export function assertTenantActive(tenant: Tenant): void {
  if (tenant.status === "SUSPENDED") {
    throw new HttpError(403, "TENANT_SUSPENDED", "This workspace is suspended. Settle outstanding invoices to restore service.");
  }
  if (tenant.status === "CLOSED") {
    throw new HttpError(403, "TENANT_CLOSED", "This workspace has been closed.");
  }
}

// ─── Audit trail ─────────────────────────────────────────────────────────────

export async function audit(params: {
  userId?: string | null;
  tenantId?: string | null;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  description: string;
  metadata?: Record<string, unknown>;
  ip?: string | null;
}): Promise<void> {
  await db.auditLog.create({
    data: {
      userId: params.userId ?? null,
      tenantId: params.tenantId ?? null,
      actorName: params.actorName,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId ?? null,
      description: params.description,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      ip: params.ip ?? null,
    },
  });
}

// ─── Vault encryption (AES-256-GCM) ────────────────────────────────────────
// Secrets must not live in the repository (Master Blueprint §14 gate: “no
// committed secret”). The key is resolved lazily so production refuses to run
// without an explicit VAULT_ENCRYPTION_KEY instead of silently encrypting
// everything with a guessable development constant.

const VAULT_DEV_KEY_WARNING =
  "[vault] VAULT_ENCRYPTION_KEY not set — using the development-only key. " +
  "Set a real key (openssl rand -hex 32) before production.";

let vaultKeyCache: Buffer | null = null;

function vaultKey(): Buffer {
  if (vaultKeyCache) return vaultKeyCache;
  const raw = process.env.VAULT_ENCRYPTION_KEY;
  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      throw new HttpError(
        500,
        "VAULT_KEY_MISSING",
        "VAULT_ENCRYPTION_KEY is required in production. Set it and restart the server."
      );
    }
    console.warn(VAULT_DEV_KEY_WARNING);
  }
  vaultKeyCache = createHash("sha256").update(raw ?? "bazion-unified-vault-dev-key").digest();
  return vaultKeyCache;
}

export function encryptSecret(plaintext: string): { encryptedValue: string; iv: string; authTag: string } {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", vaultKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return {
    encryptedValue: encrypted.toString("hex"),
    iv: iv.toString("hex"),
    authTag: cipher.getAuthTag().toString("hex"),
  };
}

export function decryptSecret(encryptedValue: string, iv: string, authTag: string): string {
  const decipher = createDecipheriv("aes-256-gcm", vaultKey(), Buffer.from(iv, "hex"));
  decipher.setAuthTag(Buffer.from(authTag, "hex"));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedValue, "hex")),
    decipher.final(),
  ]).toString("utf8");
}

export function maskSecret(value: string): string {
  if (value.length <= 4) return "••••";
  return `${"•".repeat(Math.max(4, value.length - 3))}${value.slice(-3)}`;
}
