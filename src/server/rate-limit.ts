// ─── Rate limiting (Master Blueprint §10: "rate limits/quotas") ────────────
// In-memory sliding-window limiter, keyed by client IP per endpoint group.
// The platform's documented cache model is single-instance local memory;
// a shared store (e.g. Valkey) is only justified when running multiple
// app instances (Blueprint §12: add services only on measured need).

import { NextRequest } from "next/server";
import { HttpError } from "./auth";
import { clientIp } from "./http";

export type RateRule = { limit: number; windowMs: number };

/** Presets — tune via env if abuse patterns emerge. */
export const RL = {
  /** Public form submissions */
  leads: { limit: 5, windowMs: 60_000 },
  newsletter: { limit: 3, windowMs: 60_000 },
  /** Authentication (login/register brute-force damping) */
  login: { limit: 10, windowMs: 60_000 },
  register: { limit: 5, windowMs: 60_000 },
  logout: { limit: 10, windowMs: 60_000 },
  /** Authenticated reads (dashboards fetch on view mount) */
  read: { limit: 120, windowMs: 60_000 },
  /** Authenticated writes */
  write: { limit: 60, windowMs: 60_000 },
  /** Monitoring endpoint */
  health: { limit: 60, windowMs: 60_000 },
  /** Public catalog (one fetch per visitor, cached client-side) */
  catalog: { limit: 60, windowMs: 60_000 },
} satisfies Record<string, RateRule>;

const hits = new Map<string, number[]>();
let lastSweep = 0;

/** Bounds memory: drops keys whose windows are fully expired (runs ≤1/min). */
function sweep(now: number, windowMs: number): void {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, arr] of hits) {
    const alive = arr.filter((t) => t > now - windowMs);
    if (alive.length === 0) hits.delete(key);
    else if (alive.length !== arr.length) hits.set(key, alive);
  }
}

export function enforceRateLimit(req: NextRequest, name: string, rule: RateRule): void {
  const key = `${name}:${clientIp(req)}`;
  const now = Date.now();
  const windowStart = now - rule.windowMs;
  const arr = (hits.get(key) ?? []).filter((t) => t > windowStart);
  if (arr.length >= rule.limit) {
    const retryAfterSec = Math.ceil((arr[0] + rule.windowMs - now) / 1000);
    throw new HttpError(
      429,
      "RATE_LIMITED",
      `Too many requests. Please retry in ${retryAfterSec}s.`,
      retryAfterSec
    );
  }
  arr.push(now);
  hits.set(key, arr);
  sweep(now, rule.windowMs);
}
