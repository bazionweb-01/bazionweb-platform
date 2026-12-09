import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { HttpError } from "@/server/auth";
import { assertSameOrigin, ok, fail } from "@/server/http";
import { enforceRateLimit, RL } from "@/server/rate-limit";
import { leadSchema, newsletterSchema } from "@/server/schemas";

// ─── GET /api/v1/public/catalog — offerings + plans + solutions ─────────────

async function catalog() {
  const [offerings, plans] = await Promise.all([
    db.offering.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.plan.findMany({ where: { active: true }, orderBy: [{ family: "asc" }, { priceMonthly: "asc" }] }),
  ]);
  return ok({
    offerings: offerings.map((o) => ({ ...o, features: JSON.parse(o.features) })),
    plans,
    solutions: [
      { id: "sme-website", name: "SME Website", tagline: "Launch a fast, professional business website with lead capture.", icon: "Globe", modules: ["website-content", "forms-leads", "media-storage", "analytics"] },
      { id: "ecommerce", name: "Online Store", tagline: "Sell online with M-Pesa checkout, inventory and orders.", icon: "ShoppingBag", modules: ["commerce", "forms-leads", "media-storage", "analytics"] },
      { id: "church-ministry", name: "Church Ministry", tagline: "Church site plus members, attendance, giving and groups.", icon: "Church", modules: ["church-ministry", "website-content", "media-storage", "analytics"] },
      { id: "education-records", name: "School & Institute", tagline: "Branded school portal, admissions, students and records.", icon: "GraduationCap", modules: ["education-ums", "website-content", "forms-leads"] },
      { id: "professional-services", name: "Professional Services", tagline: "Consultancy or agency site with bookings and client areas.", icon: "Briefcase", modules: ["website-content", "forms-leads", "contacts-crm", "support-desk"] },
      { id: "ngo-membership", name: "NGO & Membership", tagline: "Membership portal, programs, contributions and reporting.", icon: "HeartHandshake", modules: ["website-content", "forms-leads", "contacts-crm", "analytics"] },
    ],
  });
}

// ─── POST /api/v1/public/leads — contact / quote requests ───────────────────

async function createLead(req: NextRequest) {
  const body = leadSchema.parse(await req.json());
  const lead = await db.lead.create({
    data: {
      name: body.name,
      email: body.email.toLowerCase(),
      company: body.company ?? null,
      phone: body.phone ?? null,
      country: body.country,
      serviceInterest: body.serviceInterest,
      budgetKes: body.budgetKes ?? null,
      message: body.message,
      source: body.source,
    },
  });
  return ok({ id: lead.id, reference: `LEAD-${lead.id.slice(0, 8).toUpperCase()}` });
}

// ─── POST /api/v1/public/newsletter — The Build subscription ────────────────
// Stored as a Lead (source=newsletter) so subscribers surface in the admin
// sales pipeline; idempotent for repeat signups at the same address.

async function subscribeNewsletter(req: NextRequest) {
  const { email } = newsletterSchema.parse(await req.json());
  const normalized = email.toLowerCase();
  const existing = await db.lead.findFirst({
    where: { email: normalized, source: "newsletter" },
  });
  if (existing) return ok({ already: true });
  const lead = await db.lead.create({
    data: {
      name: "Newsletter subscriber",
      email: normalized,
      serviceInterest: "NEWSLETTER",
      message: "Subscribed from the site footer form.",
      source: "newsletter",
    },
  });
  return ok({ reference: `LEAD-${lead.id.slice(0, 8).toUpperCase()}` });
}

// ─── dispatch ────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    const { action } = await params;
    const path = action.join("/");
    if (path === "catalog") {
      enforceRateLimit(req, "public:catalog", RL.catalog);
      return await catalog();
    }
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
    if (path === "leads") {
      enforceRateLimit(req, "public:leads", RL.leads);
      return await createLead(req);
    }
    if (path === "newsletter") {
      enforceRateLimit(req, "public:newsletter", RL.newsletter);
      return await subscribeNewsletter(req);
    }
    throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
  } catch (e) {
    return fail(e, req);
  }
}
