"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — SERVICES pages (port of the legacy bazionweb.com):
//   app/(public)/services/page.tsx                              → ServicesPage
//   components/services/ServiceFamilyView.tsx                  → internal view
//   app/(public)/services/{development|maintenance|security|performance|support}
//         → ServiceDetailPage(slug) bespoke sections
//   app/(public)/services/{websites|ecommerce|custom-systems|
//        managed-technology|specialized-services}/page.tsx      → family views
//   app/(public)/services/hosting/page.tsx                      → redirect stub
//
// Adaptations:
// - next/link → D6Link · getServerMarket → useD6Market · no next/navigation
// - every price is derived from the platform catalog (useD6Catalog) — the four
//   "starting price" chips, JSON-LD offers and the standalone-page price cards
//   all read live catalog numbers (never hardcoded legacy figures)
// - `/quote…` provisioning CTAs → platform wizard (openWizard) with the same
//   preselections the legacy SERVICE_TO_QUOTE_CONFIG mapping produced
// - section ids (websites, ecommerce, custom-systems, care, specialized) are
//   kept so the mega-menu's `/services#…` links scroll via the ?s= mechanism
//   (the extra `specialized` family mirrors the d6 navbar + homepage catalog
//   builder; its card uses the identical layout as the four legacy families)
// ─────────────────────────────────────────────────────────────────────────────

import React, { useEffect } from "react";
import {
  Globe,
  ShoppingCart,
  Cpu,
  Wrench,
  Shield,
  ArrowRight,
  Check,
  Building2,
  GraduationCap,
  HeartHandshake,
  Church,
  Rocket,
  Code,
  Figma,
  Zap,
  Search,
  Smartphone,
  Database,
  RefreshCw,
  FileText,
  AlertCircle,
  Edit3,
  Activity,
  Package,
  Lock,
  Eye,
  AlertTriangle,
  FileSearch,
  Bell,
  TrendingUp,
  Image as ImageIcon,
  BarChart2,
  Server,
  LifeBuoy,
  Clock,
  Users,
  CheckCircle,
  MessageSquare,
  HelpCircle,
  Layers,
  Sparkles,
} from "lucide-react";
import { D6Link, navigateD6 } from "../router";
import { useD6Market, SITE_CONTACT, formatKes, formatUsd } from "../lib";
import {
  Breadcrumbs,
  JsonLd,
  ClientJourneyProgress,
  MarketPriceText,
  MarketPriceTag,
  WhatsAppLink,
} from "../ui";
import { useD6Catalog, type ServiceFamily } from "../catalog";
import type { CatalogOffering, CatalogPlan } from "../../data";
import { useWizard, type WizardPreselect } from "@/components/site/wizard-v2";

// ─── Catalog price helpers (no component ever hardcodes a price) ────────────

function offeringBy(offerings: CatalogOffering[], code: string): CatalogOffering | undefined {
  return offerings.find((o) => o.code === code);
}

function planByName(plans: CatalogPlan[], family: "HOSTING" | "CARE", name: string): CatalogPlan | undefined {
  return plans.find((p) => p.family === family && p.name === name);
}

function cheapestCarePlan(plans: CatalogPlan[]): CatalogPlan | undefined {
  return [...plans]
    .filter((p) => p.family === "CARE")
    .sort((a, b) => a.priceMonthlyKes - b.priceMonthlyKes)[0];
}

function cheapestCarePlanWith(
  plans: CatalogPlan[],
  capability: "hasSecurityMgmt" | "hasPerformanceOpt",
): CatalogPlan | undefined {
  return [...plans]
    .filter((p) => p.family === "CARE" && p[capability])
    .sort((a, b) => a.priceMonthlyKes - b.priceMonthlyKes)[0];
}

/** Market-aware formatted price string for a catalog offering. */
function catalogOfferingPrice(o: CatalogOffering | undefined, isKe: boolean): string {
  if (!o) return "Custom";
  const amount = isKe ? o.priceKes : o.priceUsd;
  if (amount === null || amount === undefined) return "Custom";
  return isKe ? formatKes(amount) : formatUsd(amount);
}

/** Market-aware formatted monthly price string for a care plan. */
function catalogPlanMonthly(p: CatalogPlan | undefined, isKe: boolean): string {
  if (!p) return "Custom";
  return isKe ? formatKes(p.priceMonthlyKes) : formatUsd(p.priceMonthly);
}

// ─── Wizard preselections (mirrors legacy SERVICE_TO_QUOTE_CONFIG) ──────────

/**
 * Legacy `/quote?service=<slug>` preselections, re-pointed at the platform
 * wizard. Keys cover both the services-overview family ids and the
 * service-family slugs.
 */
const SERVICE_WIZARD_PRESELECT: Record<string, WizardPreselect> = {
  websites: { family: "WEBSITE", code: "website-business" },
  ecommerce: { family: "ECOMMERCE", code: "ecommerce-starter" },
  "custom-systems": { family: "CUSTOM_SYSTEM" },
  care: { family: "CARE", planName: "Care Business" },
  "managed-technology": { family: "HOSTING", planName: "Growth" },
  specialized: { family: "ADDON" },
  "specialized-services": { family: "ADDON" },
};

function packageWizardPreselect(
  familySlug: string,
  pkg: ServiceFamily["packages"][number],
): WizardPreselect {
  if (pkg.code) {
    const family =
      pkg.code === "website-existing"
        ? "WEBSITE" // free takeover + free migration path
        : familySlug === "specialized-services"
          ? "ADDON"
          : familySlug === "websites"
            ? "WEBSITE"
            : familySlug === "ecommerce"
              ? "ECOMMERCE"
              : "CUSTOM_SYSTEM";
    return { family, code: pkg.code };
  }
  if (pkg.planName) {
    // Managed-technology mixes hosting tiers and care retainers.
    return {
      family: pkg.planName.startsWith("Care") ? "CARE" : "HOSTING",
      planName: pkg.planName,
    };
  }
  return SERVICE_WIZARD_PRESELECT[familySlug] ?? {};
}

// ─── Services overview (legacy /services) ────────────────────────────────────

interface ProductFamily {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  name: string;
  tagline: string;
  desc: string;
  startingPrice: { KE: string; GLOBAL: string; [code: string]: string | undefined };
  deliverables: string[];
  accent: string;
  bg: string;
  textColor: string;
  pricingHref: string;
}

/**
 * Static marketing copy for the product families (structure/deliverables from
 * the legacy page; prices are injected from the catalog at render time).
 */
const PRODUCT_FAMILY_CONTENT: Omit<ProductFamily, "startingPrice">[] = [
  {
    id: "websites",
    icon: Globe,
    name: "Website Design & Development",
    tagline: "Custom-built. Launch-ready. Engineered for conversion.",
    desc: "We design and engineer responsive, high-performance websites on modern Next.js. Fast-loading, CMS-integrated, and built to convert visitors into loyal clients.",
    deliverables: [
      "Mobile-first responsive UX/UI architecture",
      "Full CMS content management (self-manage text & images)",
      "Blog / news / announcements publishing engine",
      "Technical SEO, Schema.org & Google Search Console setup",
      "Enterprise security headers & automated SSL encryption",
      "Included 14 to 90 days post-launch defect warranty",
    ],
    accent: "#2563EB",
    bg: "bg-blue-50",
    textColor: "text-[#2563EB]",
    pricingHref: "/pricing?tab=websites",
  },
  {
    id: "ecommerce",
    icon: ShoppingCart,
    name: "E-Commerce Solutions",
    tagline: "High-converting online stores with local & global payment rails.",
    desc: "From boutique retail shops to high-volume multi-category catalogues. Seamless M-Pesa STK Push prompts, credit card gateways, stock tracking, and automated customer notifications.",
    deliverables: [
      "Product catalogues with multi-attribute variants",
      "Direct M-Pesa Daraja STK Push mobile checkout",
      "Stripe, PayPal, and credit card processing",
      "Inventory management & automated stock alerts",
      "Discount coupon engines & dynamic shipping zones",
      "Google Analytics 4 e-commerce conversion tracking",
    ],
    accent: "#14B8A6",
    bg: "bg-teal-50",
    textColor: "text-[#14B8A6]",
    pricingHref: "/pricing?tab=ecommerce",
  },
  {
    id: "custom-systems",
    icon: Cpu,
    name: "Custom Digital Systems & Portals",
    tagline: "Tailored software engineered around your specific operational workflows.",
    desc: "Stop forcing your business into rigid off-the-shelf subscriptions. We build bespoke client portals, booking engines, LMS educational platforms, and CRMs starting with a formal discovery phase.",
    deliverables: [
      "Formal technical specification & database architecture",
      "Role-based access control (Admins, Staff, Clients, Students)",
      "Interactive dashboards & data visualization",
      "Third-party ERP, CRM, and webhook integrations",
      "Automated PDF generation, receipts & reporting",
      "Dedicated project manager & milestone sign-offs",
    ],
    accent: "#8B5CF6",
    bg: "bg-purple-50",
    textColor: "text-purple-600",
    pricingHref: "/pricing?tab=custom",
  },
  {
    id: "care",
    icon: Wrench,
    name: "Website Care & Ongoing Maintenance",
    tagline: "Proactive software maintenance, updates, and digital health monitoring.",
    desc: "Protect your digital investment. We handle monthly CMS updates, security patches, offsite backups, continuous uptime checks, and priority technical support so your site is always fast, secure, and operational.",
    deliverables: [
      "Proactive CMS & security patch management",
      "Automated daily/weekly offsite encrypted backups",
      "Web Application Firewall (WAF) & malware defense",
      "Core Web Vitals telemetry & speed monitoring",
      "Dedicated developer hours for updates and edits",
      "Monthly digital health & performance reports",
    ],
    accent: "#22C55E",
    bg: "bg-green-50",
    textColor: "text-green-600",
    pricingHref: "/pricing?tab=care",
  },
  {
    // Fifth family so the mega-menu's /services#specialized link has a real
    // target — same card layout, content from the legacy specialized-services
    // family, prices from the catalog.
    id: "specialized",
    icon: Shield,
    name: "Specialized Engineering Services",
    tagline: "Targeted high-value interventions for existing websites.",
    desc: "Have an existing website that is slow, hacked, or stuck with an unreliable agency? We provide rapid, surgical interventions — migrations, security audits, malware recovery, and Core Web Vitals optimization — to restore security, speed, and reliability.",
    deliverables: [
      "Zero-downtime website, database & DNS migration",
      "OWASP Top 10 vulnerability audit & malware cleanup",
      "Core Web Vitals speed pass with verified benchmarks",
      "Emergency site rescue with under 4-hour triage",
      "Cloudflare WAF rule sets & database query optimization",
      "Root-cause resolution reports — not just reboots",
    ],
    accent: "#F59E0B",
    bg: "bg-amber-50",
    textColor: "text-amber-600",
    pricingHref: "/pricing?tab=addons",
  },
];

/** Price chips for the family cards, derived from the platform catalog. */
function buildProductFamilies(offerings: CatalogOffering[], plans: CatalogPlan[]): ProductFamily[] {
  const chip = (code: string) => {
    const o = offeringBy(offerings, code);
    return {
      KE: o?.priceKes === null || o?.priceKes === undefined ? "Custom" : formatKes(o.priceKes),
      GLOBAL: o?.priceUsd === null || o?.priceUsd === undefined ? "Custom" : formatUsd(o.priceUsd),
    };
  };

  const launch = chip("website-launch");
  const store = chip("ecommerce-starter");
  const blueprint = chip("custom-blueprint");
  const portal = chip("custom-portal");
  const security = chip("addon-security");
  const careEntry = cheapestCarePlan(plans);

  const prices: Record<string, { KE: string; GLOBAL: string }> = {
    websites: { KE: `From ${launch.KE}`, GLOBAL: `From ${launch.GLOBAL}` },
    ecommerce: { KE: `From ${store.KE}`, GLOBAL: `From ${store.GLOBAL}` },
    "custom-systems": {
      KE: `Discovery from ${blueprint.KE} · Systems from ${portal.KE}`,
      GLOBAL: `Discovery from ${blueprint.GLOBAL} · Systems from ${portal.GLOBAL}`,
    },
    care: careEntry
      ? {
          KE: `Care from ${formatKes(careEntry.priceMonthlyKes)}/mo`,
          GLOBAL: `Care from ${formatUsd(careEntry.priceMonthly)}/mo`,
        }
      : { KE: "Care plans on request", GLOBAL: "Care plans on request" },
    specialized: {
      KE: `Migration free · Interventions from ${security.KE}`,
      GLOBAL: `Migration free · Interventions from ${security.GLOBAL}`,
    },
  };

  return PRODUCT_FAMILY_CONTENT.map((family) => ({
    ...family,
    startingPrice: prices[family.id] ?? { KE: "Custom", GLOBAL: "Custom" },
  }));
}

const industries = [
  {
    icon: Building2,
    name: "SMEs & Growing Businesses",
    desc: "Establish authority, generate qualified inbound leads, and present a world-class digital image.",
  },
  {
    icon: Church,
    name: "Churches & Ministries",
    desc: "Live sermon archives, event calendars, online tithes & offerings via M-Pesa, and community hubs.",
  },
  {
    icon: GraduationCap,
    name: "Schools & Educational Institutions",
    desc: "Student admission portals, course modules, fee payment tracking, and parent communication.",
  },
  {
    icon: HeartHandshake,
    name: "NGOs & Non-Profits",
    desc: "Multi-lingual program documentation, donation portals, impact report downloads, and grant reporting.",
  },
  {
    icon: Rocket,
    name: "Startups & Founders",
    desc: "Rapid MVP deployment, scalable Next.js architectures, and conversion-engineered product landing pages.",
  },
];

export function ServicesPage() {
  const { market } = useD6Market();
  const openWizard = useWizard((s) => s.openWizard);
  const { offerings, plans } = useD6Catalog();

  const activeMarket = market === "kenya" ? "KE" : "GLOBAL";
  const productFamilies = buildProductFamilies(offerings, plans);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "BazionWeb Services",
          itemListElement: productFamilies.map((family, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Service",
              name: family.name,
              description: family.desc,
              provider: {
                "@type": "Organization",
                name: "BazionWeb",
                url: "https://bazionweb.com",
              },
              offers: {
                "@type": "Offer",
                description: family.startingPrice[activeMarket] ?? family.startingPrice.GLOBAL,
              },
            },
          })),
        }}
      />
      {/* ─── Hero Header ─── */}
      <section className="section bg-[#0F172A] pt-32 pb-16 text-white">
        <div className="container-default max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Services" }]} />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-3">
            Core Service Architecture
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight">
            Websites, Digital Systems &amp; Managed Technology
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed mb-8">
            We design, develop, secure, and maintain professional digital solutions for businesses, organizations, and institutions in Kenya and worldwide.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <D6Link href="/pricing" className="btn-primary text-xs px-6 py-3">
              Explore 2026 Pricing Architecture
              <ArrowRight className="w-4 h-4" />
            </D6Link>
            <button
              type="button"
              onClick={() => openWizard()}
              className="btn-secondary text-xs px-6 py-3"
            >
              Open Instant Quote Calculator
            </button>
          </div>
        </div>
      </section>

      {/* ─── Step-by-Step Client Journey Banner (Below Hero Banner with High Contrast) ─── */}
      <section className="bg-[#0B1120] border-b border-slate-800 py-5">
        <div className="container-default max-w-6xl mx-auto">
          <ClientJourneyProgress currentStep={1} variant="dark" />
        </div>
      </section>

      {/* ─── Product Families ─── */}
      <section className="section bg-[#F8FAFC]">
        <div className="container-default space-y-12 max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto">
            {/* d6 renders five families — the four legacy families plus the
                specialized-interventions family the mega-menu links to. */}
            <span className="text-xs font-bold uppercase tracking-widest text-[#2563EB] mb-2 block">
              Five Product Families
            </span>
            <h2 className="text-3xl font-extrabold text-[#0F172A]">
              Engineered for Complete Digital Success
            </h2>
          </div>

          <div className="space-y-8">
            {productFamilies.map((family) => (
              <div
                key={family.id}
                id={family.id}
                className="card p-8 md:p-10 bg-white border border-slate-200/90 shadow-sm rounded-2xl grid grid-cols-1 lg:grid-cols-5 gap-8 items-start"
              >
                {/* Content */}
                <div className="lg:col-span-3">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-xl ${family.bg} flex items-center justify-center shrink-0`}>
                      <family.icon className={`w-6 h-6 ${family.textColor}`} />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-[#0F172A] text-xl md:text-2xl">
                        {family.name}
                      </h3>
                      <div className={`text-xs font-semibold ${family.textColor}`}>
                        {family.tagline}
                      </div>
                    </div>
                  </div>

                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    {family.desc}
                  </p>

                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 mb-8">
                    <span>{family.startingPrice[activeMarket] ?? family.startingPrice.GLOBAL}</span>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <D6Link href={family.pricingHref} className="btn-primary text-xs px-5 py-2.5">
                      View Packages & Pricing
                      <ArrowRight className="w-3.5 h-3.5" />
                    </D6Link>
                    <button
                      type="button"
                      onClick={() => openWizard(SERVICE_WIZARD_PRESELECT[family.id] ?? {})}
                      className="btn-secondary text-xs px-5 py-2.5"
                    >
                      Calculate Quote
                    </button>
                  </div>
                </div>

                {/* Deliverables Checklist */}
                <div className="lg:col-span-2">
                  <div className="bg-slate-50/80 rounded-xl p-6 border border-slate-200/80">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                      Core Capabilities & Inclusions
                    </div>
                    <ul className="space-y-3">
                      {family.deliverables.map(item => (
                        <li key={item} className="flex items-start gap-2.5 text-xs text-slate-600 leading-tight">
                          <Check className="w-4 h-4 shrink-0 text-[#22C55E] mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Industries We Serve ─── */}
      <section className="section bg-white border-t border-slate-100">
        <div className="container-default max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2563EB] mb-2 block">
              Tailored Solutions
            </span>
            <h2 className="text-3xl font-extrabold text-[#0F172A] mb-3">
              Industries & Organizations We Serve
            </h2>
            <p className="text-sm text-slate-500">
              We understand that a corporate law firm, an educational institution, and a faith-based ministry have fundamentally different requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {industries.map(ind => (
              <div
                key={ind.name}
                className="bg-slate-50/70 rounded-2xl p-6 border border-slate-100 hover:border-blue-200 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-100/70 text-[#2563EB] flex items-center justify-center mb-4">
                  <ind.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#0F172A] text-base mb-2">{ind.name}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{ind.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Strategic Integration Callout ─── */}
      <section className="section bg-[#0F172A] text-white">
        <div className="container-default max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">
            The BazionWeb Advantage
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-6">
            One engineering team, zero vendor finger-pointing
          </h2>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-10">
            When you build with BazionWeb, your designers, developers, maintenance specialists, and security engineers sit at the same table. No juggling disparate platforms while waiting for a freelancer to respond.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <D6Link href="/pricing" className="btn-primary px-8 py-3.5 text-xs">
              Review Pricing Architecture
              <ArrowRight className="w-4 h-4" />
            </D6Link>
            <D6Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl border border-white/20 text-white font-semibold hover:bg-white/10 transition-colors text-xs"
            >
              Book Technical Consultation
            </D6Link>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Service family view (legacy components/services/ServiceFamilyView.tsx) ──

/**
 * The per-family section view used by /services/{websites,ecommerce,
 * custom-systems,managed-technology,specialized-services}. All package prices
 * and plan tags come from the catalog-built `ServiceFamily` passed in.
 */
function ServiceFamilyView({ family }: { family: ServiceFamily }) {
  const openWizard = useWizard((s) => s.openWizard);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: family.faqs.map(f => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: typeof f.answer === "string" ? f.answer : f.answer.GLOBAL,
      },
    })),
  };

  return (
    <div className="bg-[#F8FAFC]">
      <JsonLd data={faqSchema} />

      {/* ─── Hero ─── */}
      <section className="bg-[#0F172A] pt-32 pb-20 text-white relative overflow-hidden">
        <div className="container-default relative z-10 max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            <Breadcrumbs
              trail={[
                { name: "Home", href: "/" },
                { name: "Services", href: "/services" },
                { name: family.name },
              ]}
            />
          </div>

          <span className="inline-block text-xs font-bold tracking-widest uppercase text-[#14B8A6] bg-teal-950/60 px-3.5 py-1 rounded-full border border-teal-800/40 mb-4">
            {family.badge}
          </span>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight">
            {family.name}
          </h1>

          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
            {family.heroSubtitle}
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => openWizard(SERVICE_WIZARD_PRESELECT[family.slug] ?? {})}
              className="btn-primary text-sm px-7 py-3.5 shadow-md shadow-teal-500/20 inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-teal-200" />
              <span>Configure Your Project Quote</span>
            </button>
            <D6Link
              href="/pricing"
              className="px-6 py-3.5 rounded-xl border border-slate-700 hover:border-slate-500 text-white text-sm font-semibold transition-colors"
            >
              Compare All Pricing
            </D6Link>
          </div>
        </div>
      </section>

      {/* ─── Who It Is For ─── */}
      <section className="py-20">
        <div className="container-default max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0D9488] mb-2 block">
              Organizational Fit
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0F172A] mb-3">
              Who This Service Is Engineered For
            </h2>
            <p className="text-xs md:text-sm text-slate-500">
              Select the package tier that aligns with your operational maturity and growth goals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {family.whoItsFor.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-black text-[#0D9488] mb-2">TIER 0{idx + 1}</div>
                  <h3 className="text-lg font-bold text-[#0F172A] mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-500 mb-6 leading-relaxed">{item.profile}</p>
                </div>
                <div className="pt-4 border-t border-slate-100 text-xs text-slate-700 font-semibold bg-teal-50/50 -mx-7 -mb-7 p-4 rounded-b-2xl">
                  {typeof item.fit === "string"
                    ? item.fit
                    : <MarketPriceText ke={item.fit.KE} global={item.fit.GLOBAL} />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Packages & Pricing Grid ─── */}
      <section className="py-20 bg-white border-y border-slate-200/80">
        <div className="container-default">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0D9488] mb-2 block">
              Transparent Commercial Packages
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-[#0F172A] mb-3">
              Included Deliverables & Fixed Rates
            </h2>
            <div className="flex items-center justify-center gap-2 text-xs md:text-sm text-slate-500 mt-2">
              <span>Commercial Price Book:</span>
              <strong className="text-[#0F172A] font-bold">
                <MarketPriceTag />
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {family.packages.map(pkg => {
              return (
                <div
                  key={pkg.id}
                  className={`bg-[#F8FAFC] rounded-2xl border-2 p-6 flex flex-col justify-between transition-all hover:shadow-xl ${
                    pkg.popular
                      ? "border-[#0D9488] bg-white shadow-md"
                      : "border-slate-200/80"
                  }`}
                >
                  <div>
                    {pkg.badge && (
                      <span
                        className={`inline-block text-[10px] font-extrabold px-3 py-0.5 rounded-full uppercase tracking-wider mb-2 ${
                          pkg.popular ? "bg-[#0D9488] text-white" : "bg-[#0F172A] text-white"
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    )}
                    <h3 className="font-bold text-[#0F172A] text-lg mb-1">{pkg.name}</h3>
                    <div className="text-2xl font-black text-[#0F172A] mb-1">
                      <MarketPriceText ke={pkg.priceKenya} global={pkg.priceIntl} />
                    </div>
                    <div className="text-xs font-semibold text-[#0D9488] mb-1">{pkg.pagesOrScale}</div>
                    <div className="text-[11px] text-slate-400 mb-4">{pkg.timeline} · {pkg.warranty}</div>
                    <p className="text-xs text-slate-500 leading-relaxed mb-6 min-h-[2.5rem]">
                      {pkg.description}
                    </p>

                    <div className="mb-6">
                      <button
                        type="button"
                        onClick={() => openWizard(packageWizardPreselect(family.slug, pkg))}
                        className={
                          pkg.popular
                            ? "btn-primary w-full justify-center text-xs py-2.5 shadow-sm"
                            : "btn-secondary w-full justify-center text-xs py-2.5"
                        }
                      >
                        Select {pkg.name}
                      </button>
                    </div>

                    <div className="space-y-2 border-t border-slate-200/70 pt-4 text-xs text-slate-600">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Deliverables:
                      </div>
                      {pkg.deliverables.map((del, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{del}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Key Engineering Capabilities ─── */}
      <section className="py-20 bg-[#F8FAFC]">
        <div className="container-default max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0D9488] mb-2 block">
              Engineering Architecture
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0F172A] mb-3">
              Standard Across Every Build
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {family.keyFeatures.map((feat, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-xs">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#0D9488] font-bold text-sm flex items-center justify-center mb-3">
                  0{idx + 1}
                </div>
                <h3 className="text-base font-bold text-[#0F172A] mb-2">{feat.title}</h3>
                <p className="text-xs md:text-sm text-slate-600 leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>

          {/* Add-ons & Out of scope grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Add-ons */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-xs">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F172A] mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#0D9488]" />
                <span>Optional Modular Add-Ons</span>
              </h3>
              <div className="space-y-3">
                {family.modularAddons.map((addon, i) => {
                  return (
                    <div key={i} className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div>
                        <div className="font-bold text-slate-800">{addon.name}</div>
                        <div className="text-slate-400">{addon.description}</div>
                      </div>
                      <div className="font-black text-[#0D9488] shrink-0 ml-3">
                        <MarketPriceText ke={addon.priceKenya} global={addon.priceIntl} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scope Boundaries */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-xs">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F172A] mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span>Explicit Scope Boundaries</span>
              </h3>
              <div className="space-y-2.5 text-xs text-slate-600">
                {family.outOfScope.map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-400">
                Clear boundaries protect your project timeline and prevent unexpected costs.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FAQs ─── */}
      <section className="py-20 bg-white border-t border-slate-200/80">
        <div className="container-default max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0D9488] mb-2 block">
              Operational Answers
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0F172A] mb-3">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {family.faqs.map((faq, i) => (
              <div key={i} className="bg-[#F8FAFC] rounded-2xl p-6 border border-slate-200/80">
                <div className="flex items-start gap-3">
                  <HelpCircle className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] mb-2">{faq.question}</h3>
                    <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
                      {typeof faq.answer === "string"
                        ? faq.answer
                        : <MarketPriceText ke={faq.answer.KE} global={faq.answer.GLOBAL} />}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Bottom CTA ─── */}
      <section className="bg-[#0F172A] py-16 text-white text-center">
        <div className="container-default max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-black mb-4">
            Let&apos;s build your {family.name.toLowerCase()}
          </h2>
          <p className="text-slate-300 text-sm mb-8">
            Backed by our 100% Client Ownership Guarantee, itemized scope quotation, and included defect warranty.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => openWizard(SERVICE_WIZARD_PRESELECT[family.slug] ?? {})}
              className="btn-primary text-sm px-8 py-3.5"
            >
              Start Free Assessment
            </button>
            <D6Link
              href="/contact"
              className="px-6 py-3.5 rounded-xl border border-slate-700 hover:border-slate-500 text-white text-sm font-semibold transition-colors"
            >
              Contact Engineering
            </D6Link>
          </div>
        </div>
      </section>
    </div>
  );
}

// ─── /services/development (legacy bespoke page) ─────────────────────────────

const developmentDeliverables = [
  { icon: Figma,      title: "UX/UI Design",          desc: "Full Figma wireframes and hi-fi mockups before a single line of code is written." },
  { icon: Code,       title: "Next.js Development",    desc: "Modern, type-safe Next.js 14 codebase. Server-side rendering, static generation, API routes." },
  { icon: Database,   title: "CMS Integration",        desc: "Strapi 5 CMS so your team can update content without needing a developer." },
  { icon: Search,     title: "SEO Architecture",       desc: "Semantic HTML, meta tags, structured data, sitemap, robots.txt — all configured from day one." },
  { icon: Smartphone, title: "Responsive Design",      desc: "Pixel-perfect on mobile, tablet, and desktop. Tested across major browsers." },
  { icon: Zap,        title: "Performance-first Build", desc: "Image optimization, lazy loading, CDN-ready. Lighthouse 95+ guaranteed at handoff." },
];

const developmentProcess = [
  { step: "01", title: "Discovery call",       desc: "We understand your business, goals, audience, and technical requirements." },
  { step: "02", title: "Proposal & scope",     desc: "Written proposal with page list, feature scope, timeline, and fixed price." },
  { step: "03", title: "Design (Figma)",        desc: "Wireframes → high-fidelity designs → your approval before build starts." },
  { step: "04", title: "Development",          desc: "Sprint-based build with staging deploy for your review at every milestone." },
  { step: "05", title: "QA & performance",     desc: "Cross-browser testing, accessibility check, Lighthouse audit, CMS training." },
  { step: "06", title: "Launch & handoff",     desc: "Production deploy, DNS cut-over, and 30-day post-launch support included." },
];

function DevelopmentServicePage() {
  const { market } = useD6Market();
  const openWizard = useWizard((s) => s.openWizard);
  const { offerings } = useD6Catalog();
  const isKe = market === "kenya";
  const launch = offeringBy(offerings, "website-launch");

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Custom Website Design & Development",
          description: "Custom, responsive websites and web applications engineered on modern Next.js. CMS-integrated, mobile-first, SEO-ready, and built to convert visitors into clients.",
          url: "https://bazionweb.com/services/development",
          provider: { "@type": "Organization", "@id": "https://bazionweb.com/#organization", name: "BazionWeb" },
          areaServed: isKe ? "Kenya" : "Worldwide",
          offers: [
            {
              "@type": "Offer",
              name: launch?.name ?? "Launch Website",
              price: String((isKe ? launch?.priceKes : launch?.priceUsd) ?? 0),
              priceCurrency: isKe ? "KES" : "USD",
              url: "https://bazionweb.com/pricing",
            },
          ],
        }}
      />
      <section className="section bg-[#0F172A] pt-32">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Services", href: "/services" }, { name: "Website Development" }]} />
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-6">
            <Globe className="w-6 h-6 text-[#2563EB]" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Service</span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-5">Website Development</h1>
          <p className="text-lg text-slate-400 mb-8 max-w-2xl">
            Custom websites built on Next.js — fast, accessible, CMS-integrated, and scored 95+ on Lighthouse from the moment we hand them over.
          </p>
          <div className="flex flex-wrap gap-4">
            <D6Link href="/contact?service=new-website" className="btn-primary px-7 py-3">
              Get a quote <ArrowRight className="w-4 h-4" />
            </D6Link>
            <button
              type="button"
              onClick={() => openWizard()}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl border border-white/15 text-white font-semibold hover:bg-white/5 transition-all"
            >
              Estimate cost
            </button>
          </div>
        </div>
      </section>

      <section className="section bg-[#F8FAFC]">
        <div className="container-default">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#0F172A] mb-3">What&apos;s included in every build</h2>
            <p className="text-slate-500">No extras. No hidden charges. Every item below is standard.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {developmentDeliverables.map(d => (
              <div key={d.title} className="card p-6">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <d.icon className="w-5 h-5 text-[#2563EB]" />
                </div>
                <h3 className="font-bold text-[#0F172A] mb-2">{d.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{d.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-default max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#0F172A] mb-3">Our build process</h2>
            <p className="text-slate-500">6 stages, fixed timeline, no surprises.</p>
          </div>
          <div className="space-y-5">
            {developmentProcess.map(p => (
              <div key={p.step} className="flex gap-5">
                <div className="w-10 h-10 rounded-xl bg-[#0F172A] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                  {p.step}
                </div>
                <div>
                  <div className="font-bold text-[#0F172A] mb-1">{p.title}</div>
                  <p className="text-sm text-slate-500 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm bg-[#F8FAFC]">
        <div className="container-default max-w-3xl mx-auto">
          <div className="card p-8 flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Starting from</div>
              <div className="text-4xl font-black text-[#0F172A] mb-1">
                {catalogOfferingPrice(launch, isKe)}
              </div>
              <div className="text-slate-500 text-sm">Launch Website package · Custom & Business builds quoted transparently</div>
              <ul className="mt-4 space-y-1.5">
                {["Fixed-price contract", "Staging deploy for review", "Full source code ownership", "30-day post-launch support"].map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                    <Check className="w-3.5 h-3.5 text-[#22C55E]" /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 shrink-0">
              <D6Link href="/contact?service=new-website" className="btn-primary px-7">
                Start your build <ArrowRight className="w-4 h-4" />
              </D6Link>
              <button type="button" onClick={() => openWizard()} className="btn-secondary px-7">Estimate cost</button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── /services/maintenance (legacy bespoke page) ─────────────────────────────

const maintenanceTasks = [
  { icon: Package,    title: "CMS & Plugin Updates",  desc: "Core CMS, themes, and plugins updated monthly in a staging environment first — never applied live without testing." },
  { icon: AlertCircle,title: "Security Patches",      desc: "Critical patches applied within 72 hours of release. Zero-day vulnerabilities get emergency treatment." },
  { icon: Edit3,      title: "Content Updates",       desc: "Unlimited minor content changes on Growth+ plans: text, images, team members, contact details, new blog posts." },
  { icon: Activity,   title: "Health Checks",         desc: "Broken link scan, 404 audit, form testing, mobile render check, and database query review every month." },
  { icon: RefreshCw,  title: "Uptime Monitoring",     desc: "Continuous 60-second uptime checks with immediate alerting and escalation if anything goes offline." },
  { icon: FileText,   title: "Monthly Report",        desc: "A clean, readable PDF report every month — what was done, what was found, what's coming next." },
];

const whatsMinor = [
  "Text edits on any page", "Image or logo swap", "New team member added", "Contact info update",
  "Blog post published", "Testimonial added", "FAQ updated", "Social links changed",
  "Business hours updated", "Event announcement added",
];

const whatsNotMinor = [
  "New page design",  "New section/layout", "E-commerce feature", "Custom functionality",
  "Third-party integration", "Full rebrand",
];

function MaintenanceServicePage() {
  const { market } = useD6Market();
  const { plans } = useD6Catalog();
  const isKe = market === "kenya";
  const careEntry = cheapestCarePlan(plans);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Website Care & Monthly Maintenance",
          description: "Monthly CMS updates, security patches, health checks, content updates, and transparent monthly reporting. One team, one invoice.",
          url: "https://bazionweb.com/services/maintenance",
          provider: { "@type": "Organization", "@id": "https://bazionweb.com/#organization", name: "BazionWeb" },
          areaServed: isKe ? "Kenya" : "Worldwide",
          offers: [
            {
              "@type": "Offer",
              name: careEntry?.name ?? "Care Essential Plan",
              price: String(careEntry ? (isKe ? careEntry.priceMonthlyKes : careEntry.priceMonthly) : 0),
              priceCurrency: isKe ? "KES" : "USD",
              url: "https://bazionweb.com/pricing",
            },
          ],
        }}
      />
      <section className="section bg-[#0F172A] pt-32">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Services", href: "/services" }, { name: "Website Maintenance" }]} />

          <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-6">
            <Wrench className="w-6 h-6 text-purple-400" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Service</span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-5">Website Maintenance</h1>
          <p className="text-lg text-slate-400 mb-8 max-w-2xl">
            Monthly updates, patches, content changes, and health checks — all tested, documented, and delivered in a report. Your website never gets neglected.
          </p>
          <D6Link href="/contact?service=maintenance" className="btn-primary px-7 py-3">
            Get maintenance coverage <ArrowRight className="w-4 h-4" />
          </D6Link>
        </div>
      </section>

      <section className="section bg-[#F8FAFC]">
        <div className="container-default">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#0F172A] mb-3">What we do every month</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {maintenanceTasks.map(t => (
              <div key={t.title} className="card p-6">
                <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center mb-4">
                  <t.icon className="w-5 h-5 text-purple-600" />
                </div>
                <h3 className="font-bold text-[#0F172A] mb-2">{t.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-default max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-[#0F172A] mb-8">What counts as a &ldquo;minor content update&rdquo;?</h2>
          <p className="text-slate-500 mb-6">On Growth+ plans, unlimited minor updates are included. Here&apos;s how we define them:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6">
              <div className="text-xs font-bold text-[#22C55E] uppercase tracking-widest mb-4">✓ Minor — included</div>
              <ul className="space-y-2">
                {whatsMinor.map(i => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-600">
                    <Check className="w-3.5 h-3.5 text-[#22C55E] shrink-0" /> {i}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-6 border-dashed">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Scoped separately</div>
              <ul className="space-y-2">
                {whatsNotMinor.map(i => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-400">
                    <span className="w-3.5 h-3.5 shrink-0 text-center">→</span> {i}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-400 mt-4">These are quoted as one-time add-ons — usually a quick turnaround.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-sm bg-[#F8FAFC]">
        <div className="container-default max-w-3xl mx-auto">
          <div className="card p-8 border-l-4 border-[#2563EB]">
            <div className="flex flex-col md:flex-row md:items-center gap-6 justify-between">
              <div>
                <h3 className="font-bold text-[#0F172A] text-lg mb-1">Maintenance is included in all Cloud Care plans</h3>
                <p className="text-sm text-slate-500">
                  {isKe
                    ? `From ${catalogPlanMonthly(careEntry, true)}/mo. No setup fees. Monthly or discounted annual billing.`
                    : `From ${catalogPlanMonthly(careEntry, false)}/mo. No setup fees. Monthly or discounted annual billing.`}
                </p>
              </div>
              <div className="flex gap-3 shrink-0">
                <D6Link href="/pricing" className="btn-primary px-6">See plans <ArrowRight className="w-4 h-4" /></D6Link>
                <D6Link href="/contact" className="btn-secondary px-6">Ask a question</D6Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── /services/security (legacy bespoke page) ────────────────────────────────

const securityLayers = [
  { icon: Shield,       title: "WAF (Web Application Firewall)",  desc: "ModSecurity + Cloudflare WAF rules block SQLi, XSS, and OWASP Top 10 attacks before they reach your server." },
  { icon: Eye,          title: "Weekly Malware Scanning",         desc: "Automated malware detection scans every 7 days. Infected files quarantined and reported immediately." },
  { icon: Lock,         title: "SSL Monitoring & Rotation",       desc: "SSL certificates monitored for expiry. Auto-renewed via Let's Encrypt. Manual escalation for Cloudflare certificates." },
  { icon: AlertTriangle,title: "Intrusion Prevention (Fail2Ban)", desc: "Fail2Ban blocks IPs after repeated failed login attempts. SSH hardened with key-only access and non-standard ports." },
  { icon: FileSearch,   title: "Monthly Security Audit",          desc: "OWASP-aligned review of headers, permissions, dependencies, and access logs. Findings reported with severity ratings." },
  { icon: RefreshCw,    title: "Patch Management",                desc: "Critical CVEs patched within 72 hours. Security-only patches applied out-of-cycle without waiting for monthly maintenance." },
  { icon: Bell,         title: "Incident Response",               desc: "Documented IRP with P1 escalation: contain, eradicate, recover, report. Post-incident RCA delivered within 48 hours." },
];

function SecurityServicePage() {
  const { market } = useD6Market();
  const { offerings, plans } = useD6Catalog();
  const isKe = market === "kenya";
  // Standalone audit add-on + the entry care plan that ships security management.
  const securityAudit = offeringBy(offerings, "addon-security");
  const securityCare = cheapestCarePlanWith(plans, "hasSecurityMgmt");

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Managed Website Security & WAF Protection",
          description: "Proactive WAF rules, weekly malware scanning, automated SSL monitoring, and monthly security audits to protect your web presence from threats.",
          url: "https://bazionweb.com/services/security",
          provider: { "@type": "Organization", "@id": "https://bazionweb.com/#organization", name: "BazionWeb" },
          areaServed: isKe ? "Kenya" : "Worldwide",
          offers: [
            {
              "@type": "Offer",
              name: securityAudit?.name ?? "Security Add-on",
              price: String((isKe ? securityAudit?.priceKes : securityAudit?.priceUsd) ?? 0),
              priceCurrency: isKe ? "KES" : "USD",
              url: "https://bazionweb.com/pricing",
            },
          ],
        }}
      />
      <section className="section bg-[#0F172A] pt-32">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Services", href: "/services" }, { name: "Security Management" }]} />

          <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center mb-6">
            <Shield className="w-6 h-6 text-red-400" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Service</span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-5">Security Management</h1>
          <p className="text-lg text-slate-400 mb-8 max-w-2xl">
            Multi-layer, proactive security — WAF, malware scanning, intrusion prevention, SSL management, and monthly audits. We handle it so you don&apos;t find out about problems after the fact.
          </p>
          <D6Link href="/contact?service=security" className="btn-primary px-7 py-3">
            Secure your website <ArrowRight className="w-4 h-4" />
          </D6Link>
        </div>
      </section>

      <section className="section bg-[#F8FAFC]">
        <div className="container-default">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#0F172A] mb-3">7 layers of website security</h2>
            <p className="text-slate-500">Each layer addresses a different attack vector. Together they cover the full OWASP Top 10.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {securityLayers.map((l) => (
              <div key={l.title} className="card p-6 flex gap-4">
                <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center shrink-0 mt-0.5">
                  <l.icon className="w-4 h-4 text-red-500" />
                </div>
                <div>
                  <div className="font-bold text-[#0F172A] mb-1 text-sm">{l.title}</div>
                  <p className="text-xs text-slate-500 leading-relaxed">{l.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-default max-w-3xl mx-auto">
          <div className="bg-[#0F172A] rounded-2xl p-8">
            <h2 className="text-xl font-bold text-white mb-5">What we monitor, 24/7</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                "SSL certificate validity", "Failed login attempts", "WAF rule triggers",
                "Malware signatures", "File integrity changes", "Uptime & response codes",
                "Database query anomalies", "Backup completion status",
              ].map(item => (
                <div key={item} className="flex items-center gap-2 text-sm text-slate-300">
                  <Check className="w-3.5 h-3.5 text-[#14B8A6] shrink-0" /> {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-sm bg-[#F8FAFC]">
        <div className="container-default text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-[#0F172A] mb-3">
            {isKe
              ? `Security management from ${catalogPlanMonthly(securityCare, true)}/mo`
              : `Security management from ${catalogPlanMonthly(securityCare, false)}/mo`}
          </h2>
          <p className="text-slate-500 mb-6 text-sm">
            {isKe
              ? `Included in all Cloud Care plans. Standalone OWASP security audit & hardening from ${catalogOfferingPrice(securityAudit, true)}.`
              : `Included in all Cloud Care plans. Standalone OWASP security audit & hardening from ${catalogOfferingPrice(securityAudit, false)}.`}
          </p>
          <div className="flex gap-3 justify-center">
            <D6Link href="/pricing" className="btn-primary px-7">See plans <ArrowRight className="w-4 h-4" /></D6Link>
            <D6Link href="/contact?service=security" className="btn-secondary px-7">Book audit</D6Link>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── /services/performance (legacy bespoke page) ─────────────────────────────

const performanceOptimizations = [
  { icon: BarChart2, title: "Core Web Vitals Audit",   desc: "Full LCP, INP, and CLS measurement across mobile and desktop. We identify every bottleneck before touching code." },
  { icon: ImageIcon, title: "Image Optimization",       desc: "Conversion to WebP/AVIF, lazy loading, responsive srcsets, and blur-up placeholders. Images are typically the biggest win." },
  { icon: Globe,     title: "CDN & Caching Config",     desc: "Cloudflare cache rules, browser cache headers, and CDN preloading configured for maximum cache hit rates." },
  { icon: Database,  title: "Database Query Review",    desc: "Slow query detection, index optimisation, and N+1 query elimination. Applied where dynamic content is the bottleneck." },
  { icon: Server,    title: "Server-side Optimisation", desc: "PHP/Node.js runtime tuning, OPcache configuration, connection pooling, and memory limit optimisation." },
  { icon: TrendingUp,title: "Before/After Report",   desc: "Lighthouse scores, Core Web Vitals readings, and load time measurements before and after — so you see exactly what changed." },
];

const performanceTargets = [
  { metric: "Lighthouse Performance", target: "95+", unit: "/100" },
  { metric: "LCP (Largest Contentful Paint)", target: "< 2.5s", unit: "" },
  { metric: "INP (Interaction to Next Paint)", target: "< 200ms", unit: "" },
  { metric: "CLS (Cumulative Layout Shift)", target: "< 0.1", unit: "" },
  { metric: "Time to First Byte (TTFB)", target: "< 800ms", unit: "" },
  { metric: "Total Blocking Time", target: "< 300ms", unit: "" },
];

function PerformanceServicePage() {
  const { market } = useD6Market();
  const { offerings, plans } = useD6Catalog();
  const isKe = market === "kenya";
  // Standalone speed pass add-on + the entry care plan that ships performance optimization.
  const speedPass = offeringBy(offerings, "addon-speed");
  const performanceCare = cheapestCarePlanWith(plans, "hasPerformanceOpt");

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Website Performance & Core Web Vitals Optimization",
          description: "Core Web Vitals tuning, Lighthouse 95+ targets, image compression, CDN caching, and database query optimization for faster Google rankings.",
          url: "https://bazionweb.com/services/performance",
          provider: { "@type": "Organization", "@id": "https://bazionweb.com/#organization", name: "BazionWeb" },
          areaServed: isKe ? "Kenya" : "Worldwide",
          offers: [
            {
              "@type": "Offer",
              name: speedPass?.name ?? "Performance Audit & Fix",
              price: String((isKe ? speedPass?.priceKes : speedPass?.priceUsd) ?? 0),
              priceCurrency: isKe ? "KES" : "USD",
              url: "https://bazionweb.com/pricing",
            },
          ],
        }}
      />
      <section className="section bg-[#0F172A] pt-32">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Services", href: "/services" }, { name: "Performance Optimization" }]} />

          <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center mb-6">
            <Zap className="w-6 h-6 text-yellow-400" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Service</span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-5">Performance Optimization</h1>
          <p className="text-lg text-slate-400 mb-8 max-w-2xl">
            Faster pages rank better, convert better, and retain users better. We target Lighthouse 95+ with measurable before/after proof — not just promises.
          </p>
          <D6Link href="/contact?service=performance" className="btn-primary px-7 py-3">
            Speed up your site <ArrowRight className="w-4 h-4" />
          </D6Link>
        </div>
      </section>

      <section className="section bg-[#F8FAFC]">
        <div className="container-default">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A] mb-8">What we optimise</h2>
              <div className="space-y-5">
                {performanceOptimizations.map(o => (
                  <div key={o.title} className="flex gap-4">
                    <div className="w-9 h-9 rounded-lg bg-yellow-50 flex items-center justify-center shrink-0 mt-0.5">
                      <o.icon className="w-4 h-4 text-yellow-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-[#0F172A] mb-1 text-sm">{o.title}</div>
                      <p className="text-xs text-slate-500 leading-relaxed">{o.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-7">
              <h3 className="font-bold text-[#0F172A] mb-6">Our performance targets</h3>
              <div className="space-y-4">
                {performanceTargets.map(t => (
                  <div key={t.metric} className="flex items-center justify-between border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                    <span className="text-sm text-slate-500">{t.metric}</span>
                    <span className="font-bold text-[#22C55E] text-sm">{t.target}{t.unit}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-3 bg-slate-50 rounded-xl text-xs text-slate-400">
                Targets are goals, not guaranteed minimums — actual scores depend on your existing content and third-party scripts. We discuss realistic expectations in our assessment.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-sm bg-[#0F172A]">
        <div className="container-default text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-3">
            {isKe
              ? `Performance optimization from ${catalogPlanMonthly(performanceCare, true)}/mo`
              : `Performance optimization from ${catalogPlanMonthly(performanceCare, false)}/mo`}
          </h2>
          <p className="text-slate-400 mb-6 text-sm">
            {isKe
              ? `Included in Care Business & Professional plans. Standalone Core Web Vitals speed pass from ${catalogOfferingPrice(speedPass, true)}.`
              : `Included in Care Business & Professional plans. Standalone Core Web Vitals speed pass from ${catalogOfferingPrice(speedPass, false)}.`}
          </p>
          <div className="flex gap-3 justify-center">
            <D6Link href="/pricing" className="btn-primary px-7">See plans <ArrowRight className="w-4 h-4" /></D6Link>
            <D6Link href="/contact?service=performance" className="inline-flex items-center gap-2 px-7 py-3 rounded-xl border border-white/15 text-white font-semibold hover:bg-white/5 transition-all">Book audit</D6Link>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── /services/support (legacy bespoke page) ─────────────────────────────────

const supportPriorities = [
  { level: "P1", label: "Critical", def: "Site completely down or payment processing broken", color: "badge-red", times: ["1 hr", "30 min", "15 min", "5 min"] },
  { level: "P2", label: "High",     def: "Major feature broken; significant user impact",     color: "badge-yellow", times: ["4 hrs", "2 hrs", "1 hr", "30 min"] },
  { level: "P3", label: "Normal",   def: "Minor feature broken; workaround available",        color: "badge-blue", times: ["1 day", "4 hrs", "4 hrs", "2 hrs"] },
  { level: "P4", label: "Low",      def: "Cosmetic issue; general question; enhancement",     color: "badge-slate", times: ["2 days", "1 day", "8 hrs", "4 hrs"] },
];

const supportChannels = [
  { icon: MessageSquare, title: "Support tickets",    desc: "Zammad-powered ticket system via your client portal. Full history, attachments, internal notes, and SLA tracking." },
  { icon: FileText,      title: "Monthly SLA report", desc: "Every month you receive a report showing response times vs SLA targets for every ticket you raised." },
  { icon: Users,         title: "Real engineers",     desc: "Every ticket is handled by a trained engineer — not a tier-1 call centre agent reading from a script." },
  { icon: AlertTriangle, title: "Escalation matrix",  desc: "P1 tickets auto-escalate to senior engineers if not acknowledged within the SLA window. No ticket falls through the cracks." },
  { icon: CheckCircle,   title: "Post-incident RCA",  desc: "Every P1 incident gets a Root Cause Analysis delivered within 48 hours of resolution." },
  { icon: Clock,         title: "SLA enforcement",    desc: "SLA breaches auto-trigger service credits applied to your next invoice — you don't have to ask." },
];

function SupportServicePage() {
  const { market } = useD6Market();
  const { offerings, plans: catalogPlans } = useD6Catalog();
  const isKe = market === "kenya";
  const plans = ["Starter", "Growth", "Business", "Enterprise"];
  const careEssential = planByName(catalogPlans, "CARE", "Care Essential") ?? cheapestCarePlan(catalogPlans);
  const hourlySupport = offeringBy(offerings, "addon-hours");
  const growthPlan = planByName(catalogPlans, "HOSTING", "Growth");

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Technical Support & Incident Response",
          description: "Real systems engineers, SLA-backed P1 emergency response, proactive monitoring, and direct escalation. No chatbots, no ticket black holes.",
          url: "https://bazionweb.com/services/support",
          provider: { "@type": "Organization", "@id": "https://bazionweb.com/#organization", name: "BazionWeb" },
          areaServed: isKe ? "Kenya" : "Worldwide",
          offers: [
            {
              "@type": "Offer",
              name: growthPlan ? `Support – ${growthPlan.name} Plan` : "Support – Growth Plan",
              price: String(growthPlan ? (isKe ? growthPlan.priceMonthlyKes : growthPlan.priceMonthly) : 0),
              priceCurrency: isKe ? "KES" : "USD",
              url: "https://bazionweb.com/pricing",
            },
          ],
        }}
      />
      <section className="section bg-[#0F172A] pt-32">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Services", href: "/services" }, { name: "24/7 Technical Support" }]} />
          <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-6">
            <LifeBuoy className="w-6 h-6 text-green-400" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Service</span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-5">24/7 Technical Support</h1>
          <p className="text-lg text-slate-400 mb-8 max-w-2xl">
            Real engineers. SLA-backed response times. No bots, no runarounds, no &ldquo;have you tried turning it off and on again.&rdquo; When something breaks, we own it.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <D6Link href="/contact" className="btn-primary px-7 py-3">
              Talk to a human <ArrowRight className="w-4 h-4" />
            </D6Link>
            <WhatsAppLink
              source="support_page"
              message="Hello BazionWeb Support, I need help with a technical support matter."
              className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl border border-white/15 text-white text-sm font-semibold hover:bg-white/5 transition-all"
              iconClassName="h-4 w-4 text-[#25D366]"
            >
              WhatsApp Desk ({SITE_CONTACT.whatsappDisplay})
            </WhatsAppLink>
          </div>
        </div>
      </section>

      <section className="section bg-[#F8FAFC]">
        <div className="container-default">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Response time SLAs by priority</h2>
            <p className="text-slate-500 text-sm">Response time = time to first meaningful reply from an engineer</p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-100 shadow-[var(--d6-shadow-card)]">
            <table className="min-w-full bg-white">
              <thead>
                <tr className="bg-[#0F172A]">
                  <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wide">Priority</th>
                  <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wide w-56">Situation</th>
                  {plans.map(p => (
                    <th key={p} className="text-center px-4 py-4 text-sm font-bold text-white">{p}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {supportPriorities.map(row => (
                  <tr key={row.level} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4">
                      <span className={`badge ${row.color} mr-2`}>{row.level}</span>
                      <span className="text-xs text-slate-400">{row.label}</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 max-w-xs">{row.def}</td>
                    {row.times.map((t, i) => (
                      <td key={i} className="px-4 py-4 text-center text-sm font-semibold text-[#0F172A]">{t}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-default">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-[#0F172A] mb-2">How our support works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {supportChannels.map(c => (
              <div key={c.title} className="card p-6">
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center mb-4">
                  <c.icon className="w-5 h-5 text-[#22C55E]" />
                </div>
                <h3 className="font-bold text-[#0F172A] mb-2 text-sm">{c.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm bg-[#0F172A]">
        <div className="container-default text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-3">Support is included in every plan</h2>
          <p className="text-slate-400 mb-6 text-sm">
            {isKe
              ? `Included in ${careEssential?.name ?? "Care Essential"} (${catalogPlanMonthly(careEssential, true)}/mo) and above, or on-demand at ${catalogOfferingPrice(hourlySupport, true)}/hr.`
              : `Included in ${careEssential?.name ?? "Care Essential"} (${catalogPlanMonthly(careEssential, false)}/mo) and above, or on-demand at ${catalogOfferingPrice(hourlySupport, false)}/hr.`}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <D6Link href="/pricing" className="btn-primary px-7">View SLA by plan <ArrowRight className="w-4 h-4" /></D6Link>
            <D6Link href="/contact" className="inline-flex items-center gap-2 px-7 py-3 rounded-xl border border-white/15 text-white font-semibold hover:bg-white/5 transition-all">Submit a ticket</D6Link>
            <WhatsAppLink
              source="support_page"
              message="Hello BazionWeb Support, I need help with a technical support matter."
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#25D366] hover:bg-[#1EBE5A] text-white font-semibold transition-all"
              iconClassName="h-4 w-4"
            >
              Chat on WhatsApp
            </WhatsAppLink>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Service detail router (SPA equivalent of the legacy file routes) ────────

function ServiceNotFound() {
  return (
    <section className="min-h-[70vh] bg-[#0F172A] flex items-center justify-center px-4 pt-20">
      <div className="text-center max-w-lg">
        <div className="text-8xl font-black text-white/10 mb-2 leading-none">404</div>
        <h1 className="text-2xl font-bold text-white mb-3">Service not found</h1>
        <p className="text-slate-400 mb-10 leading-relaxed">
          This service doesn&apos;t exist — or has been moved. Let&apos;s get you back to the catalog.
        </p>
        <D6Link href="/services" className="btn-primary px-6 py-3">
          Back to services
        </D6Link>
      </div>
    </section>
  );
}

export function ServiceDetailPage({ slug }: { slug: string }) {
  const { serviceFamiliesData } = useD6Catalog();

  // Legacy /services/hosting redirected to /services/maintenance.
  const isHostingRedirect = slug === "hosting";
  useEffect(() => {
    if (isHostingRedirect) navigateD6("/services/maintenance");
  }, [isHostingRedirect]);

  if (isHostingRedirect) return null;

  const family = serviceFamiliesData[slug];
  if (family) return <ServiceFamilyView family={family} />;

  switch (slug) {
    case "development":
      return <DevelopmentServicePage />;
    case "maintenance":
      return <MaintenanceServicePage />;
    case "security":
      return <SecurityServicePage />;
    case "performance":
      return <PerformanceServicePage />;
    case "support":
      return <SupportServicePage />;
    default:
      return <ServiceNotFound />;
  }
}
