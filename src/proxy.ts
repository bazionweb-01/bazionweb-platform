// ─── Proxy (Next 16 successor of middleware) ───────────────────────────────
// Stamps every API request with a correlation ID (Master Blueprint §9:
// "request IDs"). The id is forwarded to handlers via the request headers
// (included in error envelopes by src/server/http.ts) and echoed on the
// response so a single id traces one request end-to-end.

import { NextRequest, NextResponse } from "next/server";

const REQUEST_ID_HEADER = "x-request-id";

export default function proxy(req: NextRequest) {
  const existing = req.headers.get(REQUEST_ID_HEADER);
  const id = existing && existing.length > 0 && existing.length <= 128 ? existing : crypto.randomUUID();

  // Forward to the route handlers (fail() reads this for the error envelope).
  const headers = new Headers(req.headers);
  headers.set(REQUEST_ID_HEADER, id);
  const res = NextResponse.next({ request: { headers } });

  // Echo back to the client on every response.
  res.headers.set(REQUEST_ID_HEADER, id);
  return res;
}

export const config = {
  matcher: ["/api/:path*"],
};
