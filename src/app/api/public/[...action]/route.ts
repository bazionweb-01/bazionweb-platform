import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { HttpError } from "@/server/auth";
import { fail } from "@/app/api/auth/[...action]/route";

const ok = (data: Record<string, unknown> = {}) => NextResponse.json({ ok: true, ...data });

// ─── GET /api/public/catalog — offerings + plans + solutions ────────────────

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

// ─── POST /api/public/leads — contact / quote requests ──────────────────────

const leadSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  company: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  country: z.string().default("Kenya"),
  serviceInterest: z.string().min(2, "Select a service"),
  budgetKes: z.number().optional().nullable(),
  message: z.string().min(10, "Tell us a little more (min 10 characters)"),
  source: z.string().default("web"),
});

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

// ─── dispatch ────────────────────────────────────────────────────────────────

export async function GET(_req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    const { action } = await params;
    const path = action.join("/");
    if (path === "catalog") return await catalog();
    throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  try {
    const { action } = await params;
    const path = action.join("/");
    if (path === "leads") return await createLead(req);
    throw new HttpError(404, "NOT_FOUND", "Unknown endpoint.");
  } catch (e) {
    return fail(e);
  }
}
