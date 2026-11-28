// ─────────────────────────────────────────────────────────────────────────────
// THE single source of truth for the whole system's catalog + promises.
// Every consumer (6 site designs, wizard, admin, client dashboard) reads from
// here; the database is seeded FROM this module (prisma/seed.ts imports it),
// so code, DB and every rendered page can never contradict each other.
// One truth — e.g. migration is FREE everywhere, care plans are part of the
// required stack everywhere, prices live in exactly one list.
// ─────────────────────────────────────────────────────────────────────────────
import {
  Globe,
  ShoppingBag,
  Boxes,
  Server,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type BillingPeriod = "one-time" | "month" | "year" | "quote";

export interface CatalogOffering {
  code: string;
  name: string;
  family: string; // WEBSITE | ECOMMERCE | CUSTOM_SYSTEM | HOSTING | CARE | ADDON | DOMAIN
  tagline: string;
  description: string;
  features: string[];
  priceKes: number | null;
  priceUsd: number | null;
  billingPeriod: BillingPeriod;
  popular?: boolean;
}

export interface CatalogPlan {
  name: string;
  family: "HOSTING" | "CARE";
  tier: string;
  priceMonthly: number;
  priceAnnual: number;
  priceMonthlyKes: number;
  priceAnnualKes: number;
  uptimeSla: string;
  p1ResponseMinutes: number;
  p2ResponseMinutes: number;
  p3ResponseMinutes: number;
  maxBackupRetention: number;
  hasMaintenance: boolean;
  hasSecurityMgmt: boolean;
  hasPerformanceOpt: boolean;
  hasUnlimitedUpdates: boolean;
  hasDedicatedAM: boolean;
}

// ─── Brand ───────────────────────────────────────────────────────────────────

export const BRAND = {
  name: "Bazion Web",
  motto: "Build · Host n Grow",
  tagline: "Web Development | Hosting | Maintenance",
  email: "hello@bazionweb.com",
  phone: "+254 721 287 053",
  whatsapp: "254721287053",
  location: "Nairobi, Kenya",
  currency: "KES",
};

export const WHATSAPP_URL = `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(
  "Hi Bazion Web! I'd like to start a project."
)}`;

// ─── Formatting helpers ──────────────────────────────────────────────────────

export function formatKes(n: number): string {
  return `KES ${Math.round(n).toLocaleString("en-US")}`;
}

export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export function periodLabel(p?: BillingPeriod): string {
  switch (p) {
    case "month":
      return "/month";
    case "year":
      return "/year";
    case "quote":
      return "";
    default:
      return " one-time";
  }
}

/** "KES 29,500 one-time" · "Custom quote" · "Free" */
export function priceLabel(
  priceKes: number | null | undefined,
  period: BillingPeriod = "one-time",
  opts?: { usd?: number | null; compact?: boolean }
): string {
  if (priceKes === null || priceKes === undefined || period === "quote")
    return "Custom quote";
  if (priceKes === 0) return "Free";
  const base = formatKes(priceKes);
  const suffix = periodLabel(period);
  if (opts?.compact) return base;
  return suffix ? `${base}${suffix}` : base;
}

/** Minimum "from" price for a family (offerings + plans). */
export function familyFromPrice(
  family: string,
  offerings: CatalogOffering[],
  plans: CatalogPlan[]
): { price: number; period: BillingPeriod } | null {
  const os = offerings.filter(
    (o) => o.family === family && o.priceKes && o.priceKes > 0 && o.billingPeriod !== "quote"
  );
  const minO = os.length ? Math.min(...os.map((o) => o.priceKes!)) : Infinity;
  const ps = plans.filter((p) => p.family === family);
  const minP = ps.length ? Math.min(...ps.map((p) => p.priceMonthlyKes)) : Infinity;
  if (minO === Infinity && minP === Infinity) return null;
  return minO <= minP
    ? { price: minO, period: "one-time" }
    : { price: minP, period: "month" };
}

// ─── Fallback catalog (mirrors prisma/seed.ts — used if the API is unreachable) ──

export const FALLBACK_OFFERINGS: CatalogOffering[] = [
  // Websites
  { code: "website-existing", name: "Existing Site Takeover", family: "WEBSITE", tagline: "Free audit · no obligation", description: "Already have a site? We audit it, plan a zero-downtime migration and take over the care — for free.", features: ["Compatibility & DNS audit", "Zero-downtime migration plan", "SSL readiness check", "Free migration to our hosting", "No-obligation takeover quote", "24–48h typical switch"], priceKes: 0, priceUsd: 0, billingPeriod: "one-time" },
  { code: "website-launch", name: "Launch Website", family: "WEBSITE", tagline: "Get online fast", description: "For individuals, startups and small businesses getting online with a polished presence.", features: ["Up to 5 responsive pages", "Contact form + WhatsApp chat", "Google Maps & social links", "Basic technical SEO & meta tags", "SSL, analytics & CDN deploy", "1 revision round", "5–10 working days", "14-day defect warranty"], priceKes: 29500, priceUsd: 225, billingPeriod: "one-time" },
  { code: "website-business", name: "Business Website", family: "WEBSITE", tagline: "Most popular", description: "Recommended for most SMEs and organizations — a complete CMS-driven business website.", features: ["Up to 10 pages, custom design", "CMS with blog/news engine", "Advanced multi-field lead forms", "Technical SEO + Search Console", "Speed optimization & WebP pipeline", "Security hardening & backups", "1-on-1 admin training", "2 revision rounds", "10–18 working days", "30-day defect warranty"], priceKes: 59500, priceUsd: 455, billingPeriod: "one-time", popular: true },
  { code: "website-professional", name: "Professional Website", family: "WEBSITE", tagline: "Established organizations", description: "For established organizations requiring custom UI/UX and deeper integrations.", features: ["Up to 15 pages, bespoke UI/UX", "Multi-author CMS + live search", "Newsletter integration", "Schema.org structured data", "Conversion funnels & goal tracking", "Third-party API integrations", "Core Web Vitals tuning", "15–25 working days", "60-day warranty"], priceKes: 99500, priceUsd: 760, billingPeriod: "one-time" },
  { code: "website-corporate", name: "Corporate & Enterprise", family: "WEBSITE", tagline: "Enterprise architecture", description: "Large-scale sites with document vaults, integrations and security operations.", features: ["Discovery & requirements spec", "Custom front/back-end applications", "Headless CMS & document vault", "Integration hub & API gateway", "OWASP audit + staging QA", "Staff training workshops", "Dedicated PM & sign-offs", "90-day SLA"], priceKes: 195000, priceUsd: 1490, billingPeriod: "quote" },
  { code: "website-admin-hub", name: "Admin Media Hub (Retrofit)", family: "WEBSITE", tagline: "Client autonomy", description: "Bolt a branded admin & media hub onto your existing site — edit content yourself.", features: ["Banner/hero CTA editor", "Drag-and-drop media & galleries", "PDF/menus/downloads hub", "Announcement bar toggle", "Branded to your identity", "Video walkthrough included"], priceKes: 45000, priceUsd: 349, billingPeriod: "one-time" },
  // E-commerce
  { code: "ecommerce-starter", name: "Store Launch", family: "ECOMMERCE", tagline: "Start selling", description: "A focused online store with M-Pesa checkout and essential catalog.", features: ["Up to 50 products & categories", "M-Pesa STK checkout + cards", "Customer accounts & order tracking", "Order email/SMS alerts", "Basic delivery zones", "Store training", "2–3 weeks", "30-day warranty"], priceKes: 110000, priceUsd: 840, billingPeriod: "one-time" },
  { code: "ecommerce-business", name: "Store Growth", family: "ECOMMERCE", tagline: "Recommended for retail", description: "Inventory, promotions and SEO for growing retailers.", features: ["Unlimited products & variants", "Inventory & low-stock alerts", "M-Pesa STK + cards + PayPal", "Coupons & promo engine", "Dynamic shipping by location/weight", "Automated tax & VAT invoices", "Abandoned-cart recovery", "GA4 + Pixel", "3–5 weeks", "60-day warranty"], priceKes: 195000, priceUsd: 1490, billingPeriod: "one-time", popular: true },
  { code: "ecommerce-enterprise", name: "Store Scale", family: "ECOMMERCE", tagline: "High-volume & B2B", description: "Multi-channel commerce with integrations and subscriptions.", features: ["B2B price tiers & credit terms", "Multi-gateway & multi-currency", "Courier & ERP integrations", "Subscriptions & membership", "Segmentation & automation", "Multi-admin RBAC & audit", "Dedicated team & custom SLA"], priceKes: 350000, priceUsd: 2675, billingPeriod: "quote" },
  // Custom systems
  { code: "custom-blueprint", name: "Discovery & Technical Blueprint", family: "CUSTOM_SYSTEM", tagline: "Phase 01 — 100% credited", description: "De-risk your project: requirements, wireframes, data model and a fixed quote — fully credited to the build.", features: ["Requirements & scope spec (SRS)", "Clickable Figma wireframes", "ERD & API contracts", "Itemized fixed quote", "100% credited on contract", "1–2 weeks"], priceKes: 35000, priceUsd: 265, billingPeriod: "one-time" },
  { code: "custom-portal", name: "Client Portals & API Gateways", family: "CUSTOM_SYSTEM", tagline: "Tier 1 systems", description: "Authenticated client areas, member portals and secure API gateways.", features: ["Secure auth + MFA + SSO options", "Role-based access control", "Document vault & billing history", "REST/GraphQL APIs", "Audit logging", "4–6 weeks · 60-day warranty"], priceKes: 185000, priceUsd: 1410, billingPeriod: "quote" },
  { code: "custom-institutional", name: "Institutional Systems (School · Church · NGO · CRM)", family: "CUSTOM_SYSTEM", tagline: "Tier 2 systems", description: "School portals, church management, NGO member systems and CRMs — with M-Pesa ledgers built in.", features: ["Admissions/members & records", "Fee ledger with M-Pesa Paybill matching", "Bulk SMS & email engagement", "Grades & report cards (PDF)", "Donor/member CRM & reporting", "Multi-tenant architecture", "6–12 weeks · 90-day warranty"], priceKes: 380000, priceUsd: 2900, billingPeriod: "quote", popular: true },
  { code: "custom-platform", name: "SaaS & Enterprise Platforms", family: "CUSTOM_SYSTEM", tagline: "Tier 3 systems", description: "Multi-tenant SaaS, subscription billing engines and enterprise platforms with observability.", features: ["Multi-tenant SaaS architecture", "Subscription billing engine", "Marketplace & integration hub", "Observability & high availability", "Compliance & security reviews", "Dedicated engineering sprints"], priceKes: 850000, priceUsd: 6500, billingPeriod: "quote" },
  // Add-ons — content & pages
  { code: "addon-page", name: "Additional Page", family: "ADDON", tagline: "Fully designed responsive page, SEO-ready", description: "Extra pages added to any build, post-launch.", features: ["Design + copy layout", "SEO-ready", "2-day turnaround"], priceKes: 4500, priceUsd: 34, billingPeriod: "one-time" },
  { code: "addon-landing", name: "Standalone Landing Page / Funnel", family: "ADDON", tagline: "High-conversion marketing page", description: "Campaign pages built to convert.", features: ["Conversion-engineered structure", "Lead capture form", "A/B variant option"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time" },
  { code: "addon-blog", name: "Blog / News Engine", family: "ADDON", tagline: "Categories, authors, search & sharing", description: "Publish like a pro.", features: ["Article CMS", "Categories, tags & authors", "Social sharing & search"], priceKes: 7500, priceUsd: 58, billingPeriod: "one-time" },
  { code: "addon-form", name: "Advanced Form / Survey", family: "ADDON", tagline: "Multi-step logic, file uploads", description: "Capture exactly what you need.", features: ["Conditional logic", "File uploads", "CRM webhook"], priceKes: 5000, priceUsd: 38, billingPeriod: "one-time" },
  { code: "addon-search", name: "Instant Live Search", family: "ADDON", tagline: "Site-wide indexing, typo tolerance", description: "Find anything, fast.", features: ["Site-wide index", "Typo tolerance", "Result previews"], priceKes: 7500, priceUsd: 58, billingPeriod: "one-time" },
  { code: "addon-docs", name: "Document Download Hub", family: "ADDON", tagline: "Filterable PDF archive", description: "Menus, reports, sermons, brochures.", features: ["Categorized library", "Search & filters", "Access control option"], priceKes: 6000, priceUsd: 46, billingPeriod: "one-time" },
  { code: "addon-multilingual", name: "Multilingual Support", family: "ADDON", tagline: "EN · SW · FR with locale routing", description: "Serve every audience in their language.", features: ["Locale routing /en /sw /fr", "Language switcher", "Translated UI chrome"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time" },
  // Add-ons — payments & integrations
  { code: "addon-mpesa", name: "M-Pesa Daraja Integration", family: "ADDON", tagline: "STK Push checkout, auto-reconciliation", description: "M-Pesa STK Push checkout with callbacks and reconciliation.", features: ["STK Push checkout", "Callback handling & verification", "Payment reconciliation ledger"], priceKes: 18500, priceUsd: 142, billingPeriod: "one-time", popular: true },
  { code: "addon-card-gateway", name: "Card Payment Gateway", family: "ADDON", tagline: "Visa · Mastercard · PayPal setup", description: "Accept international cards.", features: ["Stripe/PesaPal setup", "Test + live verification", "Reconciliation view"], priceKes: 10000, priceUsd: 77, billingPeriod: "one-time" },
  { code: "addon-booking", name: "Booking & Scheduling", family: "ADDON", tagline: "Service calendar with reminders", description: "Appointments that respect your time.", features: ["Service calendar", "Email/SMS reminders", "Calendar sync"], priceKes: 16500, priceUsd: 126, billingPeriod: "one-time" },
  { code: "addon-newsletter", name: "Newsletter & Email Setup", family: "ADDON", tagline: "Mailchimp/Brevo, branded template", description: "Own your audience.", features: ["Subscriber lists & consent", "Branded template + welcome email", "Delivery analytics"], priceKes: 11500, priceUsd: 88, billingPeriod: "one-time" },
  { code: "addon-chat", name: "Live Chat & WhatsApp Automation", family: "ADDON", tagline: "Widget on every page", description: "Never miss a lead.", features: ["On-site widget", "FAQ bot flows", "WhatsApp handoff"], priceKes: 6500, priceUsd: 50, billingPeriod: "one-time" },
  { code: "addon-analytics", name: "GA4, Tag Manager & Pixel", family: "ADDON", tagline: "GA4 + GTM + Meta Pixel", description: "Measure what matters.", features: ["GA4 + GTM setup", "Meta Pixel + events", "Conversion dashboards"], priceKes: 6500, priceUsd: 50, billingPeriod: "one-time" },
  { code: "addon-sms", name: "Branded SMS & Sender ID", family: "ADDON", tagline: "Telco-verified sender ID + credits", description: "Your name on every message.", features: ["Alphanumeric sender ID (CAK-compliant)", "Africa's Talking/Twilio gateway", "Automated triggers", "500 starter SMS credits"], priceKes: 18500, priceUsd: 142, billingPeriod: "one-time" },
  { code: "addon-sso", name: "SSO Authentication", family: "ADDON", tagline: "Google & Microsoft single sign-on", description: "One login for your whole team.", features: ["OIDC/SAML integration", "Just-in-time provisioning", "Group mapping"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time" },
  { code: "addon-rbac", name: "Enterprise RBAC Matrix", family: "ADDON", tagline: "Granular roles & approvals", description: "Control who can do what.", features: ["Custom roles & permissions", "Approval workflows", "Full audit trail"], priceKes: 20000, priceUsd: 153, billingPeriod: "one-time" },
  { code: "addon-pdf", name: "Automated PDF Engine", family: "ADDON", tagline: "Branded invoices & certificates", description: "Paperwork that fills itself.", features: ["Branded templates", "Bulk generation", "Email delivery"], priceKes: 18000, priceUsd: 137, billingPeriod: "one-time" },
  // Add-ons — commerce extras
  { code: "addon-coupons", name: "Coupons & Discount Engine", family: "ADDON", tagline: "Codes with usage limits", description: "Promotions that convert.", features: ["Code generator & rules", "Usage limits & schedules", "Performance report"], priceKes: 6000, priceUsd: 46, billingPeriod: "one-time" },
  { code: "addon-inventory", name: "Inventory & Stock Alerts", family: "ADDON", tagline: "Variant-level tracking", description: "Never oversell.", features: ["Low-stock alerts", "Variant-level tracking", "CSV export"], priceKes: 12000, priceUsd: 92, billingPeriod: "one-time" },
  { code: "addon-shipping", name: "Tiered Shipping Matrix", family: "ADDON", tagline: "Zone & weight-based rates", description: "Charge the right delivery price.", features: ["Zone-based pricing", "Weight rules", "Courier API hooks"], priceKes: 7500, priceUsd: 58, billingPeriod: "one-time" },
  { code: "addon-invoicing", name: "Automated PDF Tax Invoicing", family: "ADDON", tagline: "KRA-ready invoices", description: "VAT-compliant paperwork.", features: ["VAT-compliant templates", "Sequential numbering", "Auto-email on payment"], priceKes: 6000, priceUsd: 46, billingPeriod: "one-time" },
  { code: "addon-products", name: "Product Upload (per 25)", family: "ADDON", tagline: "Images, descriptions & QA", description: "We load your catalog.", features: ["Images + descriptions", "Categories & variants", "QA pass"], priceKes: 5000, priceUsd: 38, billingPeriod: "one-time" },
  // Add-ons — SEO, content & brand
  { code: "addon-seo-launch", name: "Advanced SEO Foundation", family: "ADDON", tagline: "Keyword research, schema & audit", description: "Rank-ready from day one.", features: ["Keyword & competitor research", "Schema & rich results", "Canonical audit + Search Console"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time", popular: true },
  { code: "addon-seo-growth", name: "SEO Retainer — Growth", family: "ADDON", tagline: "8 keywords, monthly rank report", description: "Climb steadily.", features: ["8 target keywords", "On-page optimization", "Monthly rank report"], priceKes: 15000, priceUsd: 115, billingPeriod: "month" },
  { code: "addon-seo-authority", name: "SEO Retainer — Authority", family: "ADDON", tagline: "20 keywords, content & links", description: "Own the SERP.", features: ["20 target keywords", "Content briefs & link building", "Competitor tracking"], priceKes: 30000, priceUsd: 229, billingPeriod: "month" },
  { code: "addon-copy", name: "Professional Copywriting (per page)", family: "ADDON", tagline: "Persuasive, SEO-aware copy", description: "Words that sell.", features: ["Persuasive copy", "SEO keywords woven in", "2 revisions"], priceKes: 3500, priceUsd: 27, billingPeriod: "one-time" },
  { code: "addon-logo", name: "Logo & Brand Kit", family: "ADDON", tagline: "3 concepts + favicon pack", description: "Mark your identity.", features: ["3 concepts + 2 refinement rounds", "Full color + mono variants", "Favicon & social pack"], priceKes: 12000, priceUsd: 92, billingPeriod: "one-time" },
  { code: "addon-brand", name: "Full Brand Identity System", family: "ADDON", tagline: "Logo suite, type, colors, guidelines", description: "Beyond the logo.", features: ["Logo suite + typography", "Color system & stationery", "Brand guidelines PDF"], priceKes: 32000, priceUsd: 245, billingPeriod: "one-time" },
  // Add-ons — operations & support
  // NOTE: there is deliberately NO paid "Website Migration" add-on. Migration
  // to Bazion hosting is always free — one promise, everywhere (see POLICIES).
  { code: "addon-security", name: "Security Audit & Hardening", family: "ADDON", tagline: "OWASP Top 10 scan, malware cleanup", description: "Lock it down.", features: ["Vulnerability scan + fixes", "Malware cleanup", "CSP/HSTS headers"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time" },
  { code: "addon-speed", name: "Core Web Vitals Speed Pass", family: "ADDON", tagline: "Lighthouse 90+ benchmarks", description: "Fast sites rank and sell.", features: ["Image & script optimization", "Caching + CDN tuning", "Before/after benchmarks"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time" },
  { code: "addon-rescue", name: "Emergency Site Rescue", family: "ADDON", tagline: "Under 4h triage", description: "When it's on fire, call us.", features: ["Malware/hack recovery", "Outage restoration", "Root-cause report"], priceKes: 20000, priceUsd: 153, billingPeriod: "quote" },
  { code: "addon-waf", name: "Cloudflare WAF Rule Set", family: "ADDON", tagline: "Firewall, bot & rate-limit rules", description: "Shield your site.", features: ["Bot & spam rules", "Rate limiting", "Monthly threat report"], priceKes: 10000, priceUsd: 77, billingPeriod: "one-time" },
  { code: "addon-dbopt", name: "Database Optimization", family: "ADDON", tagline: "Index & query tuning", description: "Faster every query.", features: ["Index & query tuning", "Slow-query elimination", "Health dashboard"], priceKes: 12000, priceUsd: 92, billingPeriod: "one-time" },
  { code: "addon-staging", name: "Dedicated Staging Environment", family: "ADDON", tagline: "1:1 production clone", description: "Test safely, always.", features: ["1:1 production clone", "One-click sync", "Git deploy hooks"], priceKes: 10000, priceUsd: 77, billingPeriod: "year" },
  { code: "addon-hours", name: "Engineering Support (per hour)", family: "ADDON", tagline: "No contract — priority queue", description: "Help by the hour.", features: ["Any change or fix", "Priority queue", "Roll-over 90 days"], priceKes: 2800, priceUsd: 21, billingPeriod: "one-time" },
  { code: "addon-hours-block", name: "10-Hour Engineering Block", family: "ADDON", tagline: "Prepaid hours — save 11%", description: "For teams that iterate.", features: ["10 prepaid hours", "Dedicated engineer", "Roll-over 90 days"], priceKes: 24900, priceUsd: 190, billingPeriod: "one-time" },
  { code: "addon-rush", name: "Priority Rush Delivery", family: "ADDON", tagline: "+25% — 30% faster schedule", description: "When yesterday was the deadline.", features: ["30% faster schedule", "Same quality gates", "Limited slots"], priceKes: 12000, priceUsd: 92, billingPeriod: "quote" },
  // Domains
  { code: "domain-coke", name: ".co.ke / .or.ke / .me.ke", family: "DOMAIN", tagline: "Kenya's home turf", description: "Local domains that Kenyan customers trust.", features: ["Registered in your name", "Free DNS on Cloudflare", "Best for local SEO"], priceKes: 1500, priceUsd: 15, billingPeriod: "year", popular: true },
  { code: "domain-com", name: ".com / .net", family: "DOMAIN", tagline: "Global standard", description: "The world's default address.", features: ["WHOIS privacy included", "Registered in your name", "Free DNS"], priceKes: 2500, priceUsd: 24, billingPeriod: "year" },
  { code: "domain-org", name: ".org / .africa / .io", family: "DOMAIN", tagline: "NGOs & tech", description: "For missions and movements.", features: ["Registered in your name", "Free DNS", "NGO & startup favorite"], priceKes: 3500, priceUsd: 28, billingPeriod: "year" },
  { code: "domain-connect", name: "Connect Existing Domain", family: "DOMAIN", tagline: "Free with every build", description: "Keep your address, upgrade everything under it.", features: ["DNS & SSL setup", "Zero-downtime cutover", "Works with any registrar"], priceKes: 0, priceUsd: 0, billingPeriod: "one-time" },
];

export const FALLBACK_PLANS: CatalogPlan[] = [
  { name: "Starter", family: "HOSTING", tier: "STARTER", priceMonthly: 27, priceAnnual: 270, priceMonthlyKes: 3500, priceAnnualKes: 35000, uptimeSla: "99.9%", p1ResponseMinutes: 60, p2ResponseMinutes: 240, p3ResponseMinutes: 1440, maxBackupRetention: 30, hasMaintenance: false, hasSecurityMgmt: false, hasPerformanceOpt: false, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Growth", family: "HOSTING", tier: "GROWTH", priceMonthly: 53, priceAnnual: 530, priceMonthlyKes: 6900, priceAnnualKes: 69000, uptimeSla: "99.95%", p1ResponseMinutes: 30, p2ResponseMinutes: 120, p3ResponseMinutes: 240, maxBackupRetention: 60, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: false, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Business", family: "HOSTING", tier: "BUSINESS", priceMonthly: 99, priceAnnual: 990, priceMonthlyKes: 12900, priceAnnualKes: 129000, uptimeSla: "99.95%", p1ResponseMinutes: 15, p2ResponseMinutes: 60, p3ResponseMinutes: 240, maxBackupRetention: 90, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: true, hasUnlimitedUpdates: true, hasDedicatedAM: false },
  { name: "Enterprise", family: "HOSTING", tier: "ENTERPRISE", priceMonthly: 190, priceAnnual: 1900, priceMonthlyKes: 24900, priceAnnualKes: 249000, uptimeSla: "99.99%", p1ResponseMinutes: 5, p2ResponseMinutes: 30, p3ResponseMinutes: 120, maxBackupRetention: 365, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: true, hasUnlimitedUpdates: true, hasDedicatedAM: true },
  { name: "Care Essential", family: "CARE", tier: "STARTER", priceMonthly: 34, priceAnnual: 340, priceMonthlyKes: 4500, priceAnnualKes: 45000, uptimeSla: "99.9%", p1ResponseMinutes: 240, p2ResponseMinutes: 480, p3ResponseMinutes: 1440, maxBackupRetention: 30, hasMaintenance: true, hasSecurityMgmt: false, hasPerformanceOpt: false, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Care Business", family: "CARE", tier: "GROWTH", priceMonthly: 73, priceAnnual: 730, priceMonthlyKes: 9500, priceAnnualKes: 95000, uptimeSla: "99.9%", p1ResponseMinutes: 60, p2ResponseMinutes: 240, p3ResponseMinutes: 1440, maxBackupRetention: 60, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: false, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Care Professional", family: "CARE", tier: "BUSINESS", priceMonthly: 134, priceAnnual: 1340, priceMonthlyKes: 17500, priceAnnualKes: 175000, uptimeSla: "99.95%", p1ResponseMinutes: 30, p2ResponseMinutes: 120, p3ResponseMinutes: 240, maxBackupRetention: 90, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: true, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Care Enterprise", family: "CARE", tier: "ENTERPRISE", priceMonthly: 248, priceAnnual: 2480, priceMonthlyKes: 32500, priceAnnualKes: 325000, uptimeSla: "99.99%", p1ResponseMinutes: 15, p2ResponseMinutes: 60, p3ResponseMinutes: 240, maxBackupRetention: 365, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: true, hasUnlimitedUpdates: true, hasDedicatedAM: true },
];

// ─── Service families (used across all designs) ──────────────────────────────

export interface ServiceFamily {
  id: string; // pricing tab id + wizard family
  wizardFamily: string;
  title: string;
  short: string;
  blurb: string;
  icon: LucideIcon;
  fromLabel: (offerings: CatalogOffering[], plans: CatalogPlan[]) => string;
}

export const SERVICE_FAMILIES: ServiceFamily[] = [
  {
    id: "websites", wizardFamily: "WEBSITE", title: "Websites", short: "Sites that sell",
    blurb: "Design-led marketing websites on a CMS you can run yourself — SEO-ready from day one.",
    icon: Globe,
    fromLabel: (o, p) => {
      const f = familyFromPrice("WEBSITE", o, p);
      return f ? `from ${formatKes(f.price)}` : "";
    },
  },
  {
    id: "ecommerce", wizardFamily: "ECOMMERCE", title: "E-commerce", short: "Stores that scale",
    blurb: "Full online stores with M-Pesa STK checkout, inventory, invoices and courier integrations.",
    icon: ShoppingBag,
    fromLabel: (o, p) => {
      const f = familyFromPrice("ECOMMERCE", o, p);
      return f ? `from ${formatKes(f.price)}` : "";
    },
  },
  {
    id: "systems", wizardFamily: "CUSTOM_SYSTEM", title: "Custom Systems", short: "Software, not templates",
    blurb: "Client portals, school & church systems, member CRMs and SaaS platforms — scoped, quoted, warranted.",
    icon: Boxes,
    fromLabel: (o, p) => {
      const f = familyFromPrice("CUSTOM_SYSTEM", o, p);
      return f ? `from ${formatKes(f.price)}` : "from KES 250,000";
    },
  },
  {
    id: "hosting", wizardFamily: "HOSTING", title: "Hosting", short: "Fast & always on",
    blurb: "Managed cloud hosting with free SSL, daily backups, staging and 99.9%+ uptime SLAs.",
    icon: Server,
    fromLabel: (o, p) => {
      const f = familyFromPrice("HOSTING", o, p);
      return f ? `from ${formatKes(f.price)}/mo` : "";
    },
  },
  {
    id: "care", wizardFamily: "CARE", title: "Care & Maintenance", short: "We keep it running",
    blurb: "Proactive updates, security patching, backups and priority support — so nothing breaks silently.",
    icon: ShieldCheck,
    fromLabel: (o, p) => {
      const f = familyFromPrice("CARE", o, p);
      return f ? `from ${formatKes(f.price)}/mo` : "";
    },
  },
  {
    id: "addons", wizardFamily: "ADDON", title: "Add-ons & Growth", short: "Bolt-on firepower",
    blurb: "SEO retainers, branding, M-Pesa, SMS, analytics and 40+ upgrades — priced à la carte in the builder.",
    icon: Sparkles,
    fromLabel: (o, p) => {
      const f = familyFromPrice("ADDON", o, p);
      return f ? `from ${formatKes(f.price)}` : "";
    },
  },
];

// ─── Trust / stats ───────────────────────────────────────────────────────────

export const TRUST_STATS = [
  { value: "120+", label: "Projects delivered" },
  { value: "80+", label: "Happy clients" },
  { value: "99.9%", label: "Uptime SLA" },
  { value: "<24h", label: "Response time" },
];

export const TRUST_BADGES = [
  "M-Pesa accepted",
  "14-day money-back guarantee",
  "No hidden costs",
  "You own 100% of your site",
];

// ─── Process (doubles as the wizard explainer) ───────────────────────────────

export const PROCESS_STEPS = [
  {
    n: "01",
    title: "Tell us what you need",
    duration: "Day 0 — takes 5 minutes",
    body: "Use the project builder to pick your package, your domain, hosting and a care plan — the complete stack. You'll see honest prices as you go — no sales calls needed.",
  },
  {
    n: "02",
    title: "We design & build",
    duration: "Week 1–3",
    body: "You get a staging link in days, not weeks. Feedback rounds are built into every package, and nothing goes live without your sign-off.",
  },
  {
    n: "03",
    title: "Launch & handover",
    duration: "Launch day",
    body: "Domain, hosting, SSL, analytics, M-Pesa — everything switched on. We train your team on the CMS so you're never locked in.",
  },
  {
    n: "04",
    title: "Care & growth",
    duration: "Ongoing",
    body: "Your care plan keeps your site updated, backed up and secure while add-ons like SEO compound your results.",
  },
];

// ─── Work / case studies ─────────────────────────────────────────────────────

export interface WorkCase {
  client: string;
  sector: string;
  service: string;
  problem: string;
  result: string;
  metric: string;
  metricLabel: string;
}

export const WORK_CASES: WorkCase[] = [
  {
    client: "Safari Retail Co", sector: "E-commerce", service: "Store Growth",
    problem: "Manual WhatsApp orders were capped at ~15/day and impossible to reconcile.",
    result: "A full M-Pesa STK store with inventory alerts and automated VAT invoices.",
    metric: "+68%", metricLabel: "orders in 90 days",
  },
  {
    client: "Global Mission For Christ", sector: "Church", service: "Institutional System",
    problem: "Giving, membership and attendance lived in three different paper registers.",
    result: "One portal: members, giving with Paybill auto-matching and SMS engagement.",
    metric: "3×", metricLabel: "online giving",
  },
  {
    client: "BMI University", sector: "Education", service: "School Portal",
    problem: "Admissions and report cards required staff to walk between four offices.",
    result: "An admissions portal with PDF report cards and an M-Pesa fees ledger.",
    metric: "−70%", metricLabel: "admin workload",
  },
  {
    client: "Amani Interiors", sector: "SME", service: "Business Website",
    problem: "A beautiful portfolio nobody could find, buried on page 6 of Google.",
    result: "A CMS-driven showcase with technical SEO and a lead funnel that books consults.",
    metric: "2×", metricLabel: "qualified leads / month",
  },
];

// ─── Testimonials ────────────────────────────────────────────────────────────

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  org: string;
  initials: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: "They migrated our church site with zero downtime and built a giving system that matches M-Pesa payments automatically. Our finance team finally breathes.",
    name: "Rev. Joseph Kamau", role: "Senior Pastor", org: "Global Mission For Christ", initials: "JK",
  },
  {
    quote: "The store paid for itself in seven weeks. M-Pesa checkout, stock alerts, invoices — everything just works, and support answers the same day.",
    name: "Cynthia Achieng", role: "Director", org: "Safari Retail Co", initials: "CA",
  },
  {
    quote: "Admissions used to take three weeks of shuffling papers. Parents now apply online, pay via M-Pesa and print report cards themselves.",
    name: "Dr. Alice Mwangi", role: "Registrar", org: "BMI University", initials: "AM",
  },
  {
    quote: "I asked for 'simple and elegant' and they delivered a site my clients compliment weekly. The builder showed the full price upfront — zero surprises.",
    name: "Grace Njeri", role: "Founder", org: "Amani Interiors", initials: "GN",
  },
  {
    quote: "Our donor reports used to take a month to compile. The membership system now does it live, and the team trained us patiently until we were confident.",
    name: "Daniel Otieno", role: "Programs Lead", org: "Pamoja NGO", initials: "DO",
  },
  {
    quote: "When our old host collapsed, Bazion restored us from backup in under four hours and moved everything. We signed the care plan the same week.",
    name: "Peter Mwangi", role: "Operations", org: "Kilimo Fresh", initials: "PM",
  },
];

// ─── FAQs ─────────────────────────────────────────────────────────────────────

export const FAQS: { q: string; a: string }[] = [
  {
    q: "How do payments work? Do you take M-Pesa?",
    a: "Yes — M-Pesa (STK or Paybill), bank transfer and cards. Project builds are 50% to start, 50% on launch. Hosting and care plans are billed monthly or annually (2 months free on annual).",
  },
  {
    q: "Are these final prices? Any hidden costs?",
    a: "The prices you see are the prices you pay. The only extras are optional add-ons you choose yourself in the builder — everything is itemized before you submit.",
  },
  {
    q: "How long does a website take?",
    a: "Launch sites go live in 5–10 working days, Business sites in 2–3 weeks, Professional in 3–5 weeks. Custom systems are scoped during the blueprint phase with a fixed timeline.",
  },
  {
    q: "Do I own my website and content?",
    a: "100%. The domain is registered in your name, the code and content are yours, and you can export everything. No lock-in — though our care clients rarely leave.",
  },
  {
    q: "What if I already have a website or hosting?",
    a: "We start with a free takeover audit: we review your current site, plan the move and give you a no-obligation quote. Migration to Bazion hosting is free — zero downtime, files, database and DNS handled in 24–48 hours.",
  },
  {
    q: "Do I need a domain, hosting and a care plan?",
    a: "Yes — that's the complete stack every site needs, so the builder walks you through all of it: your website (built new or migrated), a domain (registered new or one you already own), managed hosting and a care plan. Each step shows real prices before you commit — no hidden costs, nothing half-ready.",
  },
  {
    q: "What is your guarantee?",
    a: "Every build carries a defect warranty (14–90 days by package) and a 14-day money-back guarantee on hosting and care plans. If we miss a promised launch date, the rush is on us.",
  },
  {
    q: "Can you add M-Pesa payments to my existing site?",
    a: "Yes — the M-Pesa Daraja integration (STK Push, callbacks, reconciliation ledger) works on sites we built and on most existing platforms. It's also an add-on in the builder.",
  },
  {
    q: "What happens after launch?",
    a: "You get admin training, documentation and a warranty window. Your care plan keeps everything updated, backed up, patched and monitored — from KES 4,500/month.",
  },
];

// ─── Company story (History / Mission / Vision) ───────────────────────────────

export const STORY = {
  founded: "2019",
  history:
    "Bazion Web started in a Nairobi back office with one laptop, one church website and a conviction that Kenyan businesses deserve digital work at a world-class standard — priced honestly. Today a team of engineers, designers and support specialists build and care for websites, stores and institutional systems across the country.",
  mission:
    "To make a fast, secure and beautiful web presence accessible to every Kenyan business, school, church and NGO — with transparent prices, local payment methods and support that actually answers.",
  vision:
    "A digitally confident Kenya, where any organization — from a startup to a university — can build, host and grow online without borders, budgets or jargon standing in the way.",
  values: [
    { title: "Honest pricing", body: "Real numbers on the site. No 'contact us for pricing' games." },
    { title: "Local first", body: "M-Pesa, .co.ke, Nairobi time zone, Kenyan voices on support." },
    { title: "Own your stack", body: "Your domain, your code, your data. Always exportable." },
    { title: "Ship & care", body: "We launch fast, then stick around with real maintenance." },
  ],
};

// ─── Wizard add-on grouping ──────────────────────────────────────────────────

export interface AddonGroup {
  id: string;
  label: string;
  codes: string[];
}

// Domains & migration are NOT here on purpose: domains are selected in the
// wizard's required "Domain" step, and migration is always free (POLICIES).
export const ADDON_GROUPS: AddonGroup[] = [
  { id: "essential", label: "Essentials", codes: ["addon-logo", "addon-copy", "addon-brand"] },
  { id: "growth", label: "Growth & SEO", codes: ["addon-seo-launch", "addon-seo-growth", "addon-analytics", "addon-landing", "addon-blog", "addon-newsletter"] },
  { id: "payments", label: "Payments & Integrations", codes: ["addon-mpesa", "addon-card-gateway", "addon-booking", "addon-chat", "addon-sms", "addon-sso"] },
  { id: "commerce", label: "Store Extras", codes: ["addon-coupons", "addon-inventory", "addon-shipping", "addon-invoicing", "addon-products", "addon-pdf"] },
  { id: "care", label: "Security & Support", codes: ["addon-security", "addon-waf", "addon-speed", "addon-staging", "addon-hours", "addon-hours-block", "addon-rbac"] },
];

// ─── Policies (ONE place every page quotes these promises from) ──────────────

export const POLICIES = {
  /** Migration is free — always. Never sold as an add-on anywhere. */
  migration: {
    short: "Free migration",
    label: "Zero-downtime · 24–48h",
    body: "Moving your site to Bazion hosting is free — files, database and DNS transferred with zero downtime and no data lost.",
  },
  /** The must-have stack every Bazion site ships with (wizard enforces it). */
  stack: {
    title: "The complete stack",
    body: "No business goes live half-ready: every Bazion site ships with a website (built new or migrated), a domain, managed hosting and a care plan — priced transparently in the builder.",
  },
  /** What's included in a build, one truth for all pages. */
  included: [
    "Free SSL & CDN",
    "Free migration to our hosting",
    "Domain registered in your name",
    "Admin training & documentation",
  ],
} satisfies Record<string, unknown>;

/** The required must-have services, in wizard order. Single definition. */
export const MUST_HAVE_STACK = [
  { id: "website", title: "Website", note: "Built new or your existing one", required: true },
  { id: "domain", title: "Domain", note: "Register new or connect yours", required: true },
  { id: "hosting", title: "Managed hosting", note: "99.9%+ uptime SLA", required: true },
  { id: "care", title: "Care plan", note: "Updates, backups & security", required: true },
] as const;
