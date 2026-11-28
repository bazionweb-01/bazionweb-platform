/* Seed: Bazion Unified Platform — demo dataset
 * Run: bun prisma/seed.ts */
import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "crypto";

const db = new PrismaClient();

function hash(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000);
const daysFromNow = (n: number) => new Date(Date.now() + n * 86400000);

async function wipe() {
  await db.analyticsEvent.deleteMany();
  await db.enquiry.deleteMany();
  await db.mediaAsset.deleteMany();
  await db.sitePage.deleteMany();
  await db.provisioningOperation.deleteMany();
  await db.lead.deleteMany();
  await db.vaultSecret.deleteMany();
  await db.notification.deleteMany();
  await db.auditLog.deleteMany();
  await db.ticketComment.deleteMany();
  await db.ticket.deleteMany();
  await db.backup.deleteMany();
  await db.hostingAccount.deleteMany();
  await db.projectTask.deleteMany();
  await db.project.deleteMany();
  await db.paymentLog.deleteMany();
  await db.invoice.deleteMany();
  await db.subscription.deleteMany();
  await db.tenantDomain.deleteMany();
  await db.moduleEntitlement.deleteMany();
  await db.tenantMember.deleteMany();
  await db.tenant.deleteMany();
  await db.session.deleteMany();
  await db.user.deleteMany();
  await db.offering.deleteMany();
  await db.plan.deleteMany();
}

// ─── Plans ──────────────────────────────────────────────────────────────────

const plans = [
  { name: "Starter", family: "HOSTING", tier: "STARTER", priceMonthly: 27, priceAnnual: 270, priceMonthlyKes: 3500, priceAnnualKes: 35000, uptimeSla: "99.9%", p1ResponseMinutes: 60, p2ResponseMinutes: 240, p3ResponseMinutes: 1440, maxBackupRetention: 30, hasMaintenance: false, hasSecurityMgmt: false, hasPerformanceOpt: false, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Growth", family: "HOSTING", tier: "GROWTH", priceMonthly: 53, priceAnnual: 530, priceMonthlyKes: 6900, priceAnnualKes: 69000, uptimeSla: "99.95%", p1ResponseMinutes: 30, p2ResponseMinutes: 120, p3ResponseMinutes: 240, maxBackupRetention: 60, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: false, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Business", family: "HOSTING", tier: "BUSINESS", priceMonthly: 99, priceAnnual: 990, priceMonthlyKes: 12900, priceAnnualKes: 129000, uptimeSla: "99.95%", p1ResponseMinutes: 15, p2ResponseMinutes: 60, p3ResponseMinutes: 240, maxBackupRetention: 90, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: true, hasUnlimitedUpdates: true, hasDedicatedAM: false },
  { name: "Enterprise", family: "HOSTING", tier: "ENTERPRISE", priceMonthly: 190, priceAnnual: 1900, priceMonthlyKes: 24900, priceAnnualKes: 249000, uptimeSla: "99.99%", p1ResponseMinutes: 5, p2ResponseMinutes: 30, p3ResponseMinutes: 120, maxBackupRetention: 365, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: true, hasUnlimitedUpdates: true, hasDedicatedAM: true },
  { name: "Care Essential", family: "CARE", tier: "STARTER", priceMonthly: 34, priceAnnual: 340, priceMonthlyKes: 4500, priceAnnualKes: 45000, uptimeSla: "99.9%", p1ResponseMinutes: 240, p2ResponseMinutes: 480, p3ResponseMinutes: 1440, maxBackupRetention: 30, hasMaintenance: true, hasSecurityMgmt: false, hasPerformanceOpt: false, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Care Business", family: "CARE", tier: "GROWTH", priceMonthly: 73, priceAnnual: 730, priceMonthlyKes: 9500, priceAnnualKes: 95000, uptimeSla: "99.9%", p1ResponseMinutes: 60, p2ResponseMinutes: 240, p3ResponseMinutes: 1440, maxBackupRetention: 60, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: false, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Care Professional", family: "CARE", tier: "BUSINESS", priceMonthly: 134, priceAnnual: 1340, priceMonthlyKes: 17500, priceAnnualKes: 175000, uptimeSla: "99.95%", p1ResponseMinutes: 30, p2ResponseMinutes: 120, p3ResponseMinutes: 240, maxBackupRetention: 90, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: true, hasUnlimitedUpdates: false, hasDedicatedAM: false },
  { name: "Care Enterprise", family: "CARE", tier: "ENTERPRISE", priceMonthly: 248, priceAnnual: 2480, priceMonthlyKes: 32500, priceAnnualKes: 325000, uptimeSla: "99.99%", p1ResponseMinutes: 15, p2ResponseMinutes: 60, p3ResponseMinutes: 240, maxBackupRetention: 365, hasMaintenance: true, hasSecurityMgmt: true, hasPerformanceOpt: true, hasUnlimitedUpdates: true, hasDedicatedAM: true },
];

// ─── Offerings (website packages, ecommerce, custom systems, care, add-ons) ─

const offerings: {
  code: string; name: string; family: string; tagline: string; description: string;
  features: string[]; priceKes: number | null; priceUsd: number | null;
  billingPeriod: string; popular?: boolean; sortOrder: number;
}[] = [
  // ── Websites ──
  { code: "website-existing", name: "Existing Site Takeover", family: "WEBSITE", tagline: "Free audit · no obligation", description: "Already have a site? We audit it, plan a zero-downtime migration and take over the care — for free.", features: ["Compatibility & DNS audit", "Zero-downtime migration plan", "SSL readiness check", "Free migration to our hosting", "No-obligation takeover quote", "24–48h typical switch"], priceKes: 0, priceUsd: 0, billingPeriod: "one-time", sortOrder: 1 },
  { code: "website-launch", name: "Launch Website", family: "WEBSITE", tagline: "Get online fast", description: "For individuals, startups and small businesses getting online with a polished presence.", features: ["Up to 5 responsive pages", "Contact form + WhatsApp chat", "Google Maps & social links", "Basic technical SEO & meta tags", "SSL, analytics & CDN deploy", "1 revision round", "5–10 working days", "14-day defect warranty"], priceKes: 29500, priceUsd: 225, billingPeriod: "one-time", sortOrder: 2 },
  { code: "website-business", name: "Business Website", family: "WEBSITE", tagline: "Most popular", description: "Recommended for most SMEs and organizations — a complete CMS-driven business website.", features: ["Up to 10 pages, custom design", "CMS with blog/news engine", "Advanced multi-field lead forms", "Technical SEO + Search Console", "Speed optimization & WebP pipeline", "Security hardening & backups", "1-on-1 admin training", "2 revision rounds", "10–18 working days", "30-day defect warranty"], priceKes: 59500, priceUsd: 455, billingPeriod: "one-time", popular: true, sortOrder: 3 },
  { code: "website-professional", name: "Professional Website", family: "WEBSITE", tagline: "Established organizations", description: "For established organizations requiring custom UI/UX and deeper integrations.", features: ["Up to 15 pages, bespoke UI/UX", "Multi-author CMS + live search", "Newsletter integration", "Schema.org structured data", "Conversion funnels & goal tracking", "Third-party API integrations", "Core Web Vitals tuning", "15–25 working days", "60-day warranty"], priceKes: 99500, priceUsd: 760, billingPeriod: "one-time", sortOrder: 4 },
  { code: "website-corporate", name: "Corporate & Enterprise", family: "WEBSITE", tagline: "Enterprise architecture", description: "Large-scale sites with document vaults, integrations and security operations.", features: ["Discovery & requirements spec", "Custom front/back-end applications", "Headless CMS & document vault", "Integration hub & API gateway", "OWASP audit + staging QA", "Staff training workshops", "Dedicated PM & sign-offs", "90-day SLA"], priceKes: 195000, priceUsd: 1490, billingPeriod: "quote", sortOrder: 5 },
  { code: "website-admin-hub", name: "Admin Media Hub (Retrofit)", family: "WEBSITE", tagline: "Client autonomy", description: "Bolt a branded admin & media hub onto your existing site — edit content yourself.", features: ["Banner/hero CTA editor", "Drag-and-drop media & galleries", "PDF/menus/downloads hub", "Announcement bar toggle", "Branded to your identity", "Video walkthrough included"], priceKes: 45000, priceUsd: 349, billingPeriod: "one-time", sortOrder: 6 },
  // ── E-commerce ──
  { code: "ecommerce-starter", name: "Store Launch", family: "ECOMMERCE", tagline: "Start selling", description: "A focused online store with M-Pesa checkout and essential catalog.", features: ["Up to 50 products & categories", "M-Pesa STK checkout + cards", "Customer accounts & order tracking", "Order email/SMS alerts", "Basic delivery zones", "Store training", "2–3 weeks", "30-day warranty"], priceKes: 110000, priceUsd: 840, billingPeriod: "one-time", sortOrder: 7 },
  { code: "ecommerce-business", name: "Store Growth", family: "ECOMMERCE", tagline: "Recommended for retail", description: "Inventory, promotions and SEO for growing retailers.", features: ["Unlimited products & variants", "Inventory & low-stock alerts", "M-Pesa STK + cards + PayPal", "Coupons & promo engine", "Dynamic shipping by location/weight", "Automated tax & VAT invoices", "Abandoned-cart recovery", "GA4 + Pixel", "3–5 weeks", "60-day warranty"], priceKes: 195000, priceUsd: 1490, billingPeriod: "one-time", popular: true, sortOrder: 8 },
  { code: "ecommerce-enterprise", name: "Store Scale", family: "ECOMMERCE", tagline: "High-volume & B2B", description: "Multi-channel commerce with integrations and subscriptions.", features: ["B2B price tiers & credit terms", "Multi-gateway & multi-currency", "Courier & ERP integrations", "Subscriptions & membership", "Segmentation & automation", "Multi-admin RBAC & audit", "Dedicated team & custom SLA"], priceKes: 350000, priceUsd: 2675, billingPeriod: "quote", sortOrder: 9 },
  // ── Custom systems ──
  { code: "custom-blueprint", name: "Discovery & Technical Blueprint", family: "CUSTOM_SYSTEM", tagline: "Phase 01 — 100% credited", description: "De-risk your project: requirements, wireframes, data model and a fixed quote — fully credited to the build.", features: ["Requirements & scope spec (SRS)", "Clickable Figma wireframes", "ERD & API contracts", "Itemized fixed quote", "100% credited on contract", "1–2 weeks"], priceKes: 35000, priceUsd: 265, billingPeriod: "one-time", sortOrder: 10 },
  { code: "custom-portal", name: "Client Portals & API Gateways", family: "CUSTOM_SYSTEM", tagline: "Tier 1 systems", description: "Authenticated client areas, member portals and secure API gateways.", features: ["Secure auth + MFA + SSO options", "Role-based access control", "Document vault & billing history", "REST/GraphQL APIs", "Audit logging", "4–6 weeks · 60-day warranty"], priceKes: 185000, priceUsd: 1410, billingPeriod: "quote", sortOrder: 11 },
  { code: "custom-institutional", name: "Institutional Systems (School · Church · NGO · CRM)", family: "CUSTOM_SYSTEM", tagline: "Tier 2 systems", description: "School portals, church management, NGO member systems and CRMs — with M-Pesa ledgers built in.", features: ["Admissions/members & records", "Fee ledger with M-Pesa Paybill matching", "Bulk SMS & email engagement", "Grades & report cards (PDF)", "Donor/member CRM & reporting", "Multi-tenant architecture", "6–12 weeks · 90-day warranty"], priceKes: 380000, priceUsd: 2900, billingPeriod: "quote", popular: true, sortOrder: 12 },
  { code: "custom-platform", name: "SaaS & Enterprise Platforms", family: "CUSTOM_SYSTEM", tagline: "Tier 3 systems", description: "Multi-tenant SaaS, subscription billing engines and enterprise platforms with observability.", features: ["Multi-tenant SaaS architecture", "Subscription billing engine", "Marketplace & integration hub", "Observability & high availability", "Compliance & security reviews", "Dedicated engineering sprints"], priceKes: 850000, priceUsd: 6500, billingPeriod: "quote", sortOrder: 13 },
  // ── Add-ons: content & pages ──
  { code: "addon-page", name: "Additional Page", family: "ADDON", tagline: "Fully designed responsive page, SEO-ready, 2-day turnaround", description: "Extra pages added to any build, post-launch.", features: ["Design + copy layout", "SEO-ready", "2-day turnaround"], priceKes: 4500, priceUsd: 34, billingPeriod: "one-time", sortOrder: 14 },
  { code: "addon-landing", name: "Standalone Landing Page / Funnel", family: "ADDON", tagline: "High-conversion marketing page with lead capture funnel", description: "Campaign pages built to convert.", features: ["Conversion-engineered structure", "Lead capture form", "A/B variant option"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time", sortOrder: 15 },
  { code: "addon-blog", name: "Blog / News Engine", family: "ADDON", tagline: "Categories, author bios, search & social sharing", description: "Publish like a pro.", features: ["Article CMS", "Categories, tags & authors", "Social sharing & search"], priceKes: 7500, priceUsd: 58, billingPeriod: "one-time", sortOrder: 16 },
  { code: "addon-form", name: "Advanced Form / Survey", family: "ADDON", tagline: "Multi-step logic, file uploads, CRM webhook", description: "Capture exactly what you need.", features: ["Conditional logic", "File uploads", "CRM webhook"], priceKes: 5000, priceUsd: 38, billingPeriod: "one-time", sortOrder: 17 },
  { code: "addon-search", name: "Instant Live Search", family: "ADDON", tagline: "Site-wide indexing with typo tolerance", description: "Find anything, fast.", features: ["Site-wide index", "Typo tolerance", "Result previews"], priceKes: 7500, priceUsd: 58, billingPeriod: "one-time", sortOrder: 18 },
  { code: "addon-docs", name: "Document Download Hub", family: "ADDON", tagline: "Filterable PDF archive for your visitors", description: "Menus, reports, sermons, brochures.", features: ["Categorized library", "Search & filters", "Access control option"], priceKes: 6000, priceUsd: 46, billingPeriod: "one-time", sortOrder: 19 },
  { code: "addon-multilingual", name: "Multilingual Support", family: "ADDON", tagline: "EN · SW · FR with locale routing & switcher", description: "Serve every audience in their language.", features: ["Locale routing /en /sw /fr", "Language switcher", "Translated UI chrome"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time", sortOrder: 20 },
  // ── Add-ons: payments & integrations ──
  { code: "addon-mpesa", name: "M-Pesa Daraja Integration", family: "ADDON", tagline: "STK Push checkout with auto-reconciliation", description: "M-Pesa STK Push checkout with callbacks and reconciliation.", features: ["STK Push checkout", "Callback handling & verification", "Payment reconciliation ledger"], priceKes: 18500, priceUsd: 142, billingPeriod: "one-time", sortOrder: 21 },
  { code: "addon-card-gateway", name: "Card Payment Gateway", family: "ADDON", tagline: "Visa · Mastercard · PayPal setup", description: "Accept international cards.", features: ["Stripe/PesaPal setup", "Test + live verification", "Reconciliation view"], priceKes: 10000, priceUsd: 77, billingPeriod: "one-time", sortOrder: 22 },
  { code: "addon-booking", name: "Booking & Scheduling", family: "ADDON", tagline: "Service calendar with email/SMS reminders", description: "Appointments that respect your time.", features: ["Service calendar", "Email/SMS reminders", "Calendar sync"], priceKes: 16500, priceUsd: 126, billingPeriod: "one-time", sortOrder: 23 },
  { code: "addon-newsletter", name: "Newsletter & Email Setup", family: "ADDON", tagline: "Mailchimp/Brevo with branded template", description: "Own your audience.", features: ["Subscriber lists & consent", "Branded template + welcome email", "Delivery analytics"], priceKes: 11500, priceUsd: 88, billingPeriod: "one-time", sortOrder: 24 },
  { code: "addon-chat", name: "Live Chat & WhatsApp Automation", family: "ADDON", tagline: "Widget on every page with WhatsApp handoff", description: "Never miss a lead.", features: ["On-site widget", "FAQ bot flows", "WhatsApp handoff"], priceKes: 6500, priceUsd: 50, billingPeriod: "one-time", sortOrder: 25 },
  { code: "addon-analytics", name: "GA4, Tag Manager & Pixel", family: "ADDON", tagline: "GA4 + GTM + Meta Pixel with conversion events", description: "Measure what matters.", features: ["GA4 + GTM setup", "Meta Pixel + events", "Conversion dashboards"], priceKes: 6500, priceUsd: 50, billingPeriod: "one-time", sortOrder: 26 },
  { code: "addon-sms", name: "Branded SMS & Sender ID", family: "ADDON", tagline: "Telco-verified sender ID + 500 starter credits", description: "Your name on every message.", features: ["Alphanumeric sender ID (CAK-compliant)", "Africa's Talking/Twilio gateway", "Automated triggers", "500 starter SMS credits"], priceKes: 18500, priceUsd: 142, billingPeriod: "one-time", sortOrder: 27 },
  { code: "addon-sso", name: "SSO Authentication", family: "ADDON", tagline: "Google & Microsoft single sign-on", description: "One login for your whole team.", features: ["OIDC/SAML integration", "Just-in-time provisioning", "Group mapping"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time", sortOrder: 28 },
  { code: "addon-rbac", name: "Enterprise RBAC Matrix", family: "ADDON", tagline: "Granular roles, permissions & approvals", description: "Control who can do what.", features: ["Custom roles & permissions", "Approval workflows", "Full audit trail"], priceKes: 20000, priceUsd: 153, billingPeriod: "one-time", sortOrder: 29 },
  { code: "addon-pdf", name: "Automated PDF Engine", family: "ADDON", tagline: "Branded invoices & certificates on autopilot", description: "Paperwork that fills itself.", features: ["Branded templates", "Bulk generation", "Email delivery"], priceKes: 18000, priceUsd: 137, billingPeriod: "one-time", sortOrder: 30 },
  // ── Add-ons: commerce extras ──
  { code: "addon-coupons", name: "Coupons & Discount Engine", family: "ADDON", tagline: "Percentage & fixed codes with usage limits", description: "Promotions that convert.", features: ["Code generator & rules", "Usage limits & schedules", "Performance report"], priceKes: 6000, priceUsd: 46, billingPeriod: "one-time", sortOrder: 31 },
  { code: "addon-inventory", name: "Inventory & Stock Alerts", family: "ADDON", tagline: "Variant-level tracking, low-stock alerts", description: "Never oversell.", features: ["Low-stock alerts", "Variant-level tracking", "CSV export"], priceKes: 12000, priceUsd: 92, billingPeriod: "one-time", sortOrder: 32 },
  { code: "addon-shipping", name: "Tiered Shipping Matrix", family: "ADDON", tagline: "Zone & weight-based delivery rates", description: "Charge the right delivery price.", features: ["Zone-based pricing", "Weight rules", "Courier API hooks"], priceKes: 7500, priceUsd: 58, billingPeriod: "one-time", sortOrder: 33 },
  { code: "addon-invoicing", name: "Automated PDF Tax Invoicing", family: "ADDON", tagline: "KRA-ready invoices, auto-emailed on payment", description: "VAT-compliant paperwork.", features: ["VAT-compliant templates", "Sequential numbering", "Auto-email on payment"], priceKes: 6000, priceUsd: 46, billingPeriod: "one-time", sortOrder: 34 },
  { code: "addon-products", name: "Product Upload (per 25)", family: "ADDON", tagline: "Images, descriptions, categories & QA", description: "We load your catalog.", features: ["Images + descriptions", "Categories & variants", "QA pass"], priceKes: 5000, priceUsd: 38, billingPeriod: "one-time", sortOrder: 35 },
  // ── Add-ons: SEO, content & brand ──
  { code: "addon-seo-launch", name: "Advanced SEO Foundation", family: "ADDON", tagline: "Keyword research, schema & canonical audit", description: "Rank-ready from day one.", features: ["Keyword & competitor research", "Schema & rich results", "Canonical audit + Search Console"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time", sortOrder: 36 },
  { code: "addon-seo-growth", name: "SEO Retainer — Growth", family: "ADDON", tagline: "Monthly momentum: 8 keywords, on-page work, rank report", description: "Climb steadily.", features: ["8 target keywords", "On-page optimization", "Monthly rank report"], priceKes: 15000, priceUsd: 115, billingPeriod: "month", sortOrder: 37 },
  { code: "addon-seo-authority", name: "SEO Retainer — Authority", family: "ADDON", tagline: "20 keywords, content briefs & link building", description: "Own the SERP.", features: ["20 target keywords", "Content briefs & link building", "Competitor tracking"], priceKes: 30000, priceUsd: 229, billingPeriod: "month", sortOrder: 38 },
  { code: "addon-copy", name: "Professional Copywriting (per page)", family: "ADDON", tagline: "Persuasive, brand-aligned, SEO-aware copy", description: "Words that sell.", features: ["Persuasive copy", "SEO keywords woven in", "2 revisions"], priceKes: 3500, priceUsd: 27, billingPeriod: "one-time", sortOrder: 39 },
  { code: "addon-logo", name: "Logo & Brand Kit", family: "ADDON", tagline: "3 concepts, full color + mono variants, favicon pack", description: "Mark your identity.", features: ["3 concepts + 2 refinement rounds", "Full color + mono variants", "Favicon & social pack"], priceKes: 12000, priceUsd: 92, billingPeriod: "one-time", sortOrder: 40 },
  { code: "addon-brand", name: "Full Brand Identity System", family: "ADDON", tagline: "Logo suite, typography, colors, guidelines", description: "Beyond the logo.", features: ["Logo suite + typography", "Color system & stationery", "Brand guidelines PDF"], priceKes: 32000, priceUsd: 245, billingPeriod: "one-time", sortOrder: 41 },
  // ── Add-ons: operations & support ──
  { code: "addon-migration", name: "Website Migration", family: "ADDON", tagline: "Zero-downtime content/DB/DNS transfer", description: "Move without losing anything.", features: ["Content/DB/DNS transfer", "Free with our hosting", "24–48h"], priceKes: 6500, priceUsd: 50, billingPeriod: "one-time", sortOrder: 42 },
  { code: "addon-security", name: "Security Audit & Hardening", family: "ADDON", tagline: "OWASP Top 10 scan, malware cleanup, CSP/HSTS", description: "Lock it down.", features: ["Vulnerability scan + fixes", "Malware cleanup", "CSP/HSTS headers"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time", sortOrder: 43 },
  { code: "addon-speed", name: "Core Web Vitals Speed Pass", family: "ADDON", tagline: "Lighthouse 90+ with before/after benchmarks", description: "Fast sites rank and sell.", features: ["Image & script optimization", "Caching + CDN tuning", "Before/after benchmarks"], priceKes: 15000, priceUsd: 115, billingPeriod: "one-time", sortOrder: 44 },
  { code: "addon-rescue", name: "Emergency Site Rescue", family: "ADDON", tagline: "Malware/hack/outage recovery — under 4h triage", description: "When it's on fire, call us.", features: ["Malware/hack recovery", "Outage restoration", "Root-cause report"], priceKes: 20000, priceUsd: 153, billingPeriod: "quote", sortOrder: 45 },
  { code: "addon-waf", name: "Cloudflare WAF Rule Set", family: "ADDON", tagline: "Custom firewall, bot & rate-limit rules", description: "Shield your site.", features: ["Bot & spam rules", "Rate limiting", "Monthly threat report"], priceKes: 10000, priceUsd: 77, billingPeriod: "one-time", sortOrder: 46 },
  { code: "addon-dbopt", name: "Database Optimization", family: "ADDON", tagline: "Index & query tuning, slow-query elimination", description: "Faster every query.", features: ["Index & query tuning", "Slow-query elimination", "Health dashboard"], priceKes: 12000, priceUsd: 92, billingPeriod: "one-time", sortOrder: 47 },
  { code: "addon-staging", name: "Dedicated Staging Environment", family: "ADDON", tagline: "1:1 production clone with one-click sync", description: "Test safely, always.", features: ["1:1 production clone", "One-click sync", "Git deploy hooks"], priceKes: 10000, priceUsd: 77, billingPeriod: "year", sortOrder: 48 },
  { code: "addon-hours", name: "Engineering Support (per hour)", family: "ADDON", tagline: "No contract needed — priority queue", description: "Help by the hour.", features: ["Any change or fix", "Priority queue", "Roll-over 90 days"], priceKes: 2800, priceUsd: 21, billingPeriod: "one-time", sortOrder: 49 },
  { code: "addon-hours-block", name: "10-Hour Engineering Block", family: "ADDON", tagline: "Prepaid priority hours — save 11%", description: "For teams that iterate.", features: ["10 prepaid hours", "Dedicated engineer", "Roll-over 90 days"], priceKes: 24900, priceUsd: 190, billingPeriod: "one-time", sortOrder: 50 },
  { code: "addon-rush", name: "Priority Rush Delivery", family: "ADDON", tagline: "+25% on any build — 30% faster schedule", description: "When yesterday was the deadline.", features: ["30% faster schedule", "Same quality gates", "Limited slots"], priceKes: 12000, priceUsd: 92, billingPeriod: "quote", sortOrder: 51 },
  // ── Domains ──
  { code: "domain-coke", name: ".co.ke / .or.ke / .me.ke", family: "DOMAIN", tagline: "Kenya's home turf", description: "Local domains that Kenyan customers trust.", features: ["Registered in your name", "Free DNS on Cloudflare", "Best for local SEO"], priceKes: 1500, priceUsd: 15, billingPeriod: "year", popular: true, sortOrder: 52 },
  { code: "domain-com", name: ".com / .net", family: "DOMAIN", tagline: "Global standard", description: "The world's default address.", features: ["WHOIS privacy included", "Registered in your name", "Free DNS"], priceKes: 2500, priceUsd: 24, billingPeriod: "year", sortOrder: 53 },
  { code: "domain-org", name: ".org / .africa / .io", family: "DOMAIN", tagline: "NGOs & tech", description: "For missions and movements.", features: ["Registered in your name", "Free DNS", "NGO & startup favorite"], priceKes: 3500, priceUsd: 28, billingPeriod: "year", sortOrder: 54 },
  { code: "domain-connect", name: "Connect Existing Domain", family: "DOMAIN", tagline: "Included free with every build", description: "Keep your address, upgrade everything under it.", features: ["DNS & SSL setup", "Zero-downtime cutover", "Works with any registrar"], priceKes: 0, priceUsd: 0, billingPeriod: "one-time", sortOrder: 55 },
];

async function main() {
  console.log("Seeding Bazion Unified Platform…");
  await wipe();

  // Plans
  const planByName: Record<string, { id: string }> = {};
  for (const p of plans) {
    const row = await db.plan.create({ data: p });
    planByName[p.name] = row;
  }

  // Offerings
  for (const o of offerings) {
    await db.offering.create({
      data: { ...o, features: JSON.stringify(o.features), popular: o.popular ?? false },
    });
  }

  // Users
  const [ownerUser, supportUser] = await Promise.all([
    db.user.create({ data: { email: "admin@bazionweb.com", name: "Anthony Gitau", passwordHash: hash("Admin!2026"), role: "PLATFORM_OWNER" } }),
    db.user.create({ data: { email: "support@bazionweb.com", name: "Faith Wanjiru", passwordHash: hash("Support!2026"), role: "PLATFORM_SUPPORT" } }),
  ]);

  const clientUsers = [
    { email: "owner@gmfc.org", name: "Rev. Joseph Kamau", pass: "Client!2026", business: "Global Mission For Christ" },
    { email: "registrar@bmi.ac.ke", name: "Dr. Alice Mwangi", pass: "Client!2026", business: "BMI University" },
    { email: "admin@hkmministries.org", name: "Bishop Samuel Njoroge", pass: "Client!2026", business: "HKM Ministries" },
    { email: "sales@safariretail.co.ke", name: "Cynthia Achieng", pass: "Client!2026", business: "Safari Retail Co" },
    { email: "hello@amaniinteriors.ke", name: "Grace Njeri", pass: "Client!2026", business: "Amani Interiors" },
    { email: "info@pamojango.org", name: "Daniel Otieno", pass: "Client!2026", business: "Pamoja NGO" },
    { email: "ops@kilimofresh.co.ke", name: "Peter Mwangi", pass: "Client!2026", business: "Kilimo Fresh" },
  ];
  const users: Record<string, { id: string; name: string; email: string }> = {};
  for (const c of clientUsers) {
    users[c.email] = await db.user.create({
      data: { email: c.email, name: c.name, passwordHash: hash(c.pass), role: "CLIENT", lastLoginAt: daysAgo(Math.floor(Math.random() * 5)) },
    });
  }

  // Tenants
  type TenantSeed = {
    slug: string; name: string; type: string; status: string; tier: string; owner: string; email: string;
    domains: { hostname: string; verified: boolean }[];
    modules: string[];
    sub: { plan: string; status: string; amount: number };
  };
  const tenantSeeds: TenantSeed[] = [
    { slug: "global-mission", name: "Global Mission For Christ", type: "CHURCH", status: "ACTIVE", tier: "BUSINESS", owner: "Rev. Joseph Kamau", email: "owner@gmfc.org", domains: [{ hostname: "gmfc.or.ke", verified: true }, { hostname: "global-mission.preview.bazionweb.com", verified: true }], modules: ["church-ministry", "website-content", "forms-leads", "media-storage", "analytics", "support-desk", "projects", "credential-vault"], sub: { plan: "Business", status: "ACTIVE", amount: 12900 } },
    { slug: "bmi-university", name: "BMI University", type: "EDUCATION", status: "ACTIVE", tier: "ENTERPRISE", owner: "Dr. Alice Mwangi", email: "registrar@bmi.ac.ke", domains: [{ hostname: "bmi.ac.ke", verified: true }, { hostname: "portal.bmi.ac.ke", verified: true }], modules: ["education-ums", "website-content", "forms-leads", "media-storage", "analytics", "support-desk", "projects", "credential-vault"], sub: { plan: "Enterprise", status: "ACTIVE", amount: 24900 } },
    { slug: "hkm-ministries", name: "HKM Ministries", type: "CHURCH", status: "ACTIVE", tier: "GROWTH", owner: "Bishop Samuel Njoroge", email: "admin@hkmministries.org", domains: [{ hostname: "hkmministries.org", verified: true }, { hostname: "admin.hkmministries.org", verified: true }], modules: ["church-ministry", "website-content", "forms-leads", "media-storage", "analytics", "support-desk", "projects", "credential-vault"], sub: { plan: "Growth", status: "PAST_DUE", amount: 6900 } },
    { slug: "safari-retail", name: "Safari Retail Co", type: "ECOMMERCE", status: "ACTIVE", tier: "BUSINESS", owner: "Cynthia Achieng", email: "sales@safariretail.co.ke", domains: [{ hostname: "safariretail.co.ke", verified: true }, { hostname: "shop.safariretail.co.ke", verified: false }], modules: ["commerce", "website-content", "forms-leads", "media-storage", "analytics", "support-desk", "projects", "credential-vault"], sub: { plan: "Business", status: "ACTIVE", amount: 12900 } },
    { slug: "amani-interiors", name: "Amani Interiors", type: "SME", status: "ACTIVE", tier: "STARTER", owner: "Grace Njeri", email: "hello@amaniinteriors.ke", domains: [{ hostname: "amaniinteriors.ke", verified: true }], modules: ["website-content", "forms-leads", "media-storage", "analytics", "support-desk", "credential-vault"], sub: { plan: "Starter", status: "TRIAL", amount: 3500 } },
    { slug: "pamoja-ngo", name: "Pamoja NGO", type: "NGO", status: "ACTIVE", tier: "GROWTH", owner: "Daniel Otieno", email: "info@pamojango.org", domains: [{ hostname: "pamojango.org", verified: true }], modules: ["website-content", "forms-leads", "contacts-crm", "media-storage", "analytics", "support-desk", "credential-vault"], sub: { plan: "Growth", status: "ACTIVE", amount: 6900 } },
    { slug: "kilimo-fresh", name: "Kilimo Fresh", type: "SME", status: "SUSPENDED", tier: "STARTER", owner: "Peter Mwangi", email: "ops@kilimofresh.co.ke", domains: [{ hostname: "kilimofresh.co.ke", verified: true }], modules: ["website-content", "forms-leads", "media-storage", "support-desk"], sub: { plan: "Starter", status: "SUSPENDED", amount: 3500 } },
  ];

  const tenants: Record<string, string> = {};
  for (const t of tenantSeeds) {
    const user = users[t.email];
    const row = await db.tenant.create({
      data: {
        slug: t.slug, name: t.name, type: t.type, status: t.status,
        ownerName: t.owner, contactEmail: t.email, contactPhone: "+2547" + Math.floor(10000000 + Math.random() * 89999999).toString(),
        country: "Kenya", currency: "KES", planTier: t.tier, onboardedAt: daysAgo(90 - tenantSeeds.indexOf(t) * 9),
        createdAt: daysAgo(120 - tenantSeeds.indexOf(t) * 11),
      },
    });
    tenants[t.slug] = row.id;
    await db.tenantMember.create({ data: { tenantId: row.id, userId: user.id, role: "OWNER" } });
    for (const d of t.domains) {
      await db.tenantDomain.create({
        data: { tenantId: row.id, hostname: d.hostname, verified: d.verified, status: "ACTIVE", verificationToken: `bz-verify-${randomBytes(6).toString("hex")}`, createdAt: daysAgo(100) },
      });
    }
    for (const m of t.modules) {
      await db.moduleEntitlement.create({ data: { tenantId: row.id, moduleId: m, enabled: true } });
    }
    await db.subscription.create({
      data: {
        tenantId: row.id, planId: planByName[t.sub.plan].id, status: t.sub.status, billingCycle: "MONTHLY",
        provider: "MPESA", amount: t.sub.amount, currency: "KES",
        startDate: daysAgo(80), renewalDate: daysFromNow(t.sub.status === "PAST_DUE" ? -6 : 9),
        currentPeriodEnd: daysFromNow(9), dunningAttempts: t.sub.status === "PAST_DUE" ? 2 : 0,
      },
    });
  }

  // Add a second member to Safari Retail
  const extraMember = await db.user.create({
    data: { email: "mark@safariretail.co.ke", name: "Mark Kiptoo", passwordHash: hash("Client!2026"), role: "CLIENT" },
  });
  await db.tenantMember.create({ data: { tenantId: tenants["safari-retail"], userId: extraMember.id, role: "EDITOR" } });

  // Invoices + payments
  let inv = 1000;
  const mkInvoice = async (slug: string, amount: number, status: string, createdAgo: number, paidAgo?: number, subscriptionId?: string) => {
    const number = `BW-2026-${String(inv++).padStart(4, "0")}`;
    const row = await db.invoice.create({
      data: {
        tenantId: tenants[slug], subscriptionId: subscriptionId ?? null, number, amount, currency: "KES",
        status, dueDate: daysAgo(createdAgo - 14), paidAt: paidAgo !== undefined ? daysAgo(paidAgo) : null,
        lineItems: JSON.stringify([{ description: "Monthly hosting & care", amount }]),
        createdAt: daysAgo(createdAgo),
      },
    });
    if (status === "PAID" && paidAgo !== undefined) {
      const method = ["MPESA", "CARD", "BANK_TRANSFER"][Math.floor(Math.random() * 3)];
      await db.paymentLog.create({
        data: {
          idempotencyKey: `seed:${row.id}`, tenantId: tenants[slug], invoiceId: row.id,
          provider: method, method, amount, currency: "KES", status: "SUCCESS",
          reference: `${method === "MPESA" ? "QK" : "PS"}${Math.floor(100000 + Math.random() * 899999)}`,
          createdAt: daysAgo(paidAgo),
        },
      });
    }
    return row;
  };

  for (let m = 0; m < 6; m++) {
    await mkInvoice("global-mission", 12900, "PAID", 160 - m * 30, 158 - m * 30);
    await mkInvoice("bmi-university", 24900, "PAID", 155 - m * 30, 153 - m * 30);
  }
  await mkInvoice("safari-retail", 12900, "PAID", 40, 38);
  await mkInvoice("safari-retail", 12900, "SENT", 10);
  await mkInvoice("pamoja-ngo", 6900, "PAID", 30, 28);
  await mkInvoice("pamoja-ngo", 6900, "SENT", 5);
  await mkInvoice("hkm-ministries", 6900, "OVERDUE", 25);
  await mkInvoice("hkm-ministries", 6900, "OVERDUE", 55);
  await mkInvoice("kilimo-fresh", 3500, "OVERDUE", 20);
  await mkInvoice("amani-interiors", 3500, "SENT", 4);

  // A failed payment (diagnostics demo)
  await db.paymentLog.create({
    data: {
      idempotencyKey: "seed:failed-1", tenantId: tenants["hkm-ministries"], provider: "MPESA", method: "MPESA",
      amount: 6900, currency: "KES", status: "FAILED", errorMessage: "STK push timeout — user did not authorize",
      reference: "QK772015", createdAt: daysAgo(3),
    },
  });

  // Projects & tasks
  const proj = async (slug: string, name: string, description: string, status: string, pct: number, createdAgo: number, tasks: [string, string, string][]) => {
    const row = await db.project.create({
      data: {
        tenantId: tenants[slug], name, description, status, completionPct: pct,
        startDate: daysAgo(createdAgo), dueDate: daysFromNow(createdAgo - 30),
        stagingUrl: `https://${slug}.preview.bazionweb.com`, productionUrl: null as unknown as string | undefined,
        createdAt: daysAgo(createdAgo),
      },
    });
    for (const [title, tStatus, priority] of tasks as unknown as [string, string, string][]) {
      await db.projectTask.create({
        data: { projectId: row.id, title, status: tStatus, priority, dueDate: daysFromNow(7), completedAt: tStatus === "DONE" ? daysAgo(2) : null, sortOrder: 1 },
      });
    }
    return row;
  };

  await proj("amani-interiors", "Amani Interiors Website — Business Package", "10-page CMS website with portfolio gallery and lead capture.", "IN_PROGRESS", 65, 21, [
    ["Discovery & sitemap", "DONE", "HIGH"], ["Home page design", "DONE", "HIGH"], ["Portfolio gallery", "DONE", "MEDIUM"],
    ["CMS setup & training", "IN_PROGRESS", "HIGH"], ["SEO & analytics", "TODO", "MEDIUM"], ["Launch & handover", "TODO", "HIGH"],
  ]);
  await proj("safari-retail", "Safari Retail Storefront Migration", "Migrate catalogue to unified commerce with M-Pesa checkout.", "REVIEW", 88, 45, [
    ["Catalogue import", "DONE", "HIGH"], ["M-Pesa checkout wiring", "DONE", "CRITICAL"], ["Order notifications", "DONE", "MEDIUM"],
    ["UAT sign-off", "IN_PROGRESS", "HIGH"], ["Go-live cutover", "TODO", "CRITICAL"],
  ]);
  await proj("global-mission", "Giving & Campaigns Module", "Donation campaigns with M-Pesa STK and donor statements.", "COMPLETED", 100, 80, [
    ["Campaign pages", "DONE", "HIGH"], ["M-Pesa STK integration", "DONE", "CRITICAL"], ["Donor statements", "DONE", "MEDIUM"],
  ]);
  await proj("bmi-university", "Student Portal Phase 2", "Registration wizard, finance and transcript exports.", "IN_PROGRESS", 42, 30, [
    ["Registration wizard", "DONE", "CRITICAL"], ["Fee statements", "IN_PROGRESS", "HIGH"], ["Transcript PDF export", "TODO", "MEDIUM"],
    ["Alumni dashboard", "TODO", "LOW"],
  ]);
  await proj("pamoja-ngo", "Membership Portal", "Member sign-up, contributions and program reporting.", "PLANNING", 10, 8, [
    ["Membership model", "IN_PROGRESS", "HIGH"], ["Contributions ledger", "TODO", "HIGH"], ["Reporting", "TODO", "MEDIUM"],
  ]);

  // Hosting & backups
  const hostSeeds: [string, string, string, string, string, number][] = [
    ["global-mission", "gmfc.or.ke", "edge-nairobi-1", "Business", "ACTIVE", 84],
    ["bmi-university", "bmi.ac.ke", "edge-nairobi-1", "Enterprise", "ACTIVE", 95],
    ["bmi-university", "portal.bmi.ac.ke", "edge-nairobi-2", "Enterprise", "ACTIVE", 88],
    ["hkm-ministries", "hkmministries.org", "edge-frankfurt-1", "Growth", "ACTIVE", 6],
    ["safari-retail", "safariretail.co.ke", "edge-nairobi-1", "Business", "ACTIVE", 73],
    ["amani-interiors", "amaniinteriors.ke", "edge-frankfurt-1", "Starter", "PROVISIONING", 0],
    ["pamoja-ngo", "pamojango.org", "edge-nairobi-2", "Growth", "ACTIVE", 55],
    ["kilimo-fresh", "kilimofresh.co.ke", "edge-nairobi-1", "Starter", "SUSPENDED", 0],
  ];
  for (const [slug, domain, server, plan, status, sslDays] of hostSeeds) {
    const h = await db.hostingAccount.create({
      data: {
        tenantId: tenants[slug], domain, server, plan, status,
        deploymentProvider: "dokploy", providerWorkloadId: `bz-${slug}-${randomBytes(3).toString("hex")}`,
        sslExpiry: daysFromNow(sslDays), sslIssuer: sslDays > 0 ? "Let's Encrypt" : null,
        diskUsageMb: Math.floor(400 + Math.random() * 4000), diskQuotaMb: 10240,
        bandwidthGb: Math.round((2 + Math.random() * 20) * 10) / 10,
        createdAt: daysAgo(60),
      },
    });
    for (const [type, ago] of [["WEEKLY_FULL", 2], ["DAILY_INCREMENTAL", 1], ["WEEKLY_FULL", 9]] as [string, number][]) {
      await db.backup.create({
        data: {
          hostingAccountId: h.id, type, status: "VERIFIED",
          sizeMb: Math.round(120 + Math.random() * 800),
          storagePath: `b2://bazion-backups/${domain}/${ago}d.verify`,
          checksum: `sha256:${randomBytes(16).toString("hex")}`, verifiedAt: daysAgo(ago - 1), createdAt: daysAgo(ago),
        },
      });
    }
  }
  // one failed backup
  const hkmHost = await db.hostingAccount.findUnique({ where: { domain: "hkmministries.org" } });
  if (hkmHost) {
    await db.backup.create({ data: { hostingAccountId: hkmHost.id, type: "DAILY_INCREMENTAL", status: "FAILED", errorMessage: "B2 destination timeout", createdAt: daysAgo(1) } });
  }

  // Tickets
  const ticket = async (slug: string, subject: string, category: string, priority: string, status: string, assignedTo: string | null, ago: number, breached: boolean, comments: { author: string; role: string; body: string; internal: boolean }[]) => {
    const t = await db.ticket.create({
      data: { tenantId: tenants[slug], subject, category, priority, status, assignedTo, slaBreached: breached, createdAt: daysAgo(ago) },
    });
    for (const c of comments) {
      await db.ticketComment.create({
        data: { ticketId: t.id, authorName: c.author, authorRole: c.role, body: c.body, internal: c.internal, createdAt: daysAgo(ago - 0.2) },
      });
    }
    return t;
  };

  await ticket("hkm-ministries", "M-Pesa checkout not completing on give page", "BILLING", "P1", "IN_PROGRESS", "Anthony Gitau", 1, true, [
    { author: "Bishop Samuel Njoroge", role: "client", body: "Members are reporting the M-Pesa prompt does not appear on the give page since Friday.", internal: false },
    { author: "Anthony Gitau", role: "staff", body: "Investigating the Daraja callback endpoint — seeing STK timeouts in the worker logs.", internal: true },
    { author: "Anthony Gitau", role: "staff", body: "We have re-pointed the callback URL and are replaying failed pushes. Monitoring for 24h.", internal: false },
  ]);
  await ticket("bmi-university", "Add transcript export to student portal", "DEVELOPMENT", "P3", "PENDING_CLIENT", "Faith Wanjiru", 6, false, [
    { author: "Dr. Alice Mwangi", role: "client", body: "Can students export an official transcript PDF from the portal?", internal: false },
    { author: "Faith Wanjiru", role: "staff", body: "Yes — draft is on staging. Please confirm the header/footer layout in the preview and we'll ship it.", internal: false },
  ]);
  await ticket("safari-retail", "Slow product page loads on mobile", "PERFORMANCE", "P2", "OPEN", null, 2, false, [
    { author: "Cynthia Achieng", role: "client", body: "Product pages take 6+ seconds on 4G. Can we optimize?", internal: false },
  ]);
  await ticket("global-mission", "Restore last week's sermon audio", "MAINTENANCE", "P4", "RESOLVED", "Faith Wanjiru", 9, false, [
    { author: "Rev. Joseph Kamau", role: "client", body: "We accidentally deleted the audio for last Sunday. Please restore.", internal: false },
    { author: "Faith Wanjiru", role: "staff", body: "Restored from the weekly backup (verified 9 days ago).", internal: false },
  ]);
  await ticket("kilimo-fresh", "Site shows suspended notice", "HOSTING", "P2", "OPEN", null, 3, false, [
    { author: "Peter Mwangi", role: "client", body: "Our website shows a suspension notice — we paid via bank last week.", internal: false },
  ]);

  // Vault secrets (AES-256-GCM encrypted; keys deterministic for demo)
  const { createCipheriv, createHash } = await import("crypto");
  const vaultKey = createHash("sha256").update(process.env.VAULT_ENCRYPTION_KEY ?? "bazion-unified-vault-dev-key").digest();
  const enc = (text: string) => {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", vaultKey, iv);
    const out = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
    return { encryptedValue: out.toString("hex"), iv: iv.toString("hex"), authTag: cipher.getAuthTag().toString("hex") };
  };
  const secrets: [string, string, string, string, string][] = [
    ["global-mission", "Kenya Commercial Bank Paybill", "PAYMENT_GATEWAY", "paybill@gmfc.org", "pay-88214403"],
    ["global-mission", "DNS: gmfc.or.ke registrar", "DOMAIN_REGISTRAR", "registrar@gmfc.org", "reg-Gm2026!x7"],
    ["bmi-university", "Daraja API production keys", "API_KEY", "dev@bmi.ac.ke", "dk-9f8e7d6c5b4a3210"],
    ["safari-retail", "Store admin (wpshop)", "CMS_ADMIN", "admin@safariretail.co.ke", "wp-$h0p-SR2026"],
    ["hkm-ministries", "Mail SMTP relay", "API_KEY", "it@hkmministries.org", "smtp-77HHkk12"],
  ];
  for (const [slug, label, category, username, secret] of secrets) {
    const e = enc(secret);
    await db.vaultSecret.create({
      data: { tenantId: tenants[slug], label, category, username, encryptedValue: e.encryptedValue, iv: e.iv, authTag: e.authTag, maskedHint: `••••${secret.slice(-3)}`, createdAt: daysAgo(20) },
    });
  }

  // Site pages (CMS)
  const pages: [string, string, string, string, string][] = [
    ["global-mission", "home", "Home", "PUBLISHED", "Welcome to Global Mission For Christ — raising disciples across nations. Join us this Sunday."],
    ["global-mission", "about", "About Us", "PUBLISHED", "Our story began in 2008 with a small fellowship in Kiamariga. Today we serve 14 branches."],
    ["global-mission", "give", "Give", "PUBLISHED", "Give securely via M-Pesa. Your generosity fuels missions across East Africa."],
    ["safari-retail", "home", "Home", "PUBLISHED", "Safari Retail — authentic Kenyan goods, delivered countrywide."],
    ["safari-retail", "shipping", "Shipping", "DRAFT", "We ship countrywide via courier partners. Orders over KSh 5,000 ship free."],
    ["amani-interiors", "home", "Home", "PUBLISHED", "Amani Interiors — calm, crafted spaces for homes and offices."],
    ["amani-interiors", "portfolio", "Portfolio", "DRAFT", "Selected projects across Nairobi and Kiambu."],
  ];
  for (const [slug, key, title, status, content] of pages) {
    await db.sitePage.create({
      data: { tenantId: tenants[slug], key, title, status, content, publishedAt: status === "PUBLISHED" ? daysAgo(10) : null, updatedAt: daysAgo(3) },
    });
  }

  // Media assets
  const media: [string, string, string][] = [
    ["global-mission", "sunday-service-banner.jpg", "IMAGE"],
    ["global-mission", "youth-camp-2026.jpg", "IMAGE"],
    ["global-mission", "kiamariga-camp.jpg", "IMAGE"],
    ["bmi-university", "campus-aerial.jpg", "IMAGE"],
    ["bmi-university", "graduation-2026.jpg", "IMAGE"],
    ["bmi-university", "prospectus-2026.pdf", "DOCUMENT"],
    ["safari-retail", "product-kinangop-honey.jpg", "IMAGE"],
    ["safari-retail", "product-maasai-blanket.jpg", "IMAGE"],
    ["amani-interiors", "lounge-project-1.jpg", "IMAGE"],
  ];
  for (const [slug, name, kind] of media) {
    await db.mediaAsset.create({
      data: { tenantId: tenants[slug], name, kind, sizeKb: Math.floor(80 + Math.random() * 900), url: `/media/${slug}/${name}`, altText: name.replace(/[-.]/g, " "), createdAt: daysAgo(Math.floor(Math.random() * 20)) },
    });
  }

  // Analytics events (14 days of traffic)
  const trafficScale: Record<string, number> = { "global-mission": 40, "bmi-university": 60, "safari-retail": 35, "amani-interiors": 12, "pamoja-ngo": 18, "hkm-ministries": 25, "kilimo-fresh": 8 };
  for (const [slug, scale] of Object.entries(trafficScale)) {
    for (let d = 13; d >= 0; d--) {
      const n = Math.max(1, Math.round(scale * (0.7 + Math.random() * 0.6)));
      for (let i = 0; i < n; i++) {
        await db.analyticsEvent.create({
          data: { tenantId: tenants[slug], type: "PAGE_VIEW", path: ["/", "/about", "/give", "/contact", "/shop", "/programs"][Math.floor(Math.random() * 6)], createdAt: daysAgo(d) },
        });
      }
      const clicks = Math.round(n * 0.35);
      for (let i = 0; i < clicks; i++) {
        await db.analyticsEvent.create({
          data: { tenantId: tenants[slug], type: "CLICK", path: "/cta", createdAt: daysAgo(d) },
        });
      }
    }
  }

  // Enquiries (client-site inbox)
  const enquiries: [string, string, string, string, string, string][] = [
    ["global-mission", "Mary Wambui", "mary.w@example.com", "Prayer request", "Please pray for my family this week as we bury our father.", "NEW"],
    ["global-mission", "John Otiende", "j.otiende@example.com", "Visit this Sunday", "What time is the English service? I'd like to visit.", "READ"],
    ["bmi-university", "Prospective Student", "apply@example.com", "January intake", "Is the January intake open for the diploma in theology?", "NEW"],
    ["safari-retail", "Alex Kimathi", "alex.k@example.com", "Bulk order", "Do you offer wholesale pricing on the Masaai blankets for 50+ units?", "NEW"],
    ["amani-interiors", "Njeri K", "njeri@example.com", "Consultation", "I'd like a quote for a 3-bedroom interior refresh in Karen.", "REPLIED"],
  ];
  for (const [slug, name, email, subject, message, status] of enquiries) {
    await db.enquiry.create({ data: { tenantId: tenants[slug], name, email, subject, message, status, createdAt: daysAgo(Math.floor(Math.random() * 6)) } });
  }

  // Leads (public pipeline)
  const leads: [string, string, string, string, string, number, string][] = [
    ["Esther Muthoni", "esther@kilimohouse.example", "Kilimo House", "Website — Professional package", "I need a professional website for our agrovet chain (5 branches).", 85000, "NEW"],
    ["David Kariuki", "david@fundiworks.example", "Fundi Works Ltd", "Custom system — client portal", "We need a portal where our technicians log jobs and clients track progress.", 350000, "NEW"],
    ["Sarah Hassan", "sarah@zawadibyexample.com", "Zawadi Handmade", "Ecommerce — Store Starter", "Sell 20 craft products online with M-Pesa.", 95000, "CONTACTED"],
    ["Michael Otieno", "mike@lakeviewacademy.example", "Lakeview Academy", "School & institute solution", "School portal with admissions, grades and fee statements.", 600000, "QUALIFIED"],
    ["Pastor Grace", "grace@riversidechapel.example", "Riverside Chapel", "Church ministry solution", "Church website + members + giving.", 180000, "PROPOSAL"],
    ["Tom Barasa", "tom@barasalaw.example", "Barasa & Co. Advocates", "Website — Business package", "Law firm website with consultation booking.", 50000, "WON"],
    ["Linda Achieng", "linda@sample.example", "Sample Salon", "Website — Launch package", "Simple 5-page site for my salon.", 25000, "LOST"],
  ];
  for (const [name, email, company, serviceInterest, message, budgetKes, status] of leads) {
    await db.lead.create({
      data: { name, email, company, serviceInterest, message, budgetKes, status, source: "web", createdAt: daysAgo(Math.floor(Math.random() * 12)) },
    });
  }

  // Provisioning operations (saga view)
  const ops: [string | null, string, string, string, string | null, string | null][] = [
    [tenants["amani-interiors"], "website-business", "ORD-2026-0118", "PROVISIONING_HOSTING", "provision_hosting", "amaniinteriors.ke"],
    [tenants["pamoja-ngo"], "custom-portal", "ORD-2026-0114", "READY", null, "pamojango.org"],
    [tenants["safari-retail"], "ecommerce-business", "ORD-2026-0109", "READY", null, "safariretail.co.ke"],
    [null, "website-professional", "ORD-2026-0121", "VALIDATING", "validate_composition", null],
    [null, "custom-platform", "ORD-2026-0116", "FAILED", "provision_hosting", null],
  ];
  for (const [tenantId, offerCode, externalOrder, status, currentStep, requestedDomain] of ops) {
    await db.provisioningOperation.create({
      data: { tenantId, offerCode, externalOrder, status, currentStep, requestedDomain, fingerprint: `fp-${randomBytes(8).toString("hex")}`, createdAt: daysAgo(Math.floor(Math.random() * 10)) },
    });
  }

  // Notifications
  await db.notification.create({ data: { userId: users["owner@gmfc.org"].id, type: "RENEWAL_REMINDER", title: "Hosting renews in 9 days", message: "Your Business hosting plan renews on the 9th. Balance: KES 15,500.", read: false, createdAt: daysAgo(1) } });
  await db.notification.create({ data: { userId: users["owner@gmfc.org"].id, type: "TICKET_UPDATE", title: "Sermon audio restored", message: "Support resolved your ticket — sermon audio restored from backup.", read: true, actionUrl: "#/app/support", createdAt: daysAgo(9) } });
  await db.notification.create({ data: { userId: users["registrar@bmi.ac.ke"].id, type: "SYSTEM", title: "Portal maintenance window", message: "Student portal maintenance is scheduled this Saturday 22:00–23:00 EAT.", read: false, createdAt: daysAgo(2) } });
  await db.notification.create({ data: { userId: users["admin@hkmministries.org"].id, type: "INVOICE_DUE", title: "Invoice overdue", message: "BW-2026-1006 is overdue. Settle to restore full service.", read: false, createdAt: daysAgo(5) } });

  // Audit log
  const auditRows: [string, string | null, string, string, string, string][] = [
    [ownerUser.id, tenants["global-mission"], "Anthony Gitau", "tenant.status_changed", "Tenant Global Mission For Christ → ACTIVE", "PROVISIONING→ACTIVE"],
    [users["registrar@bmi.ac.ke"].id, tenants["bmi-university"], "Dr. Alice Mwangi", "vault.secret_revealed", "Vault secret \"Daraja API production keys\" revealed", "vault"],
    [users["sales@safariretail.co.ke"].id, tenants["safari-retail"], "Cynthia Achieng", "invoice.paid", "Invoice BW-2026-1003 paid via MPESA", "billing"],
    [users["admin@hkmministries.org"].id, tenants["hkm-ministries"], "Bishop Samuel Njoroge", "auth.login", "Signed in as admin@hkmministries.org", "session"],
    [ownerUser.id, tenants["kilimo-fresh"], "Anthony Gitau", "tenant.status_changed", "Tenant Kilimo Fresh → SUSPENDED", "ACTIVE→SUSPENDED"],
    [supportUser.id, tenants["global-mission"], "Faith Wanjiru", "ticket.status_changed", "Ticket \"Restore last week's sermon audio\" → RESOLVED", "ticket"],
    [users["hello@amaniinteriors.ke"].id, tenants["amani-interiors"], "Grace Njeri", "site.page_published", "Page \"home\" published", "site_page"],
    [ownerUser.id, null, "Anthony Gitau", "billing.dunning_run", "Dunning sequence executed: 1 reminders, 1 suspensions", "subscription"],
  ];
  let auditAgo = 0.3;
  for (const [userId, tenantId, actorName, action, description, resourceType] of auditRows) {
    await db.auditLog.create({
      data: { userId, tenantId, actorName, action, description, resourceType, ip: "41.90.64.12", createdAt: daysAgo(auditAgo) },
    });
    auditAgo += 0.4;
  }

  console.log("✓ Seed complete.");
  console.log("  Admin:    admin@bazionweb.com / Admin!2026");
  console.log("  Support:  support@bazionweb.com / Support!2026");
  console.log("  Client:  owner@gmfc.org / Client!2026 (and other client emails, same password)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
