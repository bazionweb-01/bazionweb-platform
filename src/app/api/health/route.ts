// ─── GET /api/health — liveness/readiness probe ────────────────────────────
// Used by the Dockerfile HEALTHCHECK, docker-compose healthcheck and the
// CI/CD release smoke checks (CI_CD_and_Release_Reference §7 step 9).
// Unversioned on purpose: infrastructure probes must not churn with API
// revisions (same convention as /api/v1 being the versioned API base).

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { RELEASE_ID } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  let dbOk = false;
  try {
    await db.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch {
    dbOk = false;
  }
  const body = {
    ok: dbOk,
    status: dbOk ? "healthy" : "degraded",
    release: RELEASE_ID,
    checks: { database: dbOk ? "up" : "down" },
    uptimeSec: Math.round(process.uptime()),
    tookMs: Date.now() - startedAt,
    timestamp: new Date().toISOString(),
  };
  return NextResponse.json(body, {
    status: dbOk ? 200 : 503,
    headers: { "cache-control": "no-store" },
  });
}
