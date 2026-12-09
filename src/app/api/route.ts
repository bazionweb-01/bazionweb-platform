// ─── GET /api — API discovery index ────────────────────────────────────────
// Replaces the old hello-world stub: tells clients where the versioned API
// (Master Blueprint §9: "API prefix /v1"), health probe and OpenAPI document
// live, so integrators never have to guess endpoint URLs.

import { NextResponse } from "next/server";
import { RELEASE_ID } from "@/server/http";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "Bazion Unified Platform API",
      release: RELEASE_ID,
      apiBase: "/api/v1",
      endpoints: {
        health: "/api/health",
        openapi: "/api/v1/openapi",
        auth: "/api/v1/auth/{me,login,register,logout,exit-sandbox}",
        public: "/api/v1/public/{catalog,leads,newsletter}",
        client: "/api/v1/client/{overview,billing,projects,hosting,support,team,vault,site,account}",
        admin: "/api/v1/admin/{overview,tenants,leads,billing,users,projects,hosting,support,diagnostics,provisioning,audit,settings}",
      },
    },
    { headers: { "cache-control": "no-store" } }
  );
}
