// ─── HTTP plumbing: envelopes, request IDs, origin checks ───────────────────
// Implements the platform API standards (Master Blueprint §9 / §10):
//   • uniform response envelopes with stable error codes,
//   • per-request correlation IDs ("request IDs") surfaced on every response,
//   • CSRF defense-in-depth via origin verification on state-changing calls.

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { HttpError } from "./auth";

export const RELEASE_ID = process.env.RELEASE_ID ?? "unified-1.0.0";
export const REQUEST_ID_HEADER = "x-request-id";

/** Uniform success envelope. API responses are private and never cached. */
export function ok(data: Record<string, unknown> = {}): NextResponse {
  const res = NextResponse.json({ ok: true, ...data });
  res.headers.set("cache-control", "no-store");
  return res;
}

/** Reads the correlation id stamped by src/proxy.ts (or derives a fresh one). */
export function requestId(req: NextRequest): string {
  const existing = req.headers.get(REQUEST_ID_HEADER);
  if (existing && existing.length > 0 && existing.length <= 128) return existing;
  return crypto.randomUUID();
}

/** Central error envelope: HttpError → its status; ZodError → 400 VALIDATION; anything else → 500. */
export function fail(error: unknown, req?: NextRequest): NextResponse {
  const id = req ? requestId(req) : undefined;
  const headers: Record<string, string> = { "cache-control": "no-store" };
  if (id) headers[REQUEST_ID_HEADER] = id;
  if (error instanceof HttpError) {
    if (error.retryAfterSec) headers["retry-after"] = String(error.retryAfterSec);
    return NextResponse.json(
      { ok: false, error: error.code, message: error.message, ...(id ? { requestId: id } : {}) },
      { status: error.status, headers }
    );
  }
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      {
        ok: false,
        error: "VALIDATION",
        message: error.issues[0]?.message ?? "Invalid input",
        ...(id ? { requestId: id } : {}),
      },
      { status: 400, headers }
    );
  }
  if (id) console.error(`[api] requestId=${id}`);
  console.error("[api]", error);
  return NextResponse.json(
    { ok: false, error: "INTERNAL", message: "An unexpected error occurred.", ...(id ? { requestId: id } : {}) },
    { status: 500, headers }
  );
}

/** Client IP as seen behind the gateway proxy (Caddy locally, Dokploy Traefik in production). */
export function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/**
 * CSRF defense-in-depth (OWASP ASVS V5): reject cross-site state-changing calls.
 *
 * Two layers, in order of authority:
 *   1. Sec-Fetch-Site — the browser's own attestation of the request's site
 *      relationship (Fetch Metadata; scripts cannot forge it). Checked first
 *      because it survives edge proxies that REWRITE the Host header (preview
 *      gateways do exactly that), which silently defeats host comparison.
 *   2. Host comparison — legacy fallback for browsers predating Fetch
 *      Metadata: the Origin host must match the serving/forwarded host chain.
 * Session cookies are already SameSite=Lax; this rejects any residual
 * cross-site form post. Non-browser clients without an Origin header are
 * unaffected.
 */
export function assertSameOrigin(req: NextRequest): void {
  const origin = req.headers.get("origin");
  if (!origin) return;

  const site = req.headers.get("sec-fetch-site");
  if (site) {
    // same-origin / same-site / none are non-attacker relationships;
    // anything else (cross-site, or an unrecognized value) is rejected.
    if (site === "same-origin" || site === "same-site" || site === "none") return;
    throw new HttpError(403, "ORIGIN_FORBIDDEN", "Cross-site requests are not allowed.");
  }

  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    throw new HttpError(403, "ORIGIN_FORBIDDEN", "Invalid request origin.");
  }
  const allowed = new Set<string>();
  for (const h of [req.headers.get("x-forwarded-host"), req.headers.get("host")]) {
    if (h) for (const part of h.split(",")) allowed.add(part.trim());
  }
  if (!allowed.has(host)) {
    throw new HttpError(403, "ORIGIN_FORBIDDEN", "Cross-site requests are not allowed.");
  }
}
