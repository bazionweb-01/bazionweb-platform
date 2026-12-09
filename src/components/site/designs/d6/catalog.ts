"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — CATALOG ADAPTER (single source of truth for every price & package)
//
// Re-exports the legacy pricing surface (`pricingData.ts`, `priceBooks.ts`,
// `plans.ts`, `servicesFamilyData.ts`, `solutionsData.ts`) with the SAME export
// names + TypeScript shapes the ported components import — but with every VALUE
// derived from the platform catalog (`../data` + `/api/v1/public/catalog` via
// useCatalog). No component ever hardcodes a price: everything flows through
// the pure builders below.
// ─────────────────────────────────────────────────────────────────────────────

import { useMemo } from "react";
import {
  Globe,
  ShoppingCart,
  Cpu,
  Server,
  Shield,
  type LucideIcon,
} from "lucide-react";
import {
  FALLBACK_OFFERINGS,
  FALLBACK_PLANS,
  type CatalogOffering,
  type CatalogPlan,
} from "../data";
import { useCatalog } from "@/hooks/use-catalog";
import {
  D6_MARKETS,
  formatKes,
  formatUsd,
  type D6Market,
  type D6MarketCode,
} from "./lib";

// ─── Legacy types (pricingData.ts) ──────────────────────────────────────────

export type Market = D6Market;

export interface PricePoint {
  amount: number | null;
  currency: "KES" | "USD";
  formatted: string;
  period?: "one-time" | "month" | "year" | "starting";
}

export interface WebsitePlan {
  id: string;
  name: string;
  badge?: string;
  popular?: boolean;
  kenyaPrice: string;
  intlPrice: string;
  pages: string;
  timeline: string;
  revisions: string;
  support: string;
  description: string;
  targetAudience: string;
  deliverables: string[];
  ctaText: string;
  ctaHref: string;
  /** Platform catalog code — used for wizard preselection (openWizard({ code })). */
  code?: string;
}

export interface EcommercePlan {
  id: string;
  name: string;
  badge?: string;
  popular?: boolean;
  kenyaPrice: string;
  intlPrice: string;
  products: string;
  support: string;
  description: string;
  features: string[];
  ctaText: string;
  ctaHref: string;
  code?: string;
}

export interface CustomSystemTier {
  category: string;
  kenyaStarting: string;
  intlStarting: string;
  description: string;
  examples: string[];
  code?: string;
}

export interface CarePlan {
  id: string;
  name: string;
  badge?: string;
  popular?: boolean;
  kenyaPrice: string;
  intlPrice: string;
  hours: string;
  description: string;
  features: string[];
  ctaHref: string;
  ctaText?: string;
  code?: string;
  planName?: string;
}

export type HostingCycleTerm =
  | "monthly"
  | "quarterly"
  | "semi-annually"
  | "annually"
  | "biennially"
  | "triennially";

export interface HostingBillingCycle {
  term: HostingCycleTerm;
  label: string;
  durationMonths: number;
  kenyaPrice: string;
  intlPrice: string;
  kenyaMonthlyEquivalent: string;
  intlMonthlyEquivalent: string;
  discountBadge?: string;
  popular?: boolean;
}

export interface HostingPlan {
  id: string;
  name: string;
  badge?: string;
  popular?: boolean;
  kenyaPrice: string;
  intlPrice: string;
  billingPeriod: string;
  resources: string;
  support: string;
  description: string;
  features: string[];
  ctaText: string;
  ctaHref: string;
  billingCycles?: HostingBillingCycle[];
  planName?: string;
}

export interface DomainPlan {
  id: "domain-existing" | "domain-co-ke" | "domain-com" | "domain-org";
  name: string;
  badge?: string;
  popular?: boolean;
  isExisting?: boolean;
  kenyaPrice: string;
  intlPrice: string;
  rawKes: number;
  rawUsd: number;
  billingPeriod: "one-time" | "year";
  description: string;
  features: string[];
  code?: string;
}

export interface CommercialFlowStep {
  step: 1 | 2 | 3 | 4;
  id: "websites" | "domains" | "hosting" | "plans";
  title: string;
  shortTitle: string;
  subtitle: string;
  mandatory: boolean;
  badgeLabel: string;
}

export interface AddOnItem {
  id: string;
  name: string;
  category: "feature" | "integration" | "marketing" | "workflow";
  kenyaPrice: string;
  intlPrice: string;
  description: string;
  rawKes: number;
  rawUsd: number;
}

// ─── Legacy types (priceBooks.ts) ────────────────────────────────────────────

export type CommitmentCycle = HostingCycleTerm;

export interface BillingCycleMeta {
  cycle: CommitmentCycle;
  enumValue: "MONTHLY" | "QUARTERLY" | "SEMI_ANNUALLY" | "ANNUAL" | "BIENNIAL" | "TRIENNIAL";
  label: string;
  pillLabel: string;
  durationMonths: number;
  discountPct: number;
  popular?: boolean;
}

export const BILLING_CYCLES_META: BillingCycleMeta[] = [
  { cycle: "monthly", enumValue: "MONTHLY", label: "Monthly", pillLabel: "Monthly", durationMonths: 1, discountPct: 0 },
  { cycle: "quarterly", enumValue: "QUARTERLY", label: "Quarterly", pillLabel: "3 Months (-5%)", durationMonths: 3, discountPct: 5 },
  { cycle: "semi-annually", enumValue: "SEMI_ANNUALLY", label: "Bi-Annual", pillLabel: "6 Months (-10%)", durationMonths: 6, discountPct: 10 },
  { cycle: "annually", enumValue: "ANNUAL", label: "1 Year", pillLabel: "1 Year (-25%)", durationMonths: 12, discountPct: 25, popular: true },
  { cycle: "biennially", enumValue: "BIENNIAL", label: "2 Years", pillLabel: "2 Years (-32%)", durationMonths: 24, discountPct: 32 },
  { cycle: "triennially", enumValue: "TRIENNIAL", label: "3 Years", pillLabel: "3 Years (-40%)", durationMonths: 36, discountPct: 40 },
];

export interface BillingOption {
  cycle: CommitmentCycle;
  enumValue?: "MONTHLY" | "QUARTERLY" | "SEMI_ANNUALLY" | "ANNUAL" | "BIENNIAL" | "TRIENNIAL";
  label: string;
  periodMonths: number;
  amount: number;
  monthlyEquivalent: number;
  discountPct: number;
  savingsText?: string;
  popular?: boolean;
  formatted: string;
  formattedMonthly: string;
}

export type CommercialPriceCategory =
  | "website"
  | "ecommerce"
  | "custom"
  | "domain"
  | "care"
  | "hosting"
  | "addon"
  | "rate";

export interface CommercialPriceItem {
  productId: string;
  category: CommercialPriceCategory;
  name: string;
  amount: number;
  currency: "KES" | "USD" | "EUR" | "GBP";
  formatted: string;
  billingPeriod?: "one-time" | "month" | "quarter" | "half-year" | "year" | "starting";
  description?: string;
  deliverables?: string[];
  features?: string[];
  pages?: string;
  timeline?: string;
  supportWarranty?: string;
  badge?: string;
  popular?: boolean;
  billingOptions?: BillingOption[];
}

export interface PriceBook {
  id: string;
  marketCode: D6MarketCode;
  marketName: string;
  version: string;
  currency: "KES" | "USD" | "EUR" | "GBP";
  currencySymbol: string;
  effectiveFrom: string;
  effectiveUntil: string;
  status: "active" | "archived" | "draft";
  paymentRails: string[];
  items: Record<string, CommercialPriceItem>;
}

export type D6CurrencyCode = "KES" | "USD" | "EUR" | "GBP";

export function formatCurrency(amount: number, currency: D6CurrencyCode): string {
  if (currency === "KES") return `KSh ${amount.toLocaleString("en-KE")}`;
  if (currency === "EUR") return `€${amount.toLocaleString("en-IE")}`;
  if (currency === "GBP") return `£${amount.toLocaleString("en-GB")}`;
  return `$${amount.toLocaleString("en-US")}`;
}

export function getBillingCycleMeta(
  cycle: CommitmentCycle | BillingCycleMeta["enumValue"] | string,
): BillingCycleMeta {
  const norm = String(cycle || "").toLowerCase().replace(/_/g, "-");
  return (
    BILLING_CYCLES_META.find(
      (m) => m.cycle === norm || m.enumValue.toLowerCase() === norm.replace(/-/g, "_"),
    ) || BILLING_CYCLES_META[0]
  );
}

/**
 * Pure legacy calc, re-pointed at the platform plan prices: base monthly from
 * our `priceMonthly(Kes)`, annual canonical from our `priceAnnual(Kes)`.
 */
export function calculatePlanCyclePrice(
  baseMonthlyAmount: number,
  cycle: CommitmentCycle | BillingCycleMeta["enumValue"] | string,
  options?: {
    annualDiscountPct?: number;
    canonicalAnnualAmount?: number;
    isKes?: boolean;
    currency?: D6CurrencyCode;
  },
): {
  amount: number;
  monthlyEquivalent: number;
  discountPct: number;
  durationMonths: number;
  label: string;
  pillLabel: string;
  enumValue: BillingCycleMeta["enumValue"];
} {
  const meta = getBillingCycleMeta(cycle);
  const annualDiscount = options?.annualDiscountPct ?? (options?.canonicalAnnualAmount ? 25 : 20);
  const discount = meta.cycle === "annually" ? annualDiscount : meta.discountPct;
  const isKes = options?.isKes ?? (options?.currency ? options.currency === "KES" : true);

  let amount: number;
  let monthlyEquivalent: number;

  if (meta.cycle === "annually" && options?.canonicalAnnualAmount != null) {
    amount = options.canonicalAnnualAmount;
    monthlyEquivalent = Math.round(amount / 12);
  } else {
    monthlyEquivalent = isKes
      ? Math.round(baseMonthlyAmount * (1 - discount / 100))
      : Math.round(baseMonthlyAmount * (1 - discount / 100) * 100) / 100;
    amount = isKes
      ? Math.round(monthlyEquivalent * meta.durationMonths)
      : Math.round(monthlyEquivalent * meta.durationMonths * 100) / 100;
  }

  return {
    amount,
    monthlyEquivalent,
    discountPct: discount,
    durationMonths: meta.durationMonths,
    label: meta.label,
    pillLabel: meta.pillLabel,
    enumValue: meta.enumValue,
  };
}

export function generateBillingCycles(
  baseMonthlyAmount: number,
  currency: D6CurrencyCode,
  options?: { annualDiscountPct?: number; canonicalAnnualAmount?: number },
): BillingOption[] {
  const isKes = currency === "KES";
  const annualDiscount = options?.annualDiscountPct ?? (options?.canonicalAnnualAmount ? 25 : 20);

  return BILLING_CYCLES_META.map((meta) => {
    const calc = calculatePlanCyclePrice(baseMonthlyAmount, meta.cycle, {
      annualDiscountPct: annualDiscount,
      canonicalAnnualAmount: options?.canonicalAnnualAmount,
      isKes,
    });

    const formattedMonthly = `${formatCurrency(calc.monthlyEquivalent, currency)}/mo`;
    const formatted =
      meta.durationMonths === 1
        ? formattedMonthly
        : `${formatCurrency(calc.amount, currency)} / ${meta.durationMonths} mos`;

    return {
      cycle: meta.cycle,
      enumValue: meta.enumValue,
      label: `${meta.label} (${meta.durationMonths} ${meta.durationMonths === 1 ? "Month" : "Months"})`,
      periodMonths: meta.durationMonths,
      amount: calc.amount,
      monthlyEquivalent: calc.monthlyEquivalent,
      discountPct: calc.discountPct,
      savingsText: calc.discountPct > 0 ? `Save ${calc.discountPct}%` : "Standard rate",
      popular: meta.popular,
      formatted,
      formattedMonthly,
    };
  });
}

const HOSTING_CYCLE_SUFFIX: Record<CommitmentCycle, string> = {
  monthly: "monthly",
  quarterly: "quarterly",
  "semi-annually": "semiannual",
  annually: "annual",
  biennially: "biennial",
  triennially: "triennial",
};

/**
 * Resolves the cycle-specific product ID for a managed hosting selection.
 */
export function resolveHostingCycleProductId(baseSlug: string, cycle: CommitmentCycle): string {
  const clean = (baseSlug || "").trim().toLowerCase();
  if (cycle === "annually") return clean;
  const suffix = HOSTING_CYCLE_SUFFIX[cycle];
  return suffix ? `${clean}-${suffix}` : clean;
}

/**
 * Legacy → platform alias map: short/unprefixed rate-card IDs always normalize
 * to the platform catalog offering code.
 */
export const CATALOG_PRODUCT_ALIASES: Record<string, string> = {
  // Websites
  existing: "website-existing",
  "existing-website": "website-existing",
  byow: "website-existing",
  launch: "website-launch",
  "pkg-launch": "website-launch",
  "website-starter": "website-launch",
  business: "website-business",
  "pkg-business": "website-business",
  professional: "website-professional",
  "pkg-professional": "website-professional",
  "website-pro": "website-professional",
  pro: "website-professional",
  corporate: "website-corporate",
  "website-enterprise": "website-corporate",
  "pkg-custom-app": "website-corporate",
  "admin-hub": "website-admin-hub",
  "service-admin-hub-pro": "website-admin-hub",
  "addon-admin-dashboard": "website-admin-hub",
  "admin-dashboard": "website-admin-hub",
  // E-commerce
  "ecom-starter": "ecommerce-starter",
  "pkg-ecommerce": "ecommerce-starter",
  "ecom-business": "ecommerce-business",
  "pkg-ecommerce-business": "ecommerce-business",
  "ecom-pro": "ecommerce-enterprise",
  "ecommerce-pro": "ecommerce-enterprise",
  "pkg-ecommerce-enterprise": "ecommerce-enterprise",
  // Custom systems
  discovery: "custom-blueprint",
  "custom-tier-0": "custom-blueprint",
  portals: "custom-portal",
  "custom-tier-1": "custom-portal",
  "chms-crm": "custom-institutional",
  "custom-tier-2": "custom-institutional",
  "school-lms": "custom-institutional",
  "custom-tier-3": "custom-platform",
  // Domains
  "domain-existing": "domain-connect",
  // Add-ons (legacy rate-card IDs → platform addon codes)
  "extra-page": "addon-page",
  "addon-extra-page": "addon-page",
  "extra-landing-page": "addon-landing",
  "addon-landing-page": "addon-landing",
  "blog-news": "addon-blog",
  "blog-setup": "addon-blog",
  "addon-blog-setup": "addon-blog",
  "advanced-form": "addon-form",
  "addon-advanced-form": "addon-form",
  "document-hub": "addon-docs",
  "booking-system": "addon-booking",
  "addon-booking-system": "addon-booking",
  "payment-gateway": "addon-card-gateway",
  "addon-multi-currency": "addon-card-gateway",
  "mpesa-integration": "addon-mpesa",
  "addon-mpesa-integration": "addon-mpesa",
  newsletter: "addon-newsletter",
  "advanced-seo": "addon-seo-launch",
  "addon-advanced-seo": "addon-seo-launch",
  "addon-seo-audit": "addon-seo-launch",
  copywriting: "addon-copy",
  // NOTE: no "migration" alias — migration is free with Bazion hosting and is
  // never sold as a paid add-on (single source of truth: POLICIES.migration).
  "extra-revision": "addon-hours",
  "custom-api": "addon-pdf",
  multilingual: "addon-multilingual",
  "branded-sms": "addon-sms",
  "addon-branded-sms": "addon-sms",
  "sms-integration": "addon-sms",
  "custom-sender-id": "addon-sms",
};

export function normalizeCatalogProductId(productId: string): string {
  const clean = (productId || "").trim();
  if (!clean) return clean;
  return CATALOG_PRODUCT_ALIASES[clean] || CATALOG_PRODUCT_ALIASES[clean.toLowerCase()] || clean;
}

/** Legacy plan ids → platform wizard preselections. */
export const LEGACY_TO_CODE: Record<
  string,
  { family: string; code?: string; planName?: string }
> = {
  // Websites
  existing: { family: "WEBSITE", code: "website-existing" },
  launch: { family: "WEBSITE", code: "website-launch" },
  business: { family: "WEBSITE", code: "website-business" },
  professional: { family: "WEBSITE", code: "website-professional" },
  pro: { family: "WEBSITE", code: "website-professional" },
  corporate: { family: "WEBSITE", code: "website-corporate" },
  "admin-hub": { family: "WEBSITE", code: "website-admin-hub" },
  // E-commerce
  "ecom-starter": { family: "ECOMMERCE", code: "ecommerce-starter" },
  "ecom-business": { family: "ECOMMERCE", code: "ecommerce-business" },
  "ecom-pro": { family: "ECOMMERCE", code: "ecommerce-enterprise" },
  // Custom systems
  discovery: { family: "CUSTOM_SYSTEM", code: "custom-blueprint" },
  portals: { family: "CUSTOM_SYSTEM", code: "custom-portal" },
  "chms-crm": { family: "CUSTOM_SYSTEM", code: "custom-institutional" },
  "school-lms": { family: "CUSTOM_SYSTEM", code: "custom-institutional" },
  // Care plans (plan-name based preselection)
  "care-essential": { family: "CARE", planName: "Care Essential" },
  "care-business": { family: "CARE", planName: "Care Business" },
  "care-professional": { family: "CARE", planName: "Care Professional" },
  "care-pro": { family: "CARE", planName: "Care Professional" },
  "care-enterprise": { family: "CARE", planName: "Care Enterprise" },
  // Hosting plans (plan-name based preselection)
  "host-essential": { family: "HOSTING", planName: "Starter" },
  "host-business": { family: "HOSTING", planName: "Growth" },
  "host-professional": { family: "HOSTING", planName: "Business" },
  "host-pro": { family: "HOSTING", planName: "Business" },
  "host-cloud": { family: "HOSTING", planName: "Enterprise" },
  starter: { family: "HOSTING", planName: "Starter" },
  growth: { family: "HOSTING", planName: "Growth" },
};

// ─── Static marketing copy (no prices — safe to port verbatim) ───────────────

export const COMMERCIAL_FLOW_STEPS: CommercialFlowStep[] = [
  {
    step: 1,
    id: "websites",
    title: "1. Website / App & Add-Ons",
    shortTitle: "1. Website & Add-Ons",
    subtitle: "Start with an existing website (bring your own) or pick a new build package, plus any optional add-ons.",
    mandatory: true,
    badgeLabel: "Step 1 · Required",
  },
  {
    step: 2,
    id: "domains",
    title: "2. Domain Name",
    shortTitle: "2. Domain",
    subtitle: "Connect a domain you already own or register a new .co.ke, .com, or .org domain.",
    mandatory: true,
    badgeLabel: "Step 2 · Required",
  },
  {
    step: 3,
    id: "hosting",
    title: "3. Managed Hosting Package",
    shortTitle: "3. Hosting",
    subtitle: "Choose your cloud container & SSL hosting tier for fast, reliable online visibility.",
    mandatory: true,
    badgeLabel: "Step 3 · Required",
  },
  {
    step: 4,
    id: "plans",
    title: "4. Website Care & Maintenance Plan",
    shortTitle: "4. Care Plan (Required)",
    subtitle: "Ongoing updates, backups, security & priority developer hours — every Bazion site ships with a care plan.",
    mandatory: true,
    badgeLabel: "Step 4 · Required",
  },
];

export const PRICING_PRINCIPLES = [
  {
    title: "100% Client Ownership",
    description:
      "You own your domain, website code, visual assets, customer data, and accounts. BazionWeb never holds domains or code hostage.",
  },
  {
    title: "Transparent Documented Scope",
    description:
      "Every project receives a detailed scope, milestone plan, and quotation. No surprise invoices or hidden maintenance penalties.",
  },
  {
    title: "Third-Party Cost Clarity",
    description:
      "Domain registrations, premium plugins, cloud hosting fees, SMS gateways, and payment gateway charges are billed at cost with zero hidden markups.",
  },
  {
    title: "Structured Milestone Payments",
    description:
      "Standard projects operate on a 50% deposit and 50% on final launch sign-off. Larger enterprise projects follow structured 40% → 30% → 20% → 10% delivery milestones.",
  },
  {
    title: "Defect Warranty & Included Support",
    description:
      "Every build includes a dedicated post-launch support window (Launch: 14 days, Business: 30 days, Professional: 60 days, Corporate: 90 days) to guarantee peace of mind.",
  },
  {
    title: "No Mandatory Long-Term Lock-in",
    description:
      "You are free to host or maintain your website independently after launch, or subscribe to our managed care plans for hassle-free reliability.",
  },
] as const;

// ─── plans.ts port (marketing copy only — IDs and prices come from the catalog) ──

export interface PlanMarketing {
  description: string;
  features: string[];
  color: string;
  accent: string;
}

export const PLAN_MARKETING: Record<string, PlanMarketing> = {
  starter: {
    description: "SSL, daily backups, and continuous monitoring. Everything to stay online reliably.",
    features: ["Cloud Deployment Configuration", "Auto SSL Certificates", "Daily Automated Backups", "Continuous Uptime Checks", "Email Support"],
    color: "from-slate-600 to-slate-700",
    accent: "text-slate-300 border-slate-500/40 bg-slate-500/10",
  },
  growth: {
    description: "Adds full maintenance, WAF security management, and priority response to your stack.",
    features: ["Everything in Starter", "Monthly Core & Plugin Updates", "Web Application Firewall (WAF)", "Malware Scanning & Cleanup", "30-Minute P1 Response Support"],
    color: "from-blue-600 to-blue-700",
    accent: "text-blue-400 border-blue-500/40 bg-blue-500/10",
  },
  business: {
    description: "Complete lifecycle management. Performance optimization, unlimited updates, strategy calls.",
    features: ["Everything in Growth", "Unlimited Minor Content Updates", "Core Web Vitals Optimization", "Staging Environment Setup", "15-Minute P1 Response Support"],
    color: "from-indigo-600 to-blue-700",
    accent: "text-indigo-400 border-indigo-500/40 bg-indigo-500/10",
  },
  enterprise: {
    description: "Custom coverage, dedicated account manager, quarterly reviews and security testing.",
    features: ["Dedicated Technical Account Manager", "Priority High-Availability Monitoring", "Quarterly Security Reviews", "Annual Disaster Recovery Drills", "Fast Urgent Escalation"],
    color: "from-amber-600 to-orange-700",
    accent: "text-amber-400 border-amber-500/40 bg-amber-500/10",
  },
  "care-essential": {
    description: "Peace-of-mind maintenance: monthly CMS updates, verified offsite backups, uptime monitoring, and 1 hour developer support.",
    features: ["Monthly CMS & Security Patch Updates", "Verified Offsite Backups & Restore Drills", "24/7 Uptime & SSL Monitoring", "1 Hour Developer Support / Month", "Monthly Digital Health Summary"],
    color: "from-teal-600 to-emerald-600",
    accent: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
  },
  "care-business": {
    description: "Proactive management with weekly update cycles, daily backups, WAF defense, SEO health audits, and 2 priority hours.",
    features: ["Everything in Care Essential", "Weekly Updates & Compatibility Testing", "Daily Automated Encrypted Backups", "WAF Security & Core Web Vitals Tuning", "Up to 2 Priority Engineering Hours / Month"],
    color: "from-blue-600 to-indigo-600",
    accent: "text-blue-400 border-blue-500/40 bg-blue-500/10",
  },
  "care-professional": {
    description: "Full digital engineering partnership with active code support, staging rollbacks, penetration monitoring, and 5 engineering hours.",
    features: ["Everything in Care Business", "Proactive Security & Penetration Monitoring", "On-Demand Staging Backups & Rollbacks", "Up to 5 Dedicated Engineering Hours / Month", "Priority Emergency Response (15-min P1 SLA)"],
    color: "from-violet-600 to-purple-600",
    accent: "text-violet-400 border-violet-500/40 bg-violet-500/10",
  },
  "care-enterprise": {
    description: "Dedicated SLA coverage for high-traffic e-commerce, SaaS, institutions, and portals with named account engineering.",
    features: ["Guaranteed 15-Minute P1 Incident Response", "Dedicated Named Technical Account Manager", "Disaster Recovery & Database Failover Drills", "Dedicated Monthly Engineering Sprint Allocation", "Quarterly Executive Architecture Reviews"],
    color: "from-amber-600 to-orange-700",
    accent: "text-amber-400 border-amber-500/40 bg-amber-500/10",
  },
};

export const DEFAULT_PLAN_SLUG = "care-business";

export function planMarketing(slug: string): PlanMarketing {
  return PLAN_MARKETING[slug] ?? PLAN_MARKETING[DEFAULT_PLAN_SLUG];
}

// ─── Derivation helpers ──────────────────────────────────────────────────────

function pick(offerings: CatalogOffering[], code: string): CatalogOffering | undefined {
  return offerings.find((o) => o.code === code);
}

function pickPlan(plans: CatalogPlan[], family: CatalogPlan["family"], name: string): CatalogPlan | undefined {
  return plans.find((p) => p.family === family && p.name === name);
}

function kesPrice(o: CatalogOffering | undefined): string {
  if (!o) return "Custom";
  if (o.priceKes === null || o.priceKes === undefined) return "Custom";
  if (o.billingPeriod === "quote") return o.priceKes > 0 ? `From ${formatKes(o.priceKes)}` : "Custom";
  if (o.priceKes === 0) return "Free";
  return formatKes(o.priceKes);
}

function usdPrice(o: CatalogOffering | undefined): string {
  if (!o) return "Custom";
  if (o.priceUsd === null || o.priceUsd === undefined) return "Custom";
  if (o.billingPeriod === "quote") return o.priceUsd > 0 ? `From ${formatUsd(o.priceUsd)}` : "Custom";
  if (o.priceUsd === 0) return "Free";
  return formatUsd(o.priceUsd);
}

function matchFeature(features: string[], pattern: RegExp): string | undefined {
  return features.find((f) => pattern.test(f));
}

function derivePages(o: CatalogOffering): string {
  const m = matchFeature(o.features, /pages/i);
  if (m) return m.replace(/\s*\(.*?\)\s*/g, "").trim();
  if (o.code === "website-existing") return "Existing Website / Web App";
  if (o.code === "website-admin-hub") return "Retrofit on your existing site";
  return "Custom scoped";
}

function deriveTimeline(o: CatalogOffering): string {
  const m =
    matchFeature(o.features, /\d+\s*[–-]\s*\d+\s*(working days|days|weeks)/i) ??
    matchFeature(o.features, /\d+\s*(working days|days|weeks)/i);
  if (m) return m;
  return "Custom schedule";
}

function deriveRevisions(o: CatalogOffering): string {
  const m = matchFeature(o.features, /revision/i);
  if (m) return m;
  return "Defined in proposal";
}

function deriveSupport(o: CatalogOffering): string {
  const m =
    matchFeature(o.features, /\d+-day[^,]*/i) ??
    matchFeature(o.features, /warranty/i) ??
    matchFeature(o.features, /support/i);
  if (m) return m;
  return "Post-launch support window";
}

function deriveProducts(o: CatalogOffering): string {
  const m = matchFeature(o.features, /products/i);
  if (m) return m;
  return "Enterprise scale";
}

// ─── Website plans (from WEBSITE offerings) ─────────────────────────────────

const WEBSITE_PLAN_IDS: Record<string, string> = {
  "website-existing": "existing",
  "website-launch": "launch",
  "website-business": "business",
  "website-professional": "professional",
  "website-corporate": "corporate",
  "website-admin-hub": "admin-hub",
};

const WEBSITE_PLAN_ORDER = [
  "website-existing",
  "website-launch",
  "website-business",
  "website-professional",
  "website-corporate",
  "website-admin-hub",
];

export function buildWebsitePlans(offerings: CatalogOffering[]): WebsitePlan[] {
  return WEBSITE_PLAN_ORDER.flatMap((code) => {
    const o = pick(offerings, code);
    if (!o) return [];
    return [
      {
        id: WEBSITE_PLAN_IDS[code],
        code,
        name: o.name,
        popular: o.popular,
        kenyaPrice: kesPrice(o),
        intlPrice: usdPrice(o),
        pages: derivePages(o),
        timeline: deriveTimeline(o),
        revisions: deriveRevisions(o),
        support: deriveSupport(o),
        description: o.description,
        targetAudience: o.tagline,
        deliverables: o.features,
        ctaText: "Configure in Builder",
        ctaHref: "",
      },
    ];
  });
}

export function buildExistingWebsitePackage(offerings: CatalogOffering[]): WebsitePlan {
  const plans = buildWebsitePlans(offerings);
  return plans.find((p) => p.id === "existing") ?? plans[0];
}

// ─── E-commerce plans (from ECOMMERCE offerings) ─────────────────────────────

const ECOM_PLAN_IDS: Record<string, string> = {
  "ecommerce-starter": "ecom-starter",
  "ecommerce-business": "ecom-business",
  "ecommerce-enterprise": "ecom-pro",
};

const ECOM_PLAN_ORDER = ["ecommerce-starter", "ecommerce-business", "ecommerce-enterprise"];

export function buildEcommercePlans(offerings: CatalogOffering[]): EcommercePlan[] {
  return ECOM_PLAN_ORDER.flatMap((code) => {
    const o = pick(offerings, code);
    if (!o) return [];
    return [
      {
        id: ECOM_PLAN_IDS[code],
        code,
        name: o.name,
        popular: o.popular,
        kenyaPrice: kesPrice(o),
        intlPrice: usdPrice(o),
        products: deriveProducts(o),
        support: deriveSupport(o),
        description: o.description,
        features: o.features,
        ctaText: "Configure in Builder",
        ctaHref: "",
      },
    ];
  });
}

// ─── Custom system tiers (from CUSTOM_SYSTEM offerings) ────────────────────

export function buildCustomSystemTiers(offerings: CatalogOffering[]): CustomSystemTier[] {
  const order = ["custom-blueprint", "custom-portal", "custom-institutional", "custom-platform"];
  return order.flatMap((code) => {
    const o = pick(offerings, code);
    if (!o) return [];
    return [
      {
        code,
        category: o.name,
        kenyaStarting: kesPrice(o),
        intlStarting: usdPrice(o),
        description: o.description,
        examples: o.features,
      },
    ];
  });
}

// ─── Care plans (from CARE plans) ────────────────────────────────────────────

const CARE_PLAN_IDS: Record<string, string> = {
  "Care Essential": "care-essential",
  "Care Business": "care-business",
  "Care Professional": "care-professional",
  "Care Enterprise": "care-enterprise",
};

const CARE_HOURS: Record<string, string> = {
  STARTER: "1 hour support/month",
  GROWTH: "Up to 2 hours support/month",
  BUSINESS: "Up to 5 hours support/month",
  ENTERPRISE: "Custom SLA allocation",
};

function careFeatures(p: CatalogPlan): string[] {
  const features: string[] = [];
  features.push(`${p.uptimeSla} uptime SLA with 24/7 monitoring & instant alert dispatch`);
  features.push(`Automated off-site backups with ${p.maxBackupRetention}-day retention & restore drills`);
  if (p.hasMaintenance) features.push("Proactive CMS core, plugin & security patch management");
  if (p.hasSecurityMgmt) features.push("Web Application Firewall, malware scanning & cleanup");
  if (p.hasPerformanceOpt) features.push("Core Web Vitals & speed optimization");
  if (p.hasUnlimitedUpdates) features.push("Unlimited minor content updates");
  features.push(`Priority support — P1 response in ≤ ${p.p1ResponseMinutes} min, P2 ≤ ${p.p2ResponseMinutes} min`);
  if (p.hasDedicatedAM) features.push("Dedicated named technical account manager");
  return features;
}

function careDescription(p: CatalogPlan): string {
  if (p.tier === "ENTERPRISE") {
    return "Dedicated support agreements for high-revenue e-commerce, SaaS, institutions, and portals.";
  }
  if (p.tier === "BUSINESS") {
    return "Full digital engineering partnership for companies requiring ongoing development and optimization.";
  }
  if (p.tier === "GROWTH") {
    return "Proactive management with weekly update cycles, security monitoring, and priority turnaround.";
  }
  return "Peace-of-mind maintenance keeping your site secure, updated, and bug-free.";
}

export function buildCarePlans(plans: CatalogPlan[]): CarePlan[] {
  const order = ["Care Essential", "Care Business", "Care Professional", "Care Enterprise"];
  return order.flatMap((name) => {
    const p = pickPlan(plans, "CARE", name);
    if (!p) return [];
    return [
      {
        id: CARE_PLAN_IDS[name],
        planName: name,
        name,
        popular: p.tier === "GROWTH",
        badge: p.tier === "ENTERPRISE" ? "Mission-Critical" : p.tier === "GROWTH" ? "Most Popular" : undefined,
        kenyaPrice: `${formatKes(p.priceMonthlyKes)}/month`,
        intlPrice: `${formatUsd(p.priceMonthly)}/month`,
        hours: CARE_HOURS[p.tier] ?? "Allocated support hours",
        description: careDescription(p),
        features: careFeatures(p),
        ctaHref: "",
        ctaText: "Configure in Builder",
      },
    ];
  });
}

// ─── Hosting plans (from HOSTING plans) ─────────────────────────────────────

const HOSTING_PLAN_IDS: Record<string, string> = {
  Starter: "host-essential",
  Growth: "host-business",
  Business: "host-professional",
  Enterprise: "host-cloud",
};

function hostingBillingCycles(p: CatalogPlan): HostingBillingCycle[] {
  return BILLING_CYCLES_META.map((meta) => {
    const ke = calculatePlanCyclePrice(p.priceMonthlyKes, meta.cycle, {
      canonicalAnnualAmount: p.priceAnnualKes,
      isKes: true,
    });
    const intl = calculatePlanCyclePrice(p.priceMonthly, meta.cycle, {
      canonicalAnnualAmount: p.priceAnnual,
      isKes: false,
    });
    const label =
      meta.cycle === "monthly"
        ? "Monthly (1 Month)"
        : `${meta.label} (${meta.durationMonths} ${meta.durationMonths === 1 ? "Month" : "Months"})`;
    return {
      term: meta.cycle,
      label,
      durationMonths: meta.durationMonths,
      kenyaPrice: meta.durationMonths === 1 ? `${formatKes(ke.amount)}/mo` : `${formatKes(ke.amount)} / ${meta.durationMonths} mos`,
      intlPrice: meta.durationMonths === 1 ? `${formatUsd(intl.amount)}/mo` : `${formatUsd(intl.amount)} / ${meta.durationMonths} mos`,
      kenyaMonthlyEquivalent: `${formatKes(ke.monthlyEquivalent)}/mo`,
      intlMonthlyEquivalent: `${formatUsd(intl.monthlyEquivalent)}/mo`,
      discountBadge: ke.discountPct > 0 ? `Save ${ke.discountPct}%` : "Standard",
      popular: meta.popular,
    };
  });
}

function hostingFeatures(p: CatalogPlan): string[] {
  const features: string[] = [];
  features.push(`Managed cloud container with ${p.uptimeSla} uptime SLA`);
  features.push(`Free automated SSL (HTTPS) & Cloudflare Edge CDN`);
  features.push(`Automated off-site cloud backups (${p.maxBackupRetention}-day retention)`);
  if (p.hasMaintenance) features.push("Proactive maintenance & container auto-healing");
  if (p.hasSecurityMgmt) features.push("Web Application Firewall, DDoS defense & malware monitoring");
  if (p.hasPerformanceOpt) features.push("Performance optimization & real-time telemetry");
  if (p.hasUnlimitedUpdates) features.push("Unlimited minor content updates");
  features.push(`Priority support — P1 response in ≤ ${p.p1ResponseMinutes} min`);
  if (p.hasDedicatedAM) features.push("Dedicated technical account manager & DevOps SLA");
  return features;
}

function hostingDescription(p: CatalogPlan): string {
  if (p.tier === "ENTERPRISE") {
    return "Fully isolated multi-container cloud cluster with dedicated database instances, CI/CD pipelines, and multi-cycle commitment discounts.";
  }
  if (p.tier === "BUSINESS") {
    return "High-concurrency managed hosting with performance optimization, staging environments, and priority engineering.";
  }
  if (p.tier === "GROWTH") {
    return "Expanded compute with full maintenance, WAF security management, and priority response.";
  }
  return "Isolated container hosting with automated SSL, Edge CDN, and offsite cloud backups.";
}

export function buildHostingPlans(plans: CatalogPlan[]): HostingPlan[] {
  const order = ["Starter", "Growth", "Business", "Enterprise"];
  return order.flatMap((name) => {
    const p = pickPlan(plans, "HOSTING", name);
    if (!p) return [];
    return [
      {
        id: HOSTING_PLAN_IDS[name],
        planName: name,
        name: name === "Starter" ? "Host Essential" : name === "Growth" ? "Host Business" : name === "Business" ? "Host Professional" : "Managed Cloud Cluster",
        badge: name === "Growth" ? "Recommended" : name === "Business" ? "High Performance" : name === "Enterprise" ? "Multi-Cycle" : undefined,
        popular: p.tier === "GROWTH",
        kenyaPrice: `${formatKes(p.priceAnnualKes)}/year`,
        intlPrice: `${formatUsd(p.priceAnnual)}/year`,
        billingPeriod: name === "Enterprise" ? "Flexible: Monthly, 3 Months, 6 Months, or Annually" : "Billed annually",
        resources: `${p.uptimeSla} uptime SLA · ${p.maxBackupRetention}-day backup retention · P1 ≤ ${p.p1ResponseMinutes} min`,
        support:
          p.hasDedicatedAM
            ? "Dedicated DevOps SLA"
            : p.p1ResponseMinutes <= 30
              ? "Priority phone & ticket support"
              : "Standard email support",
        description: hostingDescription(p),
        features: hostingFeatures(p),
        ctaText: "Configure in Builder",
        ctaHref: "",
        billingCycles: hostingBillingCycles(p),
      },
    ];
  });
}

// ─── Domain packages (from DOMAIN offerings) ────────────────────────────────

export function buildDomainPackages(offerings: CatalogOffering[]): DomainPlan[] {
  const spec: Array<{ code: string; id: DomainPlan["id"]; name: string; isExisting?: boolean }> = [
    { code: "domain-connect", id: "domain-existing", name: "I Already Own a Domain", isExisting: true },
    { code: "domain-coke", id: "domain-co-ke", name: "Register .co.ke / .or.ke Domain" },
    { code: "domain-com", id: "domain-com", name: "Register .com / .net Domain" },
    { code: "domain-org", id: "domain-org", name: "Register .org / .africa / .io Domain" },
  ];
  return spec.flatMap(({ code, id, name, isExisting }) => {
    const o = pick(offerings, code);
    if (!o) return [];
    const priceSuffix = isExisting ? "" : "/year";
    return [
      {
        id,
        code,
        name,
        badge: o.tagline,
        popular: o.popular,
        isExisting,
        kenyaPrice: `${isExisting ? "KSh 0 (Included)" : formatKes(o.priceKes ?? 0) + priceSuffix}`,
        intlPrice: `${isExisting ? "$0 (Included)" : formatUsd(o.priceUsd ?? 0) + priceSuffix}`,
        rawKes: o.priceKes ?? 0,
        rawUsd: o.priceUsd ?? 0,
        billingPeriod: isExisting ? "one-time" : "year",
        description: o.description,
        features: o.features,
      },
    ];
  });
}

// ─── Add-on rate card (from ADDON offerings, grouped by legacy category) ────

const ADDON_CATEGORY: Record<string, AddOnItem["category"]> = {
  "addon-page": "feature",
  "addon-landing": "feature",
  "addon-blog": "feature",
  "addon-form": "feature",
  "addon-search": "feature",
  "addon-docs": "feature",
  "addon-multilingual": "feature",
  "addon-pdf": "feature",
  "addon-logo": "feature",
  "addon-brand": "feature",
  "addon-mpesa": "integration",
  "addon-card-gateway": "integration",
  "addon-booking": "integration",
  "addon-newsletter": "integration",
  "addon-chat": "integration",
  "addon-analytics": "integration",
  "addon-sms": "integration",
  "addon-sso": "integration",
  "addon-coupons": "integration",
  "addon-inventory": "integration",
  "addon-shipping": "integration",
  "addon-invoicing": "integration",
  "addon-products": "integration",
  "addon-rbac": "integration",
  "addon-seo-launch": "marketing",
  "addon-seo-growth": "marketing",
  "addon-seo-authority": "marketing",
  "addon-copy": "marketing",
  "addon-security": "workflow",
  "addon-speed": "workflow",
  "addon-rescue": "workflow",
  "addon-waf": "workflow",
  "addon-dbopt": "workflow",
  "addon-staging": "workflow",
  "addon-hours": "workflow",
  "addon-hours-block": "workflow",
  "addon-rush": "workflow",
};

function deriveAddonCategory(o: CatalogOffering): AddOnItem["category"] {
  const known = ADDON_CATEGORY[o.code];
  if (known) return known;
  const t = `${o.name} ${o.tagline} ${o.description}`.toLowerCase();
  if (/seo|copy|brand|logo|marketing/.test(t)) return "marketing";
  if (/mpesa|sms|gateway|api|sso|integration|payment|paypal|stripe/.test(t)) return "integration";
  if (/migration|rush|rescue|hour|staging|support|audit|security|speed|waf|monitor/.test(t)) return "workflow";
  return "feature";
}

export function buildAddOnRateCard(offerings: CatalogOffering[]): AddOnItem[] {
  return offerings
    .filter((o) => o.family === "ADDON")
    .map((o) => {
      const isQuote = o.billingPeriod === "quote";
      const isRush = o.code === "addon-rush";
      const surcharge = o.tagline.match(/\+\d+%/)?.[0];
      return {
        id: o.code,
        name: o.name,
        category: deriveAddonCategory(o),
        kenyaPrice: isRush && surcharge ? surcharge : isQuote ? "Custom quote" : kesPrice(o),
        intlPrice: isRush && surcharge ? surcharge : isQuote ? "Custom quote" : usdPrice(o),
        description: o.description,
        rawKes: o.priceKes ?? 0,
        rawUsd: o.priceUsd ?? 0,
      };
    });
}

export function buildHourlySupportRates(offerings: CatalogOffering[]): {
  kenya: string;
  international: string;
} {
  const hourly = pick(offerings, "addon-hours");
  if (!hourly || hourly.priceKes === null) {
    return { kenya: "Custom quote", international: "Custom quote" };
  }
  return {
    kenya: `${formatKes(hourly.priceKes ?? 0)}/hour (minimum 1 hour)`,
    international: `${formatUsd(hourly.priceUsd ?? 0)}/hour (minimum 1 hour)`,
  };
}

// ─── Homepage service families (num/name/tagline/desc/href/icon/accent/tags) ─

export interface ServiceFamilySummary {
  num: string;
  name: string;
  tagline: string;
  desc: string;
  href: string;
  icon: LucideIcon;
  accent: string;
  tags: string[];
}

const FAMILY_TAG_CODES: Record<string, string[]> = {
  websites: ["website-launch", "website-business", "website-professional", "website-corporate"],
  ecommerce: ["ecommerce-starter", "ecommerce-business", "ecommerce-enterprise"],
  "custom-systems": ["custom-blueprint", "custom-portal", "custom-institutional", "custom-platform"],
  care: ["addon-hours", "addon-security", "addon-speed", "addon-waf"],
};

const FAMILY_TAG_LABELS: Record<string, string[]> = {
  websites: ["Launch", "Business", "Pro", "Corporate"],
  ecommerce: ["Store Launch", "Store Growth", "Store Scale"],
  "custom-systems": ["Blueprint", "Portals", "Institutional", "SaaS"],
  care: ["Ad-hoc Hours", "Security", "Speed", "WAF"],
};

function tagLabelFor(code: string): string {
  const labels = FAMILY_TAG_LABELS;
  for (const key of Object.keys(labels)) {
    const idx = FAMILY_TAG_CODES[key].indexOf(code);
    if (idx !== -1) return labels[key][idx];
  }
  return "Custom";
}

export function buildServiceFamilies(
  market: D6Market,
  offerings: CatalogOffering[],
): ServiceFamilySummary[] {
  const isKe = market === "kenya";
  const tagsFor = (key: string): string[] =>
    (FAMILY_TAG_CODES[key] ?? []).flatMap((code) => {
      const o = pick(offerings, code);
      if (!o) return [];
      const price = isKe ? kesPrice(o) : usdPrice(o);
      return [`${tagLabelFor(code)} (${price})`];
    });

  return [
    {
      num: "01",
      name: "Websites",
      tagline: "Standard & Corporate Web Presences",
      desc: "Custom, responsive websites built on modern Next.js with CMS integration, SEO readiness, and verified defect warranties.",
      href: "/services#websites",
      icon: Globe,
      accent: "bg-blue-50 text-blue-600 border-blue-200/60",
      tags: tagsFor("websites"),
    },
    {
      num: "02",
      name: "E-Commerce",
      tagline: "High-Converting Online Stores",
      desc: "Stores equipped with automated M-Pesa STK Push prompts, credit card gateways, inventory sync, and tiered shipping calculations.",
      href: "/services#ecommerce",
      icon: ShoppingCart,
      accent: "bg-emerald-50 text-emerald-600 border-emerald-200/60",
      tags: tagsFor("ecommerce"),
    },
    {
      num: "03",
      name: "Custom Digital Systems",
      tagline: "Web Apps, Portals & Management Software",
      desc: "Client portals, booking systems, church platforms, and school management systems engineered around exact workflows.",
      href: "/services#custom-systems",
      icon: Cpu,
      accent: "bg-indigo-50 text-indigo-600 border-indigo-200/60",
      tags: tagsFor("custom-systems"),
    },
    {
      num: "04",
      name: "Managed Technology",
      tagline: "Managed Cloud Hosting & Care Retainers",
      desc: "Automated off-site backups, 24/7 uptime monitoring, firewall security, performance tuning, and included engineering support hours.",
      href: "/services#care",
      icon: Server,
      accent: "bg-purple-50 text-purple-600 border-purple-200/60",
      tags: tagsFor("care"),
    },
    {
      num: "05",
      name: "Specialized Services",
      tagline: "Targeted High-Impact Interventions",
      desc: "Zero-downtime platform migrations, security penetration audits, malware recovery, and Core Web Vitals speed optimizations.",
      href: "/services#specialized",
      icon: Shield,
      accent: "bg-amber-50 text-amber-600 border-amber-200/60",
      tags: tagsFor("care"),
    },
  ];
}

// ─── Service family detail data (legacy servicesFamilyData structure) ───────

export interface ServiceFamily {
  slug: string;
  name: string;
  tagline: string;
  heroSubtitle: string;
  badge: string;
  whoItsFor: Array<{
    title: string;
    profile: string;
    fit: string | { KE: string; GLOBAL: string };
  }>;
  packages: Array<{
    id: string;
    name: string;
    priceKenya: string;
    priceIntl: string;
    badge?: string;
    popular?: boolean;
    pagesOrScale: string;
    timeline: string;
    warranty: string;
    description: string;
    deliverables: string[];
    ctaHref: string;
    code?: string;
    planName?: string;
  }>;
  keyFeatures: Array<{ title: string; description: string }>;
  modularAddons: Array<{ name: string; priceKenya: string; priceIntl: string; description: string }>;
  outOfScope: string[];
  faqs: Array<{ question: string; answer: string | { KE: string; GLOBAL: string } }>;
}

function pkgPriceFit(o: CatalogOffering | undefined, template: (price: string) => string): { KE: string; GLOBAL: string } | string {
  if (!o) return template("");
  return { KE: template(kesPrice(o)), GLOBAL: template(usdPrice(o)) };
}

export function buildServiceFamiliesData(
  offerings: CatalogOffering[],
  plans: CatalogPlan[],
): Record<string, ServiceFamily> {
  const w = (code: string) => pick(offerings, code);
  const a = (code: string) => pick(offerings, code);

  const websites: ServiceFamily = {
    slug: "websites",
    name: "Website Design & Engineering",
    tagline: "Custom-built. Launch-ready. Engineered for conversion.",
    heroSubtitle:
      "We design and engineer responsive, high-performance websites on modern Next.js. Fast-loading, CMS-integrated, and built to convert visitors into loyal clients.",
    badge: "Family 01 — Websites",
    whoItsFor: [
      {
        title: "Startups & Sole Practitioners",
        profile: "Launching a brand-new digital footprint",
        fit: pkgPriceFit(w("website-launch"), (p) => `Launch Package (Up to 5 pages, 5–10 days turnaround, ${p}).`),
      },
      {
        title: "Growing SMEs & Organizations",
        profile: "Established businesses needing CMS and lead funnels",
        fit: pkgPriceFit(w("website-business"), (p) => `Business Package (Up to 10 pages, CMS, blog engine, ${p}).`),
      },
      {
        title: "Corporations & Institutions",
        profile: "Multi-department firms requiring advanced SEO and integrations",
        fit: "Professional & Corporate Packages (15+ pages, custom UX, SLA support).",
      },
    ],
    packages: [
      {
        id: "launch",
        code: "website-launch",
        name: "Launch Website",
        priceKenya: kesPrice(w("website-launch")),
        priceIntl: usdPrice(w("website-launch")),
        pagesOrScale: "Up to 5 pages",
        timeline: "5–10 working days",
        warranty: "14-day warranty",
        description: "Clean, modern digital storefront designed for startups and small businesses.",
        deliverables: [
          "Mobile-first responsive UX/UI architecture",
          "Home, About, Services, Contact & Portfolio",
          "Interactive contact form & WhatsApp direct chat",
          "Google Maps & social media integration",
          "Basic technical SEO foundation & meta tags",
          "SSL HTTPS encryption configuration",
          "1 revision round before sign-off",
          "14-day post-launch technical defect warranty",
        ],
        ctaHref: "",
      },
      {
        id: "business",
        code: "website-business",
        name: "Business Website",
        priceKenya: kesPrice(w("website-business")),
        priceIntl: usdPrice(w("website-business")),
        badge: "Most Popular",
        popular: true,
        pagesOrScale: "Up to 10 pages",
        timeline: "10–18 working days",
        warranty: "30-day warranty",
        description: "Custom corporate design with CMS, blog, lead-capture forms, and technical SEO.",
        deliverables: [
          "Custom UI/UX website architecture",
          "Full CMS integration (self-manage text & media)",
          "Blog / news / announcements engine",
          "Advanced multi-field lead-generation forms",
          "Technical SEO, XML sitemap & Search Console setup",
          "Speed optimization & WebP image pipeline",
          "Enterprise security hardening & daily backups",
          "1-on-1 administrator training session",
          "2 revision rounds included",
          "30-day post-launch technical support",
        ],
        ctaHref: "",
      },
      {
        id: "professional",
        code: "website-professional",
        name: "Professional Website",
        priceKenya: kesPrice(w("website-professional")),
        priceIntl: usdPrice(w("website-professional")),
        badge: "Established Orgs",
        pagesOrScale: "Up to 15 pages",
        timeline: "15–25 working days",
        warranty: "60-day warranty",
        description: "High-performance presence with structured data, newsletter pipelines, and document hubs.",
        deliverables: [
          "Bespoke Figma UI/UX design prototype",
          "Up to 15 structured conversion-engineered pages",
          "Full CMS with multi-author workflows",
          "Site-wide live search & document download library",
          "Newsletter subscription integration (Mailchimp/Brevo)",
          "Advanced Schema.org structured data & rich snippets",
          "Full conversion funnels & goal tracking",
          "Core Web Vitals performance tuning",
          "2 revision rounds included",
          "60-day priority support & monitoring",
        ],
        ctaHref: "",
      },
      {
        id: "corporate",
        code: "website-corporate",
        name: "Corporate & Enterprise",
        priceKenya: kesPrice(w("website-corporate")),
        priceIntl: usdPrice(w("website-corporate")),
        badge: "Custom Scope",
        pagesOrScale: "Bespoke Architecture",
        timeline: "4–8 weeks",
        warranty: "90-day warranty",
        description: "Discovery, custom development, specialized integrations, and SLA guarantees.",
        deliverables: [
          "Comprehensive discovery & technical requirements spec",
          "Information architecture & multi-stakeholder design reviews",
          "Custom frontend & backend web applications",
          "Enterprise CMS or headless architecture",
          "Enterprise security compliance & OWASP audit",
          "End-to-end automated testing & staging QA environment",
          "Staff training workshops & administrator manual",
          "90-day priority SLA warranty and handover",
        ],
        ctaHref: "",
      },
    ],
    keyFeatures: [
      {
        title: "Modern Next.js 14 App Architecture",
        description: "React server components, streaming SSR, and zero layout shift delivering instantaneous page loads.",
      },
      {
        title: "Intuitive Content Management (CMS)",
        description: "Update staff bios, publish articles, and change service pricing without writing a line of code.",
      },
      {
        title: "Technical SEO Built In",
        description: "Semantic HTML5, automated XML sitemaps, OpenGraph cards, and Google Search Console verification.",
      },
      {
        title: "100% Client Asset Ownership",
        description: "You own your domain, code repository, content, and hosting accounts with zero vendor lock-in.",
      },
    ],
    modularAddons: [
      {
        name: "Bespoke Client Admin & Media Upload Hub",
        priceKenya: kesPrice(w("website-admin-hub")),
        priceIntl: usdPrice(w("website-admin-hub")),
        description: "Branded admin portal to upload project photos, swap hero banners, publish PDF brochures, and toggle announcement bars without code.",
      },
      {
        name: "Dynamic Blog / News Engine",
        priceKenya: kesPrice(a("addon-blog")),
        priceIntl: usdPrice(a("addon-blog")),
        description: "Full article collection with categories, author bios, and search.",
      },
      {
        name: "Advanced Multi-Step Form",
        priceKenya: kesPrice(a("addon-form")),
        priceIntl: usdPrice(a("addon-form")),
        description: "Conditional logic, file attachments, and email dispatch.",
      },
      {
        name: "Multilingual Support (i18n)",
        priceKenya: kesPrice(a("addon-multilingual")),
        priceIntl: usdPrice(a("addon-multilingual")),
        description: "Locale routing (/en, /sw, /fr) with language selector.",
      },
      {
        name: "Document Download Hub",
        priceKenya: kesPrice(a("addon-docs")),
        priceIntl: usdPrice(a("addon-docs")),
        description: "Filterable PDF archive for policy documents and brochures.",
      },
    ],
    outOfScope: [
      "Ongoing commercial copy typing from handwritten documents.",
      "Professional on-site video/photo shoots (can be quoted separately).",
      "Third-party cloud subscriptions and domain registration fees.",
      "Complex transactional e-commerce cart & inventory systems (see Family 02).",
    ],
    faqs: [
      {
        question: "What is the difference between Launch and Business websites?",
        answer:
          "Launch is a 5-page static brochure site for simple visibility. Business is an expandable 10-page corporate platform with a CMS, blog, lead capture forms, and Google Search Console setup.",
      },
      {
        question: "Do I get access to edit my own text and images?",
        answer:
          "Yes. On all Business, Professional, and Corporate packages, we configure an intuitive admin dashboard and provide a recorded video training session.",
      },
      {
        question: "Can I add an admin upload dashboard to the Launch Website package?",
        answer: pkgPriceFit(w("website-admin-hub"), (p) =>
          `Yes! You can attach our modular Bespoke Client Admin & Media Upload Hub (${p}) directly to a Launch Website. This gives you a branded portal to upload project photos, change banners, and share PDF downloads without needing the full Business package.`,
        ),
      },
      {
        question: "Who owns the domain and website code when finished?",
        answer: "You do. BazionWeb guarantees 100% client asset ownership of your domain, code, databases, and media.",
      },
    ],
  };

  const ecommerce: ServiceFamily = {
    slug: "ecommerce",
    name: "E-Commerce Solutions",
    tagline: "High-converting online stores with local & global payment rails.",
    heroSubtitle:
      "From boutique stores to high-volume multi-category catalogues. Seamless M-Pesa STK Push prompts, credit card checkout, inventory tracking, and automated receipts.",
    badge: "Family 02 — E-Commerce",
    whoItsFor: [
      {
        title: "Boutiques & Specialty Retailers",
        profile: "Selling up to 30 curated products online",
        fit: pkgPriceFit(w("ecommerce-starter"), (p) => `Store Launch (M-Pesa STK, Card checkout, ${p}).`),
      },
      {
        title: "Established Multi-Product Stores",
        profile: "Brands requiring inventory management and discount coupons",
        fit: pkgPriceFit(w("ecommerce-business"), (p) => `Store Growth (100+ products, stock alerts, ${p}).`),
      },
      {
        title: "High-Volume & Wholesale Retailers",
        profile: "B2B commerce, ERP integrations, and subscription billing",
        fit: pkgPriceFit(w("ecommerce-enterprise"), (p) => `Store Scale (${p}).`),
      },
    ],
    packages: [
      {
        id: "ecom-starter",
        code: "ecommerce-starter",
        name: "Store Launch",
        priceKenya: kesPrice(w("ecommerce-starter")),
        priceIntl: usdPrice(w("ecommerce-starter")),
        pagesOrScale: "Up to 50 products",
        timeline: "2–3 weeks",
        warranty: "30-day warranty",
        description: "For boutiques, artisans, and retailers launching their first online store.",
        deliverables: [
          "Product catalogue & category filtering",
          "Shopping cart & streamlined mobile checkout",
          "Customer accounts & order status tracking",
          "M-Pesa Daraja payment integration (Kenya)",
          "Stripe & credit card payment gateway",
          "Automated customer & admin order email alerts",
          "Basic delivery zones & shipping fee rules",
          "Catalogue search & promotional banners",
          "Security SSL, backup configuration & store training",
          "30-day post-launch technical support",
        ],
        ctaHref: "",
      },
      {
        id: "ecom-business",
        code: "ecommerce-business",
        name: "Store Growth",
        priceKenya: kesPrice(w("ecommerce-business")),
        priceIntl: usdPrice(w("ecommerce-business")),
        badge: "Recommended Retail",
        popular: true,
        pagesOrScale: "100+ products",
        timeline: "3–5 weeks",
        warranty: "60-day warranty",
        description: "For established brands requiring inventory sync, coupons, and dynamic shipping.",
        deliverables: [
          "100+ product catalogue with multi-variant options (size, color)",
          "Automated stock/inventory alerts & out-of-stock management",
          "Integrated M-Pesa STK Push + International Cards + PayPal",
          "Coupons, discount rules & promotional engines",
          "Dynamic shipping calculations by location/weight",
          "Automated tax & VAT invoice generation",
          "Abandoned cart recovery alerts",
          "Full e-commerce analytics & GA4 purchase events",
          "Core Web Vitals performance optimization",
          "Dedicated post-launch support",
        ],
        ctaHref: "",
      },
      {
        id: "ecom-pro",
        code: "ecommerce-enterprise",
        name: "Store Scale",
        priceKenya: kesPrice(w("ecommerce-enterprise")),
        priceIntl: usdPrice(w("ecommerce-enterprise")),
        badge: "High-Volume & B2B",
        pagesOrScale: "Enterprise Scale",
        timeline: "6–10 weeks",
        warranty: "Dedicated SLA",
        description: "Custom commerce platforms with ERP sync, subscriptions, and custom APIs.",
        deliverables: [
          "Custom commerce workflows & B2B pricing tiers",
          "Multiple payment gateways & regional currency switching",
          "Direct shipping courier API integrations",
          "Accounting & ERP synchronization (QuickBooks/Xero/SAP)",
          "Recurring subscriptions & membership access portals",
          "Multi-admin role permissions & audit logging",
          "High-concurrency database architecture & caching",
          "Custom discovery & technical specification",
          "Dedicated engineering team & custom SLA",
        ],
        ctaHref: "",
      },
    ],
    keyFeatures: [
      {
        title: "M-Pesa STK Push Integration",
        description: "Customers receive an instant PIN prompt on their phone with automatic payment callback verification.",
      },
      {
        title: "Global Credit Card Checkout",
        description: "Paystack 3D-Secure payment rails allow diaspora and international customers to buy effortlessly.",
      },
      {
        title: "Automated Inventory & Invoices",
        description: "Low-stock warnings alert your team automatically, while customers receive branded PDF tax invoices.",
      },
      {
        title: "Mobile-Optimized Checkout Flow",
        description: "Frictionless 2-step checkout engineered to minimize cart abandonment on smartphone screens.",
      },
    ],
    modularAddons: [
      {
        name: "Order SMS Alerts",
        priceKenya: kesPrice(a("addon-sms")),
        priceIntl: usdPrice(a("addon-sms")),
        description: "SMS notifications dispatched upon order placement and dispatch.",
      },
      {
        name: "Tiered Location Shipping Matrix",
        priceKenya: kesPrice(a("addon-shipping")),
        priceIntl: usdPrice(a("addon-shipping")),
        description: "Automated delivery rates by county, city, or weight band.",
      },
      {
        name: "Automated PDF Tax Invoicing",
        priceKenya: kesPrice(a("addon-invoicing")),
        priceIntl: usdPrice(a("addon-invoicing")),
        description: "Tax-compliant PDF invoice generated and attached to emails.",
      },
    ],
    outOfScope: [
      "Third-party payment transaction percentage charges (Safaricom, Paystack fees).",
      "Ongoing product photoshoot and image editing (client supplies product media).",
      "Physical warehousing, packing, and courier delivery operations.",
    ],
    faqs: [
      {
        question: "How does M-Pesa STK Push work on the website?",
        answer:
          "When a customer checks out, they enter their Safaricom phone number. A secure prompt appears on their phone requesting their M-Pesa PIN. Once entered, the site confirms payment instantly.",
      },
      {
        question: "Can we sell in both KES and USD?",
        answer:
          "Yes. Our Store Growth and Store Scale packages support multi-currency display with appropriate payment routing.",
      },
    ],
  };

  const customSystems: ServiceFamily = {
    slug: "custom-systems",
    name: "Custom Digital Systems & Portals",
    tagline: "Tailored software engineered around your specific operational workflows.",
    heroSubtitle:
      "Stop forcing your business into rigid off-the-shelf subscriptions. We build bespoke client portals, booking engines, LMS educational platforms, and CRMs starting with a formal discovery phase.",
    badge: "Family 03 — Custom Systems",
    whoItsFor: [
      {
        title: "Service & Professional Firms",
        profile: "Requiring customer accounts and document exchange",
        fit: pkgPriceFit(w("custom-portal"), (p) => `Client & Partner Portals (${p}).`),
      },
      {
        title: "Churches & Ministry Networks",
        profile: "Automating tithe tracking, member registries and SMS broadcasts",
        fit: pkgPriceFit(w("custom-institutional"), (p) => `Church Management Systems (ChMS) (${p}).`),
      },
      {
        title: "Schools & Educational Academies",
        profile: "Managing student admissions, fee ledgers, and grading",
        fit: pkgPriceFit(w("custom-institutional"), (p) => `School Information Systems (SIS/UMS) (${p}).`),
      },
    ],
    packages: [
      {
        id: "discovery",
        code: "custom-blueprint",
        name: "Discovery & Technical Blueprint",
        priceKenya: kesPrice(w("custom-blueprint")),
        priceIntl: usdPrice(w("custom-blueprint")),
        badge: "Phase 01",
        pagesOrScale: "Architecture Sprint",
        timeline: "1–2 weeks",
        warranty: "100% Credited to Build",
        description: "Mandatory technical specification, user roles, workflows, database schema, and cost roadmap.",
        deliverables: [
          "Detailed Software Requirements Document (SRS)",
          "Clickable Figma UX wireframe prototypes",
          "PostgreSQL Entity-Relationship Diagram (ERD)",
          "API contract specifications & integrations list",
          "Itemized milestone development quote & timeline",
          "Discovery fee credited 100% toward build on contract",
        ],
        ctaHref: "",
      },
      {
        id: "portals",
        code: "custom-portal",
        name: "Client & Partner Portals",
        priceKenya: kesPrice(w("custom-portal")),
        priceIntl: usdPrice(w("custom-portal")),
        badge: "Client Zone",
        pagesOrScale: "Authenticated App",
        timeline: "4–6 weeks",
        warranty: "60-day warranty",
        description: "Secure customer web applications with accounts, appointment booking, and dashboards.",
        deliverables: [
          "Secure JWT/OIDC authentication with role guards",
          "Document vault with encrypted file sharing",
          "Interactive booking & appointment scheduling",
          "Customer billing history & automated receipts",
          "Administrator moderation & user management dashboard",
          "60-day dedicated warranty & defect support",
        ],
        ctaHref: "",
      },
      {
        id: "chms-crm",
        code: "custom-institutional",
        name: "CRMs & Institutional Management",
        priceKenya: kesPrice(w("custom-institutional")),
        priceIntl: usdPrice(w("custom-institutional")),
        badge: "Operations",
        pagesOrScale: "Operational Engine",
        timeline: "6–12 weeks",
        warranty: "90-day warranty",
        description: "Custom management systems tailored to internal operations without monthly per-seat SaaS taxes.",
        deliverables: [
          "Custom lead and operational pipeline workflows",
          "Member directory / customer profile management",
          "Automated M-Pesa payment ledger reconciliation",
          "Branded bulk SMS & email notifications",
          "Audit logging & granular role permissions",
          "90-day dedicated post-launch support",
        ],
        ctaHref: "",
      },
    ],
    keyFeatures: [
      {
        title: "Built Around Your Exact Workflows",
        description: "No unnecessary fields or clunky workarounds. The software mirrors how your team actually works.",
      },
      {
        title: "No Per-Seat SaaS Subscriptions",
        description: "Avoid paying $50/user/month to foreign software vendors. You own the software and database.",
      },
      {
        title: "Enterprise RBAC & Security",
        description: "Role-based access control (SuperAdmin, Staff, Client, Viewer) with row-level data segregation.",
      },
      {
        title: "Automated Audit Logging",
        description: "Immutable database records tracking who created, edited, deleted, or exported any record.",
      },
    ],
    modularAddons: [
      {
        name: "Enterprise RBAC Permission Matrix",
        priceKenya: kesPrice(a("addon-rbac")),
        priceIntl: usdPrice(a("addon-rbac")),
        description: "Granular permissions and data segregation.",
      },
      {
        name: "SSO Authentication (Google / Microsoft)",
        priceKenya: kesPrice(a("addon-sso")),
        priceIntl: usdPrice(a("addon-sso")),
        description: "Corporate single sign-on with active directory.",
      },
      {
        name: "Automated PDF Engine (Certificates/Invoices)",
        priceKenya: kesPrice(a("addon-pdf")),
        priceIntl: usdPrice(a("addon-pdf")),
        description: "High-speed server-side PDF generation with watermarks.",
      },
    ],
    outOfScope: [
      "Purchasing and supplying client computers, barcode scanners, or tablets.",
      "Manual legacy paper data entry (we provide automated CSV/Excel batch importers).",
      "Third-party cloud infrastructure consumption billed directly by AWS or Render.",
    ],
    faqs: [
      {
        question: "Why do you require a Discovery phase before quoting custom software?",
        answer:
          "Software projects fail when assumptions are made on either side. Discovery produces an exact architectural blueprint, database schema, and fixed quotation so there are zero scope surprises.",
      },
      {
        question: "Can this software integrate with our existing accounting or payment systems?",
        answer:
          "Yes. We build RESTful APIs and webhook consumers connecting directly to M-Pesa, QuickBooks, Xero, or custom third-party databases.",
      },
    ],
  };

  const hostStarter = pickPlan(plans, "HOSTING", "Starter");
  const hostGrowth = pickPlan(plans, "HOSTING", "Growth");
  const hostBusiness = pickPlan(plans, "HOSTING", "Business");
  const hostEnterprise = pickPlan(plans, "HOSTING", "Enterprise");
  const careBusiness = pickPlan(plans, "CARE", "Care Business");
  const careProfessional = pickPlan(plans, "CARE", "Care Professional");

  const managedTechnology: ServiceFamily = {
    slug: "managed-technology",
    name: "Managed Technology & Cloud Operations",
    tagline: "Proactive hosting, security, daily backups, and SLA care retainers.",
    heroSubtitle:
      "BazionWeb is not an unmanaged hosting reseller. We deliver Managed Cloud Operations: infrastructure, configuration, monitoring, backups, updates, and direct developer support.",
    badge: "Family 04 — Managed Technology",
    whoItsFor: [
      {
        title: "Single Website Owners",
        profile: "Businesses wanting fast, secure hosting without cloud management headaches",
        fit: {
          KE: `Host Essential & Business Plans (${hostStarter ? formatKes(hostStarter.priceAnnualKes) : "—"} – ${hostGrowth ? formatKes(hostGrowth.priceAnnualKes) : "—"}/year).`,
          GLOBAL: `Host Essential & Business Plans (${hostStarter ? formatUsd(hostStarter.priceAnnual) : "—"} – ${hostGrowth ? formatUsd(hostGrowth.priceAnnual) : "—"}/year).`,
        },
      },
      {
        title: "Active Commercial Websites",
        profile: "Companies needing continuous updates, offsite backups, and uptime guarantees",
        fit: {
          KE: `Care Business Plan (${careBusiness ? formatKes(careBusiness.priceMonthlyKes) : "—"}/month).`,
          GLOBAL: `Care Business Plan (${careBusiness ? formatUsd(careBusiness.priceMonthly) : "—"}/month).`,
        },
      },
      {
        title: "Mission-Critical & E-Commerce Web Apps",
        profile: "High-traffic systems requiring 15-minute emergency SLAs and WAF defense",
        fit: {
          KE: `Care Professional & Enterprise (From ${careProfessional ? formatKes(careProfessional.priceMonthlyKes) : "—"}/month).`,
          GLOBAL: `Care Professional & Enterprise (From ${careProfessional ? formatUsd(careProfessional.priceMonthly) : "—"}/month).`,
        },
      },
    ],
    packages: [
      {
        id: "host-essential",
        planName: "Starter",
        name: "Host Essential",
        priceKenya: hostStarter ? `${formatKes(hostStarter.priceAnnualKes)}/year` : "Custom",
        priceIntl: hostStarter ? `${formatUsd(hostStarter.priceAnnual)}/year` : "Custom",
        pagesOrScale: "Managed cloud container",
        timeline: "Annual billing",
        warranty: `${hostStarter?.uptimeSla ?? "99.9%"} Uptime`,
        description: "Isolated container hosting with automated SSL, Cloudflare Edge CDN, and offsite cloud backups.",
        deliverables: [
          "Managed cloud container with auto-healing",
          "Free automated SSL (HTTPS) & Cloudflare Edge CDN",
          "Professional email forwarding (@yourcompany.com)",
          `Automated off-site cloud backups (${hostStarter?.maxBackupRetention ?? 30}-day retention)`,
          `${hostStarter?.uptimeSla ?? "99.9%"} uptime monitoring`,
          "Standard technical support",
        ],
        ctaHref: "",
      },
      {
        id: "host-business",
        planName: "Growth",
        name: "Host Business",
        priceKenya: hostGrowth ? `${formatKes(hostGrowth.priceAnnualKes)}/year` : "Custom",
        priceIntl: hostGrowth ? `${formatUsd(hostGrowth.priceAnnual)}/year` : "Custom",
        badge: "Recommended",
        popular: true,
        pagesOrScale: "Expanded compute & WAF",
        timeline: "Annual billing",
        warranty: `${hostGrowth?.uptimeSla ?? "99.9%"} Uptime`,
        description: "Expanded compute with full maintenance, WAF security management, and priority response.",
        deliverables: [
          "Expanded managed cloud container allocation",
          "Up to 5 corporate email inboxes (SPF, DKIM & DMARC)",
          "Isolated database schema + object cache",
          `Automated daily off-site backups (${hostGrowth?.maxBackupRetention ?? 60}-day retention)`,
          "Free SSL, Cloudflare CDN, WAF & DDoS defense",
          `Priority ticket support — P1 ≤ ${hostGrowth?.p1ResponseMinutes ?? 30} min`,
        ],
        ctaHref: "",
      },
      {
        id: "host-professional",
        planName: "Business",
        name: "Host Professional",
        priceKenya: hostBusiness ? `${formatKes(hostBusiness.priceAnnualKes)}/year` : "Custom",
        priceIntl: hostBusiness ? `${formatUsd(hostBusiness.priceAnnual)}/year` : "Custom",
        badge: "High Performance",
        pagesOrScale: "High-concurrency container",
        timeline: "Annual billing",
        warranty: `${hostBusiness?.uptimeSla ?? "99.95%"} Uptime SLA`,
        description: "High-concurrency managed hosting with performance optimization, staging environments, and priority engineering.",
        deliverables: [
          "High-concurrency managed cloud container",
          "Performance optimization & real-time telemetry",
          `Enhanced backup retention (${hostBusiness?.maxBackupRetention ?? 90}-day snapshots)`,
          "Automated staging environment with Git deploy hooks",
          "Proactive threat blocking & WAF rule set",
          `Priority phone & direct engineering support — P1 ≤ ${hostBusiness?.p1ResponseMinutes ?? 15} min`,
        ],
        ctaHref: "",
      },
      {
        id: "host-cloud",
        planName: "Enterprise",
        name: "Managed Cloud Cluster",
        priceKenya: hostEnterprise
          ? `From ${formatKes(hostEnterprise.priceMonthlyKes)}/mo (${formatKes(hostEnterprise.priceAnnualKes)}/yr)`
          : "Custom",
        priceIntl: hostEnterprise
          ? `From ${formatUsd(hostEnterprise.priceMonthly)}/mo (${formatUsd(hostEnterprise.priceAnnual)}/yr)`
          : "Custom",
        badge: "Monthly / 3mo / 6mo / Annual",
        pagesOrScale: "Dedicated multi-container cluster",
        timeline: "Monthly, Quarterly (5% off), Bi-Annual (10% off), Annual (25% off)",
        warranty: `${hostEnterprise?.uptimeSla ?? "99.99%"} Uptime SLA`,
        description:
          "Fully isolated multi-container cloud cluster with dedicated database instances. Available with progressive discounts for multi-month commitments.",
        deliverables: [
          "Dedicated multi-container cloud cluster",
          "Dedicated standalone database & cache instances",
          "Automated CI/CD pipelines & zero-downtime releases",
          "Custom Cloudflare WAF, rate-limiting & daily backups",
          "24/7 server health telemetry & direct engineer SLA",
          `Dedicated technical account manager — P1 ≤ ${hostEnterprise?.p1ResponseMinutes ?? 5} min`,
        ],
        ctaHref: "",
      },
      {
        id: "care-business",
        planName: "Care Business",
        name: "Care Business Retainer",
        priceKenya: careBusiness ? `${formatKes(careBusiness.priceMonthlyKes)}/month` : "Custom",
        priceIntl: careBusiness ? `${formatUsd(careBusiness.priceMonthly)}/month` : "Custom",
        badge: "Most Popular Care",
        popular: true,
        pagesOrScale: "2 Support Hours/Mo",
        timeline: "Monthly retainer",
        warranty: "Priority SLA Response",
        description: "Proactive management with weekly update cycles, security monitoring, and dedicated support hours.",
        deliverables: [
          "Weekly CMS & plugin compatibility testing",
          "Daily automated off-site encrypted backups",
          "Proactive security monitoring & firewall tuning",
          "Core Web Vitals & speed monitoring",
          "SEO health audits & indexation monitoring",
          "Monthly analytics review & plain-English report",
          "Up to 2 support hours for content & enhancements",
          "Same-day priority support response",
        ],
        ctaHref: "",
      },
      {
        id: "care-pro",
        planName: "Care Professional",
        name: "Care Professional Retainer",
        priceKenya: careProfessional ? `${formatKes(careProfessional.priceMonthlyKes)}/month` : "Custom",
        priceIntl: careProfessional ? `${formatUsd(careProfessional.priceMonthly)}/month` : "Custom",
        badge: "Mission-Critical",
        pagesOrScale: "5 Support Hours/Mo",
        timeline: "Monthly retainer",
        warranty: "Priority SLA Response",
        description: "Full digital engineering partnership with active code support and penetration monitoring.",
        deliverables: [
          "Proactive security auditing & penetration monitoring",
          "On-demand staging backups & rollbacks",
          "SEO keyword position & schema monitoring",
          "Active content publishing assistance",
          "Frontend & backend code development support",
          "Up to 5 dedicated engineering hours included",
          "Quarterly digital strategy & performance call",
          "Priority emergency response channel (WhatsApp & phone)",
        ],
        ctaHref: "",
      },
    ],
    keyFeatures: [
      {
        title: "The 7 Pillars of Care",
        description: "Monitor · Secure · Backup · Update · Optimize · Support · Report.",
      },
      {
        title: "Real Systems Engineers, Not Chatbots",
        description: "Your tickets are triaged and resolved by senior developers with direct repository access.",
      },
      {
        title: "Verified Daily Off-Site Backups",
        description: "Database snapshots stored in encrypted secondary cloud regions with regular restore drills.",
      },
      {
        title: "Contractual SLA Response Times",
        description: "Documented response windows backed by service credits if availability drops below 99.9%.",
      },
    ],
    modularAddons: [
      {
        name: "10-Hour Engineering Block",
        priceKenya: kesPrice(a("addon-hours-block")),
        priceIntl: usdPrice(a("addon-hours-block")),
        description: "Dedicated developer hours for new features or design sprints.",
      },
      {
        name: "Dedicated Staging Environment",
        priceKenya: kesPrice(a("addon-staging")),
        priceIntl: usdPrice(a("addon-staging")),
        description: "Private testing URL matching production.",
      },
      {
        name: "Pay-As-You-Go Ad-Hoc Support",
        priceKenya: kesPrice(a("addon-hours")),
        priceIntl: usdPrice(a("addon-hours")),
        description: "On-demand technical assistance without a monthly contract.",
      },
    ],
    outOfScope: [
      "Unrestricted scope creep (maintenance covers allocated hours; new features quoted separately).",
      "Third-party cloud vendor outages beyond BazionWeb infrastructure control.",
      "Fixing unauthorized code changes made by unvetted external freelancers.",
    ],
    faqs: [
      {
        question: "Do I have to subscribe to a monthly Care plan after launch?",
        answer: pkgPriceFit(a("addon-hours"), (p) =>
          `No. We believe in client ownership. You are free to host or maintain your website independently, or engage BazionWeb on-demand at ${p}/hour.`,
        ),
      },
      {
        question: "What happens if our website goes down?",
        answer:
          "Our monitoring triggers an alert to on-call engineers within 60 seconds. On Care Business and Professional plans, incident response starts immediately according to our SLA.",
      },
    ],
  };

  const specialized: ServiceFamily = {
    slug: "specialized-services",
    name: "Specialized Engineering Services",
    tagline: "Targeted high-value interventions: Migrations, Security Audits & Speed Passes.",
    heroSubtitle:
      "Have an existing website that is slow, hacked, or stuck with an unreliable agency? We provide rapid, surgical interventions to restore security, speed, and reliability.",
    badge: "Family 05 — Specialized Services",
    whoItsFor: [
      {
        title: "Organizations Stuck on Bad Hosting",
        profile: "Suffering from constant downtime and slow cPanel servers",
        fit: "Zero-Downtime Website Migration — free with Bazion hosting.",
      },
      {
        title: "Companies with Security Concerns",
        profile: "Need compliance penetration testing and malware cleanup",
        fit: pkgPriceFit(a("addon-security"), (p) => `Security Audit & Hardening (${p}).`),
      },
      {
        title: "Sites Failing Google Core Web Vitals",
        profile: "Losing SEO rankings due to slow load times and layout shift",
        fit: pkgPriceFit(a("addon-speed"), (p) => `Core Web Vitals Speed Pass (${p}).`),
      },
    ],
    packages: [
      {
        id: "migration",
        code: "website-existing",
        name: "Website & Database Migration",
        priceKenya: "Free",
        priceIntl: "Free",
        badge: "Free with Hosting",
        pagesOrScale: "Full Site & DB",
        timeline: "24–48 hours",
        warranty: "Zero Downtime",
        description: "Zero-downtime migration of your website, database, files, and DNS to Bazion hosting — free with any hosting plan.",
        deliverables: [
          "Pre-migration backup and compatibility audit",
          "Zero-downtime file and database transfer",
          "SSL certificate installation & HTTPS verification",
          "Cloudflare Edge DNS cutover & TTL management",
          "Post-migration smoke testing and link check",
        ],
        ctaHref: "",
      },
      {
        id: "security-audit",
        code: "addon-security",
        name: "Security Audit & Hardening",
        priceKenya: kesPrice(a("addon-security")),
        priceIntl: usdPrice(a("addon-security")),
        badge: "High Value",
        pagesOrScale: "Full Platform Scan",
        timeline: "3–5 days",
        warranty: "Remediation Plan",
        description: "Comprehensive vulnerability audit, malware cleaning, and enterprise firewall setup.",
        deliverables: [
          "OWASP Top 10 vulnerability assessment",
          "Malware scanning & back-door removal",
          "Security HTTP headers injection (CSP, HSTS, X-Frame)",
          "Brute-force protection & rate limiting setup",
          "Written vulnerability report & remediation guide",
        ],
        ctaHref: "",
      },
      {
        id: "speed-pass",
        code: "addon-speed",
        name: "Core Web Vitals Speed Pass",
        priceKenya: kesPrice(a("addon-speed")),
        priceIntl: usdPrice(a("addon-speed")),
        badge: "SEO Booster",
        pagesOrScale: "Performance Pass",
        timeline: "3–5 days",
        warranty: "Lighthouse 90+ Target",
        description: "Code optimization, image compression, and edge caching to achieve green Google metrics.",
        deliverables: [
          "LCP, CLS, and INP diagnostic analysis",
          "Next-gen image optimization (WebP/AVIF conversions)",
          "JavaScript/CSS minification & unused code elimination",
          "Cloudflare edge caching & browser cache tuning",
          "Before-and-after Lighthouse performance audit",
        ],
        ctaHref: "",
      },
      {
        id: "emergency-recovery",
        code: "addon-rescue",
        name: "Emergency Site Rescue",
        priceKenya: kesPrice(a("addon-rescue")),
        priceIntl: usdPrice(a("addon-rescue")),
        badge: "Urgent Response",
        pagesOrScale: "Emergency Outage",
        timeline: "Under 4 hours triage",
        warranty: "Restoration Focus",
        description: "Urgent assistance for crashed websites, blacklisted domains, or active security breaches.",
        deliverables: [
          "Immediate on-call systems engineer assignment",
          "Root-cause outage diagnosis and damage containment",
          "Malware quarantine and defacement cleanup",
          "Database repair and restoration from backup",
          "Domain blacklist removal submission (Google Safe Browsing)",
        ],
        ctaHref: "",
      },
    ],
    keyFeatures: [
      {
        title: "Zero-Downtime Guarantee",
        description: "We stage transfers in isolated environments so your visitors experience no disruption.",
      },
      {
        title: "Measurable Outcomes",
        description: "Every speed pass and audit includes verified before-and-after benchmarks.",
      },
      {
        title: "Root-Cause Resolution",
        description: "We don't just reboot crashed servers; we identify and eliminate the underlying vulnerability.",
      },
      {
        title: "Fast Turnaround",
        description: "Standard migrations and security passes completed within 24 to 72 hours.",
      },
    ],
    modularAddons: [
      {
        name: "Cloudflare WAF Custom Firewall Rule Set",
        priceKenya: kesPrice(a("addon-waf")),
        priceIntl: usdPrice(a("addon-waf")),
        description: "Geo-blocking and threat mitigation.",
      },
      {
        name: "Database Query Optimization",
        priceKenya: kesPrice(a("addon-dbopt")),
        priceIntl: usdPrice(a("addon-dbopt")),
        description: "Index tuning for slow SQL queries.",
      },
    ],
    outOfScope: [
      "Rewriting completely broken proprietary third-party software from scratch.",
      "Paying ransomware or extortion fees to cyber-criminals.",
      "Legal representation for copyright or trademark disputes.",
    ],
    faqs: [
      {
        question: "Will our website go down during a migration?",
        answer:
          "No. We copy all files and databases to the new server and test thoroughly before pointing the domain DNS, guaranteeing zero downtime for your visitors.",
      },
      {
        question: "How fast can you respond if our website is hacked right now?",
        answer:
          "Submit an inquiry via our emergency contact or WhatsApp desk (+254 721 287 053). An engineer initiates triage within 15 to 30 minutes.",
      },
    ],
  };

  return {
    websites,
    ecommerce,
    "custom-systems": customSystems,
    "managed-technology": managedTechnology,
    "specialized-services": specialized,
  };
}

// ─── Solutions data (legacy solutionsData structure, prices from catalog) ───

export interface SolutionAddonItem {
  title: string;
  priceKenya: string;
  priceIntl: string;
}

export interface SolutionVertical {
  slug: string;
  name: string;
  shortDesc: string;
  heroTitle: string;
  heroSubtitle: string;
  badge: string;
  overview: string;
  painPoints: Array<{ problem: string; consequence: string; solution: string }>;
  solutionStack: Array<{ title: string; description: string }>;
  recommendedBundle: {
    packageName: string;
    packagePriceKenya: string;
    packagePriceIntl: string;
    carePlan: string;
    carePriceKenya: string;
    carePriceIntl: string;
    summary: string;
  };
  recommendedAddons: (string | SolutionAddonItem)[];
  proofMetric: { stat: string; label: string };
  faqs: Array<{ question: string; answer: string }>;
}

export function buildSolutionsData(
  offerings: CatalogOffering[],
  plans: CatalogPlan[],
): Record<string, SolutionVertical> {
  const w = (code: string) => pick(offerings, code);
  const a = (code: string) => pick(offerings, code);
  const care = (name: string) => pickPlan(plans, "CARE", name);

  const keB = (code: string) => kesPrice(w(code));
  const usdB = (code: string) => usdPrice(w(code));
  const addon = (title: string, code: string): SolutionAddonItem => ({
    title,
    priceKenya: kesPrice(a(code)),
    priceIntl: usdPrice(a(code)),
  });

  const careBiz = care("Care Business");
  const carePro = care("Care Professional");

  return {
    smes: {
      slug: "smes",
      name: "Small & Medium Businesses",
      shortDesc: "Digital systems and high-converting websites engineered for growing companies.",
      heroTitle: "Engineered Digital Systems for Growing SMEs",
      heroSubtitle:
        "Transform your business from relying on manual WhatsApp chats and slow social media pages into an automated, lead-generating digital asset.",
      badge: "Growing Commercial Enterprises",
      overview:
        "Most small and medium enterprises in Kenya and emerging markets lose up to 40% of prospective clients due to amateurish websites, slow mobile load times, and missing lead capture workflows. BazionWeb builds fast, conversion-focused websites that establish instant market authority.",
      painPoints: [
        {
          problem: "Outdated or broken mobile experience",
          consequence: "Prospects leave within 3 seconds and turn to competitors.",
          solution: "Mobile-first Next.js architecture with sub-2-second page speeds.",
        },
        {
          problem: "Manual lead handling during off-hours",
          consequence: "High-intent inquiries go unanswered overnight.",
          solution: "Automated multi-step inquiry forms with instant email and WhatsApp routing.",
        },
        {
          problem: "Trapped in expensive agency retainers",
          consequence: "Surprise maintenance fees and zero asset ownership.",
          solution: "100% client asset ownership guarantee with transparent fixed pricing.",
        },
      ],
      solutionStack: [
        {
          title: "High-Converting Business Website",
          description: "Up to 10 structured pages with custom UI, CMS self-editing, and Google Search Console optimization.",
        },
        {
          title: "Automated Lead Qualification",
          description: "Interactive intake forms pre-qualify client needs before routing directly to your sales team.",
        },
        {
          title: "Local SEO & Google Maps Visibility",
          description: "Structured Schema.org markup ensuring local prospects find your business on top Google searches.",
        },
        {
          title: "Proactive Monthly Care Retainer",
          description: "Continuous backups, security patches, and monthly performance tuning so your team focuses on growth.",
        },
      ],
      recommendedBundle: {
        packageName: "Business Website Package",
        packagePriceKenya: keB("website-business"),
        packagePriceIntl: usdB("website-business"),
        carePlan: "Care Business",
        carePriceKenya: careBiz ? `${formatKes(careBiz.priceMonthlyKes)}/mo` : "Custom",
        carePriceIntl: careBiz ? `${formatUsd(careBiz.priceMonthly)}/mo` : "Custom",
        summary: "Custom 10-page website, CMS integration, lead capture pipeline, and post-launch warranty.",
      },
      recommendedAddons: [
        addon("Dynamic Blog & News Engine", "addon-blog"),
        addon("Advanced Multi-Step Form", "addon-form"),
        addon("Advanced SEO Foundation", "addon-seo-launch"),
      ],
      proofMetric: {
        stat: "+140%",
        label: "Average increase in inbound inquiry volume for SME clients",
      },
      faqs: [
        {
          question: "Can my non-technical staff update content on our website?",
          answer:
            "Yes. Every Business and Professional website includes an intuitive Content Management System (CMS) and a recorded 1-on-1 staff walkthrough video.",
        },
        {
          question: "Do we own our domain name and website source code?",
          answer:
            "Absolutely 100%. BazionWeb guarantees complete client ownership of domains, code, databases, and media upon final invoice clearance.",
        },
        {
          question: "How fast can our SME website go live?",
          answer:
            "Our standard Business Website timeline is 10 to 18 working days from content approval, with an expedited rush option available.",
        },
      ],
    },
    churches: {
      slug: "churches",
      name: "Churches & Ministries",
      shortDesc: "Digital platforms, automated M-Pesa giving, and media libraries for modern ministries.",
      heroTitle: "Digital Platforms for Ministries & Churches",
      heroSubtitle:
        "Unify member communication, automate M-Pesa tithes & offerings, and broadcast inspiring sermon media across Kenya and the diaspora.",
      badge: "Faith-Based & Ministry Solutions",
      overview:
        "Modern ministries require dignity, financial transparency, and reliable communication. BazionWeb replaces chaotic WhatsApp groups and manual accounting sheets with unified church platforms and automated giving reconciliation.",
      painPoints: [
        {
          problem: "Manual tithe & offering reconciliation",
          consequence: "Bursars spend days manually matching bank and M-Pesa statements.",
          solution: "Automated M-Pesa STK Push giving with instant member SMS receipts and ledger sync.",
        },
        {
          problem: "Fragmented member announcements",
          consequence: "Key ministry events missed by congregants across scattered chat groups.",
          solution: "Central events calendar and branded bulk SMS notifications.",
        },
        {
          problem: "Sermon media buried on social feeds",
          consequence: "Valuable biblical teachings lost in algorithm noise.",
          solution: "Dedicated sermon audio/video archive with search, series playlists, and podcast feeds.",
        },
      ],
      solutionStack: [
        {
          title: "M-Pesa STK & Diaspora Card Giving",
          description: "Frictionless giving for local members via M-Pesa and diaspora supporters via Visa/Mastercard.",
        },
        {
          title: "Sermon Audio & Video Library",
          description: "Categorized by speaker, topic, scripture, and series with instant audio streaming.",
        },
        {
          title: "Church Management (ChMS) Integration",
          description: "Member directory, cell group assignments, ministry departments, and prayer request pipelines.",
        },
        {
          title: "Dignified Ministry Brand Experience",
          description: "Clean, reverent UI design reflecting the spiritual authority and vision of your church.",
        },
      ],
      recommendedBundle: {
        packageName: "Professional Church Platform",
        packagePriceKenya: keB("website-professional"),
        packagePriceIntl: usdB("website-professional"),
        carePlan: "Care Business",
        carePriceKenya: careBiz ? `${formatKes(careBiz.priceMonthlyKes)}/mo` : "Custom",
        carePriceIntl: careBiz ? `${formatUsd(careBiz.priceMonthly)}/mo` : "Custom",
        summary: "Up to 15 pages, sermon archive, events manager, M-Pesa integration, and priority warranty.",
      },
      recommendedAddons: [
        addon("M-Pesa Daraja Automated Giving Gateway", "addon-mpesa"),
        addon("Branded SMS & Sender ID Alerts", "addon-sms"),
        addon("Institutional Member Registry System", "custom-institutional"),
      ],
      proofMetric: {
        stat: "99.9%",
        label: "Uptime maintained during peak Sunday streaming and giving windows",
      },
      faqs: [
        {
          question: "Can church members in the USA or UK give offerings easily?",
          answer:
            "Yes. We integrate multi-currency card payment processing (Visa, Mastercard) alongside Kenyan M-Pesa.",
        },
        {
          question: "Is church financial data kept private and confidential?",
          answer:
            "Completely. Financial records and donor databases are secured with encrypted PostgreSQL storage adhering to the Kenya Data Protection Act 2019.",
        },
      ],
    },
    education: {
      slug: "education",
      name: "Schools & Educational Institutions",
      shortDesc: "Student information portals, admissions engines, and institutional management systems.",
      heroTitle: "Student Portals & Management Systems for Education",
      heroSubtitle:
        "Streamline admissions, student grade books, fee accounting, and parent communication with enterprise educational platforms.",
      badge: "Educational Institutions & Academies",
      overview:
        "Paper-based student records, physical fee deposit slips, and manual report cards create administrative friction. BazionWeb builds secure student information systems (SIS) and modern school portals designed for Kenyan curriculums and international academies.",
      painPoints: [
        {
          problem: "Chaotic admissions and enrollment cycles",
          consequence: "Long queues and lost student application documents.",
          solution: "Online digital admission intake with automated document upload and verification.",
        },
        {
          problem: "Delayed school fee reconciliation",
          consequence: "Fee defaulters slip through administrative cracks.",
          solution: "Direct M-Pesa Paybill / Bank integration matching student admission numbers automatically.",
        },
        {
          problem: "High printing costs for exam report cards",
          consequence: "Significant paper waste and delayed parent delivery.",
          solution: "Automated PDF term report card generation downloadable via parent student portal.",
        },
      ],
      solutionStack: [
        {
          title: "Student & Parent Portal (SIS)",
          description: "Secure authenticated login for exam results, attendance records, and term announcements.",
        },
        {
          title: "Automated Fee Ledger & Receipts",
          description: "Real-time balance tracking with instant SMS payment receipts sent to parents.",
        },
        {
          title: "Public Institutional Website",
          description: "Prestigious public face showcasing academic excellence, sports facilities, and fee structures.",
        },
        {
          title: "Teacher Grade Book & Evaluation",
          description: "Intuitive interface for instructors to enter exam scores, calculate GPAs, and submit remarks.",
        },
      ],
      recommendedBundle: {
        packageName: "School Management System & Portal",
        packagePriceKenya: keB("custom-institutional"),
        packagePriceIntl: usdB("custom-institutional"),
        carePlan: "Care Professional",
        carePriceKenya: carePro ? `${formatKes(carePro.priceMonthlyKes)}/mo` : "Custom",
        carePriceIntl: carePro ? `${formatUsd(carePro.priceMonthly)}/mo` : "Custom",
        summary: "Complete institutional SIS, student database, fee reconciliation, and high-concurrency exam hosting.",
      },
      recommendedAddons: [
        addon("Role-Based Access Control (Admin, Teacher, Parent)", "addon-rbac"),
        addon("Automated PDF Report Card Generator", "addon-pdf"),
        addon("Parent Attendance SMS Alerts", "addon-sms"),
      ],
      proofMetric: {
        stat: "85%",
        label: "Reduction in bursar manual fee reconciliation time",
      },
      faqs: [
        {
          question: "Does the system support CBC (Competency-Based Curriculum) reporting?",
          answer:
            "Yes. Our school management system supports customizable grading rubrics, CBC strands, and traditional percentage scales.",
        },
        {
          question: "Can parents access grades on their smartphones?",
          answer:
            "Yes. The parent portal is 100% mobile-responsive and functions smoothly on low-bandwidth smartphone connections.",
        },
      ],
    },
    ngos: {
      slug: "ngos",
      name: "NGOs & Non-Profit Organizations",
      shortDesc: "High-trust digital platforms, donor impact reporting, and document libraries.",
      heroTitle: "High-Trust Digital Platforms for Non-Profits & NGOs",
      heroSubtitle:
        "Prove transparent program impact, satisfy international grant audits, and accept global donations with high-compliance digital architectures.",
      badge: "Non-Profits & Grant-Funded Programs",
      overview:
        "International grant funders require demonstrable transparency, accessibility, and data sovereignty. BazionWeb builds non-profit platforms engineered to showcase field impact and pass rigorous governance audits.",
      painPoints: [
        {
          problem: "Failing international donor due-diligence checks",
          consequence: "Loss of major funding grants due to amateur digital presence.",
          solution: "Enterprise design with compliance disclosures, financial audits, and governance bios.",
        },
        {
          problem: "Difficulty publishing heavy field reports",
          consequence: "Research PDFs buried in obscure Google Drive links.",
          solution: "Structured downloadable document hub with categorization, search, and reading summaries.",
        },
        {
          problem: "Restricted international donation rails",
          consequence: "Global supporters encounter credit card checkout declines.",
          solution: "Multi-currency donation processing supporting USD, EUR, GBP, and KES seamlessly.",
        },
      ],
      solutionStack: [
        {
          title: "Impact & Project Showcase Hub",
          description: "Interactive case studies displaying beneficiary statistics, geographic reach, and SDG alignment.",
        },
        {
          title: "Publications & Audit Library",
          description: "Secure PDF archive for annual financial audits, research papers, and strategic plans.",
        },
        {
          title: "Compliant Multi-Currency Giving",
          description: "Recurring monthly and one-time donor payment channels with automated tax deduction receipts.",
        },
        {
          title: "Data Privacy & GDPR / Kenya DPA Compliance",
          description: "Strict consent management, cookie policies, and secure beneficiary data storage.",
        },
      ],
      recommendedBundle: {
        packageName: "Professional NGO Platform",
        packagePriceKenya: `${keB("website-professional")} – ${keB("website-corporate")}`,
        packagePriceIntl: `${usdB("website-professional")} – ${usdB("website-corporate")}`,
        carePlan: "Care Business",
        carePriceKenya: careBiz ? `${formatKes(careBiz.priceMonthlyKes)}/mo` : "Custom",
        carePriceIntl: careBiz ? `${formatUsd(careBiz.priceMonthly)}/mo` : "Custom",
        summary: "Impact portal, research publication archive, donor pipeline, and post-launch support.",
      },
      recommendedAddons: [
        addon("Downloadable Document Hub", "addon-docs"),
        addon("Multilingual i18n Architecture", "addon-multilingual"),
        addon("International Card Donation Rails", "addon-card-gateway"),
      ],
      proofMetric: {
        stat: "100%",
        label: "Compliance rate on institutional donor digital security audits",
      },
      faqs: [
        {
          question: "Can we accept donations in foreign currencies like USD or EUR?",
          answer:
            "Yes. We integrate international payment gateways that settle funds directly to your organization's bank account.",
        },
        {
          question: "Is the platform compliant with the Kenya Data Protection Act 2019?",
          answer:
            "Yes. All forms, database models, and tracking scripts strictly adhere to national and international privacy standards.",
        },
      ],
    },
    startups: {
      slug: "startups",
      name: "Startups & Product MVPs",
      shortDesc: "Rapid MVP engineering, high-converting product landing pages, and scalable APIs.",
      heroTitle: "Rapid MVP Engineering for Digital Product Founders",
      heroSubtitle:
        "Launch your Minimum Viable Product in weeks, not months. Modern Next.js 14, NestJS, and PostgreSQL architectures built to scale.",
      badge: "Tech Founders & Product Innovators",
      overview:
        "Founders are often trapped between overpriced agencies quoting $30,000+ and unreliable freelancers who write unmaintainable code. BazionWeb provides senior software engineering execution with clean TypeScript codebases and fast turnaround.",
      painPoints: [
        {
          problem: "Slow development burning runway",
          consequence: "Competitors launch first; investor interest wanes.",
          solution: "Rapid agile sprints delivering functional MVPs in 4 to 8 weeks.",
        },
        {
          problem: "Messy legacy code that cannot scale",
          consequence: "Complete rewrite needed after first 1,000 active users.",
          solution: "Production-ready Next.js 14, NestJS REST API, and PostgreSQL schema from day one.",
        },
        {
          problem: "Vendor lock-in and hostage IP",
          consequence: "Investors identify intellectual property risks during technical due-diligence.",
          solution: "Full Git repository ownership and unencumbered commercial license transfer.",
        },
      ],
      solutionStack: [
        {
          title: "Full-Stack MVP Web Application",
          description: "React/Next.js frontend, authenticated user sessions, database CRUD, and payment webhooks.",
        },
        {
          title: "High-Converting Product Launch Page",
          description: "Waitlist capture, interactive product mockups, and performance scores above 95.",
        },
        {
          title: "Modular API Architecture",
          description: "Documented Swagger OpenAPI endpoints ready for mobile app connectivity.",
        },
        {
          title: "Containerized Cloud Deployment",
          description: "Docker Compose orchestration on Render or AWS with CI/CD GitHub deployment pipelines.",
        },
      ],
      recommendedBundle: {
        packageName: "SaaS MVP Engineering Sprint",
        packagePriceKenya: keB("custom-platform"),
        packagePriceIntl: usdB("custom-platform"),
        carePlan: "Care Professional / Managed Cloud",
        carePriceKenya: carePro ? `From ${formatKes(carePro.priceMonthlyKes)}/mo` : "Custom",
        carePriceIntl: carePro ? `From ${formatUsd(carePro.priceMonthly)}/mo` : "Custom",
        summary: "Complete technical architecture, database ERD, full-stack MVP build, and staging CI/CD deployment.",
      },
      recommendedAddons: [
        addon("SSO Authentication (Google / Microsoft)", "addon-sso"),
        addon("Enterprise RBAC & Audit Logging", "addon-rbac"),
        addon("Dedicated Staging Environment", "addon-staging"),
      ],
      proofMetric: {
        stat: "4–6 Wks",
        label: "Average turnaround from discovery blueprint to live production MVP",
      },
      faqs: [
        {
          question: "Who owns the intellectual property and code of our startup?",
          answer: "You retain 100% of the intellectual property, git repositories, and code from day one.",
        },
        {
          question: "Can this MVP scale if we raise seed funding?",
          answer:
            "Yes. We use standard industry architectures (Next.js, TypeScript, PostgreSQL, Docker) that any senior engineer can step into and scale.",
        },
      ],
    },
    "professional-services": {
      slug: "professional-services",
      name: "Professional Services",
      shortDesc: "Prestigious digital authority and client intake systems for law firms, medical clinics, and consultants.",
      heroTitle: "Prestige Digital Presence for Law, Medical & Consulting",
      heroSubtitle:
        "Elevate your firm's commercial authority, pre-qualify high-value client briefs, and automate appointment intake.",
      badge: "Legal, Healthcare & Financial Practices",
      overview:
        "High-net-worth clients and corporate boards judge professional practices by their digital gravitas. BazionWeb builds authoritative, refined digital presences for law firms, specialized medical clinics, accountants, and executive advisors.",
      painPoints: [
        {
          problem: "Time wasted on unqualified consultations",
          consequence: "Partners spend hours screening inquiries with insufficient budget or fit.",
          solution: "Intelligent multi-step intake questionnaires that screen and pre-qualify inquiries.",
        },
        {
          problem: "Outdated website that undermines professional authority",
          consequence: "Clients hesitate to pay premium retainer fees.",
          solution: "Prestigious, typography-led editorial design with verified partner credentials.",
        },
        {
          problem: "Administrative phone tag for booking appointments",
          consequence: "Lost clients who book elsewhere before receiving a callback.",
          solution: "Integrated confidential calendar scheduling with Google Calendar sync.",
        },
      ],
      solutionStack: [
        {
          title: "Editorial Authority Design",
          description: "Bespoke layouts showcasing practice areas, partner bios, publications, and landmark cases.",
        },
        {
          title: "Confidential Client Intake Portal",
          description: "Secure, encrypted forms for preliminary case assessments or patient registration.",
        },
        {
          title: "Practice Area Knowledge Hub",
          description: "Legal briefs, white papers, and articles establishing search authority for high-value keywords.",
        },
        {
          title: "Discreet Online Retainer Payment",
          description: "Card and bank deposit links allowing clients to settle consultation retainers smoothly.",
        },
      ],
      recommendedBundle: {
        packageName: "Professional Practice Platform",
        packagePriceKenya: keB("website-professional"),
        packagePriceIntl: usdB("website-professional"),
        carePlan: "Care Essential",
        carePriceKenya: care("Care Essential") ? `${formatKes(care("Care Essential")!.priceMonthlyKes)}/mo` : "Custom",
        carePriceIntl: care("Care Essential") ? `${formatUsd(care("Care Essential")!.priceMonthly)}/mo` : "Custom",
        summary: "Up to 15 pages, practice area index, partner profiles, appointment intake, and priority support.",
      },
      recommendedAddons: [
        addon("Advanced Client Intake Screening Form", "addon-form"),
        addon("Publications & Legal Insights Hub", "addon-blog"),
        addon("Online Consultation Booking Engine", "addon-booking"),
      ],
      proofMetric: {
        stat: "3x",
        label: "Higher pre-qualified consultation booking rate for partner firms",
      },
      faqs: [
        {
          question: "Can we restrict access to sensitive client documents?",
          answer:
            "Yes. We can incorporate secure client portals with role-based access control and encrypted document storage.",
        },
        {
          question: "Does the website comply with professional advertising regulations?",
          answer:
            "Yes. We adhere strictly to ethical guidelines and professional bodies' advertising standards (e.g. Law Society of Kenya, Medical Council).",
        },
      ],
    },
  };
}

// ─── Price books (derived from the platform catalog) ─────────────────────────

const LEGACY_ID_TO_CODE: Record<string, string> = {
  // Websites
  existing: "website-existing",
  launch: "website-launch",
  business: "website-business",
  professional: "website-professional",
  pro: "website-professional",
  corporate: "website-corporate",
  "admin-hub": "website-admin-hub",
  // E-commerce
  "ecom-starter": "ecommerce-starter",
  "ecom-business": "ecommerce-business",
  "ecom-pro": "ecommerce-enterprise",
  // Custom systems
  discovery: "custom-blueprint",
  portals: "custom-portal",
  "custom-tier-1": "custom-portal",
  "chms-crm": "custom-institutional",
  "school-lms": "custom-institutional",
  "custom-tier-2": "custom-institutional",
  "custom-tier-3": "custom-platform",
};

const FAMILY_TO_CATEGORY: Record<string, CommercialPriceCategory> = {
  WEBSITE: "website",
  ECOMMERCE: "ecommerce",
  CUSTOM_SYSTEM: "custom",
  DOMAIN: "domain",
  CARE: "care",
  HOSTING: "hosting",
  ADDON: "addon",
};

function offeringBillingPeriod(o: CatalogOffering): CommercialPriceItem["billingPeriod"] {
  switch (o.billingPeriod) {
    case "month":
      return "month";
    case "year":
      return "year";
    case "quote":
      return "starting";
    default:
      return "one-time";
  }
}

function offeringToItem(
  o: CatalogOffering,
  currency: "KES" | "USD",
): CommercialPriceItem {
  const amount = currency === "KES" ? (o.priceKes ?? 0) : (o.priceUsd ?? 0);
  const formatted =
    o.billingPeriod === "quote"
      ? `From ${formatCurrency(amount, currency)}`
      : amount === 0
        ? "Free"
        : formatCurrency(amount, currency);
  return {
    productId: o.code,
    category: FAMILY_TO_CATEGORY[o.family] ?? "addon",
    name: o.name,
    amount,
    currency,
    formatted,
    billingPeriod: offeringBillingPeriod(o),
    description: o.description,
    features: o.features,
    popular: o.popular,
    badge: o.popular ? "Popular" : undefined,
  };
}

function planToItem(
  p: CatalogPlan,
  currency: "KES" | "USD",
): CommercialPriceItem {
  const monthly = currency === "KES" ? p.priceMonthlyKes : p.priceMonthly;
  const annual = currency === "KES" ? p.priceAnnualKes : p.priceAnnual;
  const billingOptions = generateBillingCycles(monthly, currency, {
    canonicalAnnualAmount: annual,
  });
  return {
    productId: p.name,
    category: p.family === "CARE" ? "care" : "hosting",
    name: p.name,
    amount: monthly,
    currency,
    formatted: `${formatCurrency(monthly, currency)}/mo`,
    billingPeriod: "month",
    description: planMarketing(
      p.family === "CARE"
        ? `care-${p.name.replace("Care ", "").toLowerCase()}`
        : p.name.toLowerCase(),
    ).description,
    features: planMarketing(
      p.family === "CARE"
        ? `care-${p.name.replace("Care ", "").toLowerCase()}`
        : p.name.toLowerCase(),
    ).features,
    popular: p.tier === "GROWTH",
    billingOptions,
  };
}

function stampAliases(items: Record<string, CommercialPriceItem>, item: CommercialPriceItem, keys: string[]) {
  for (const key of keys) {
    if (key && !items[key]) items[key] = { ...item, productId: key };
  }
}

export function buildPriceBook(
  offerings: CatalogOffering[],
  plans: CatalogPlan[],
  marketCode: D6MarketCode,
): PriceBook {
  const currency: "KES" | "USD" = marketCode === "KE" ? "KES" : "USD";
  const items: Record<string, CommercialPriceItem> = {};

  for (const o of offerings) {
    if (o.family === "CARE" || o.family === "HOSTING") continue;
    const item = offeringToItem(o, currency);
    items[o.code] = item;
    const legacyKeys = Object.entries(LEGACY_ID_TO_CODE)
      .filter(([, code]) => code === o.code)
      .map(([legacyId]) => legacyId);
    stampAliases(items, item, legacyKeys);
  }

  for (const p of plans) {
    const item = planToItem(p, currency);
    const slug = p.name.toLowerCase().replace(/\s+/g, "-");
    const keys = [p.name, slug];
    if (p.family === "CARE") {
      keys.push(`care-${p.name.replace("Care ", "").toLowerCase()}`);
    } else {
      const legacyHostingId =
        p.name === "Starter"
          ? "host-essential"
          : p.name === "Growth"
            ? "host-business"
            : p.name === "Business"
              ? "host-professional"
              : "host-cloud";
      keys.push(legacyHostingId, legacyHostingId === "host-professional" ? "host-pro" : legacyHostingId);
    }
    items[p.name] = item;
    stampAliases(items, item, keys);
    // Multi-cycle hosting SKUs (e.g. "starter-monthly", "growth-annual")
    if (item.billingOptions) {
      for (const opt of item.billingOptions) {
        const cycleProductId = resolveHostingCycleProductId(slug, opt.cycle);
        if (!items[cycleProductId]) {
          items[cycleProductId] = {
            ...item,
            productId: cycleProductId,
            name: `${item.name} (${opt.label})`,
            amount: opt.amount,
            formatted: opt.formatted,
            billingPeriod:
              opt.cycle === "monthly"
                ? "month"
                : opt.cycle === "quarterly"
                  ? "quarter"
                  : opt.cycle === "semi-annually"
                    ? "half-year"
                    : "year",
          };
        }
      }
    }
  }

  const market = D6_MARKETS[marketCode];
  return {
    id: market.activePriceBookId,
    marketCode,
    marketName: market.name,
    version: "2026-v1",
    currency,
    currencySymbol: market.currencySymbol,
    effectiveFrom: "2026-01-01",
    effectiveUntil: "2026-12-31",
    status: "active",
    paymentRails: market.paymentMethods.map((m) => m.name),
    items,
  };
}

export function buildPriceBooks(
  offerings: CatalogOffering[],
  plans: CatalogPlan[],
): Record<D6MarketCode, PriceBook> {
  return {
    KE: buildPriceBook(offerings, plans, "KE"),
    INTL: buildPriceBook(offerings, plans, "INTL"),
  };
}

export function getPriceBookForMarket(
  books: Record<D6MarketCode, PriceBook>,
  marketCode: D6MarketCode | string,
): PriceBook {
  const code: D6MarketCode = marketCode === "KE" || marketCode === "INTL" ? marketCode : "INTL";
  return books[code] ?? books.INTL;
}

export function getProductPrice(
  books: Record<D6MarketCode, PriceBook>,
  productId: string,
  marketCode: D6MarketCode | string,
): CommercialPriceItem | null {
  const book = getPriceBookForMarket(books, marketCode);
  return book.items[productId] || book.items[normalizeCatalogProductId(productId)] || null;
}

// ─── The single catalog hook ─────────────────────────────────────────────────

export interface D6Catalog {
  /** Platform catalog (from /api/public/catalog, fallback to bundled seed). */
  offerings: CatalogOffering[];
  plans: CatalogPlan[];
  loading: boolean;
  live: boolean;
  // Legacy collections — every value derived from offerings/plans:
  existingWebsitePackage: WebsitePlan;
  websitePackages: WebsitePlan[];
  ecommercePackages: EcommercePlan[];
  customSystemTiers: CustomSystemTier[];
  carePlans: CarePlan[];
  hostingPlans: HostingPlan[];
  domainPackages: DomainPlan[];
  addOnRateCard: AddOnItem[];
  hourlySupportRates: { kenya: string; international: string };
  priceBooks: Record<D6MarketCode, PriceBook>;
  serviceFamiliesData: Record<string, ServiceFamily>;
  solutionsData: Record<string, SolutionVertical>;
  /** Homepage service families, price-tagged for the given market. */
  serviceFamilies: (market: D6Market) => ServiceFamilySummary[];
  /** Bound helpers matching the legacy priceBooks.ts API. */
  getPriceBookForMarket: (marketCode: D6MarketCode | string) => PriceBook;
  getProductPrice: (productId: string, marketCode: D6MarketCode | string) => CommercialPriceItem | null;
}

/**
 * One hook to render every d6 page. Loads the platform catalog once (shared
 * request cache) and derives all legacy collections from it.
 */
export function useD6Catalog(): D6Catalog {
  const { offerings, plans, loading, live } = useCatalog();

  return useMemo(() => {
    const safeOfferings = offerings.length ? offerings : FALLBACK_OFFERINGS;
    const safePlans = plans.length ? plans : FALLBACK_PLANS;
    const websitePackages = buildWebsitePlans(safeOfferings);
    const priceBooks = buildPriceBooks(safeOfferings, safePlans);

    const boundGetPriceBookForMarket = (marketCode: D6MarketCode | string) =>
      getPriceBookForMarket(priceBooks, marketCode);
    const boundGetProductPrice = (productId: string, marketCode: D6MarketCode | string) =>
      getProductPrice(priceBooks, productId, marketCode);

    return {
      offerings: safeOfferings,
      plans: safePlans,
      loading,
      live,
      existingWebsitePackage:
        websitePackages.find((p) => p.id === "existing") ?? websitePackages[0],
      websitePackages,
      ecommercePackages: buildEcommercePlans(safeOfferings),
      customSystemTiers: buildCustomSystemTiers(safeOfferings),
      carePlans: buildCarePlans(safePlans),
      hostingPlans: buildHostingPlans(safePlans),
      domainPackages: buildDomainPackages(safeOfferings),
      addOnRateCard: buildAddOnRateCard(safeOfferings),
      hourlySupportRates: buildHourlySupportRates(safeOfferings),
      priceBooks,
      serviceFamiliesData: buildServiceFamiliesData(safeOfferings, safePlans),
      solutionsData: buildSolutionsData(safeOfferings, safePlans),
      serviceFamilies: (market: D6Market) => buildServiceFamilies(market, safeOfferings),
      getPriceBookForMarket: boundGetPriceBookForMarket,
      getProductPrice: boundGetProductPrice,
    };
  }, [offerings, plans, loading, live]);
}
