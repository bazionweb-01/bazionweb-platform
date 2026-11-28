"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — STORE (legacy /store: components/store/StoreView.tsx +
// components/store/StoreCategoryNav.tsx + app/(public)/store/page.tsx).
//
// Port contract: the legacy cart machinery (zustand cart store, quantities,
// frozen order-summary rail, checkout redirect, react-query catalog/plans
// fetches) is REMOVED — the store is a catalog browser. Every legacy
// add-to-cart control now marks the step selection in-page and opens the
// platform wizard with the matching catalog preselection:
//   website / e-commerce build → openWizard({ family: "WEBSITE" | "ECOMMERCE", code })
//   domain                    → openWizard({ family: "ADDON", code })
//   add-on                     → openWizard({ family: "ADDON", code })
//   managed hosting tier      → openWizard({ family: "HOSTING", planName })
//   care / hosting plan        → openWizard({ family: "CARE" | "HOSTING", planName })
// All prices and package data come from useD6Catalog() price books — nothing
// is hardcoded here.
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShoppingCart,
  Check,
  Plus,
  Globe,
  ArrowRight,
  Loader2,
  ChevronDown,
  Layout,
  Server,
  Wrench,
  Puzzle,
  Sparkles,
} from "lucide-react";
import { useWizard } from "@/components/site/wizard-v2";
import { D6Link, useD6SearchParams, navigateD6 } from "../router";
import { useD6Market } from "../lib";
import { ClientJourneyProgress, WhatsAppLink } from "../ui";
import {
  BILLING_CYCLES_META,
  calculatePlanCyclePrice,
  getBillingCycleMeta,
  resolveHostingCycleProductId,
  COMMERCIAL_FLOW_STEPS,
  PLAN_MARKETING,
  useD6Catalog,
  type CommitmentCycle,
  type CommercialPriceItem,
} from "../catalog";
import { StoreCategoryNav, type StoreCategoryItem } from "./store-category-nav";

const PLAN_HEADER_STYLES: Record<string, string> = {
  starter: "bg-slate-800 text-white",
  growth: "bg-blue-600 text-white",
  business: "bg-indigo-700 text-white",
  enterprise: "bg-amber-700 text-white",
  "care-essential": "bg-teal-700 text-white",
  "care-business": "bg-blue-700 text-white",
  "care-professional": "bg-purple-700 text-white",
  "care-enterprise": "bg-amber-700 text-white",
};

const formatMoney = (amount: number, symbol: string) =>
  `${symbol}${(Number(amount) || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

/** Market price label for a catalog product — quote-based products render their "From …" book label. */
function productPriceLabel(item: CommercialPriceItem | null, symbol: string): string {
  if (!item) return "Custom";
  if (item.amount === 0) return "Free";
  return item.billingPeriod === "starting" ? item.formatted : formatMoney(item.amount, symbol);
}

/** Billing-period suffix shown after a hosting cycle total (legacy multi-cycle SKU periods). */
const HOSTING_CYCLE_PERIOD: Record<CommitmentCycle, string> = {
  monthly: "month",
  quarterly: "quarter",
  "semi-annually": "half-year",
  annually: "year",
  biennially: "year",
  triennially: "year",
};

/** Presentation badge for the existing-website card (catalog WebsitePlan carries no badge). */
const EXISTING_BADGE = "Already Have a Site";

type WebsiteSubCategory = "existing" | "websites" | "ecommerce";

/** In-page step selection (display-only replacement for the legacy cart item). */
interface StepSelection {
  id: string;
  name: string;
}

interface DomainSelection extends StepSelection {
  meta?: string;
}

interface PlanSelection extends StepSelection {
  family: string;
}

// ─── Store view (legacy components/store/StoreView.tsx) ─────────────────────

export function StorePage() {
  const { marketCode, marketDef } = useD6Market();
  const isKenya = marketCode === "KE";
  const symbol = marketDef.currencySymbol;
  const catalog = useD6Catalog();
  const openWizard = useWizard((s) => s.openWizard);
  const priceBook = catalog.getPriceBookForMarket(marketCode);

  const [activeNavStep, setActiveNavStep] = useState<string>("websites");
  const [websiteSubTab, setWebsiteSubTab] = useState<WebsiteSubCategory>("existing");
  const [domainNameInput, setDomainNameInput] = useState<string>("");
  const [hostingCycle, setHostingCycle] = useState<CommitmentCycle>("annually");
  const [careCycle, setCareCycle] = useState<CommitmentCycle>("monthly");
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    websites: true,
    addons: false,
    domains: true,
    hosting: true,
    plans: true,
  });
  // In-page step selections (the legacy derived these from the cart items):
  const [websiteSelection, setWebsiteSelection] = useState<StepSelection | null>(null);
  const [domainSelection, setDomainSelection] = useState<DomainSelection | null>(null);
  const [hostingSelection, setHostingSelection] = useState<StepSelection | null>(null);
  const [planSelection, setPlanSelection] = useState<PlanSelection | null>(null);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);

  const toggleSection = (id: string) =>
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));

  const openOnlyStep = (stepId: "websites" | "domains" | "hosting" | "plans") => {
    setActiveNavStep(stepId);
    setOpenSections((prev) => ({
      ...prev,
      websites: stepId === "websites",
      domains: stepId === "domains",
      hosting: stepId === "hosting",
      plans: stepId === "plans",
    }));
    document.getElementById(stepId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToSectionId = useCallback((id: string) => {
    setActiveNavStep(id);
    setOpenSections((prev) => ({ ...prev, [id]: true }));
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // Mandatory 4-Step Commercial Stack state
  const websiteSatisfied = Boolean(websiteSelection);
  const domainSatisfied = Boolean(domainSelection);
  const careSatisfied = Boolean(planSelection);
  // Hosting-family plans (Starter/Growth/Business/Enterprise, legacy
  // BUNDLE_PLAN_SLUGS) already carry managed hosting — no separate host-*
  // selection is required.
  const bundlePlanIncludesHosting = Boolean(planSelection && planSelection.family === "HOSTING");
  const hostingSatisfied = Boolean(hostingSelection) || bundlePlanIncludesHosting;
  const selectedAddOnsCount = selectedAddonIds.length;

  // New-website build tiers — the "existing" takeover package has its own card
  // in sub-tab 1A, so it is not repeated in the build-tier grid.
  const websitePackages = useMemo(
    () => catalog.websitePackages.filter((p) => p.id !== "existing"),
    [catalog.websitePackages],
  );

  // Subscription plans (legacy GET /api/v1/plans): care plans first, then
  // hosting tiers, each priced low → high.
  const storePlans = useMemo(
    () =>
      [...catalog.plans]
        .map((plan) => ({
          plan,
          slug:
            plan.family === "CARE"
              ? `care-${plan.name.replace("Care ", "").toLowerCase()}`
              : plan.name.toLowerCase(),
        }))
        .filter((p) => PLAN_MARKETING[p.slug])
        .sort(
          (a, b) =>
            (a.plan.family === "HOSTING" ? 1 : 0) - (b.plan.family === "HOSTING" ? 1 : 0) ||
            a.plan.priceMonthlyKes - b.plan.priceMonthlyKes,
        ),
    [catalog.plans],
  );

  // Managed hosting tiers priced for the selected commitment cycle (legacy
  // host-* multi-cycle price-book SKUs).
  const hostingItems = useMemo(
    () =>
      catalog.hostingPlans.flatMap((hp) => {
        const plan = catalog.plans.find((p) => p.family === "HOSTING" && p.name === hp.planName);
        if (!plan) return [];
        const cyclePrice = calculatePlanCyclePrice(
          isKenya ? plan.priceMonthlyKes : plan.priceMonthly,
          hostingCycle,
          {
            canonicalAnnualAmount: isKenya ? plan.priceAnnualKes : plan.priceAnnual,
            isKes: isKenya,
          },
        );
        return [
          {
            id: hp.id,
            planName: hp.planName ?? hp.name,
            productId: resolveHostingCycleProductId(hp.id, hostingCycle),
            name: hp.name,
            description: hp.description,
            features: hp.features,
            amount: cyclePrice.amount,
            billingPeriod: HOSTING_CYCLE_PERIOD[hostingCycle],
          },
        ];
      }),
    [catalog.hostingPlans, catalog.plans, isKenya, hostingCycle],
  );

  // Add-on rate card from the active market price book (legacy
  // /pricing/catalog addon-* prices).
  const addonItems = useMemo(
    () =>
      Object.values(priceBook.items)
        .filter((item) => item.category === "addon")
        .map((item) => ({
          id: item.productId,
          productId: item.productId,
          name: item.name,
          description: item.description ?? "",
          amount: item.amount,
          billingPeriod: item.billingPeriod ?? "one-time",
          formatted: item.formatted,
        })),
    [priceBook],
  );

  const navCategories: StoreCategoryItem[] = useMemo(
    () => [
      {
        id: "websites",
        label: "1. Website & Add-Ons",
        icon: Layout,
        badge: websiteSatisfied ? "Done" : "Required",
        href: "#websites",
      },
      {
        id: "domains",
        label: "2. Domain Name",
        icon: Globe,
        badge: domainSatisfied ? "Done" : "Required",
        href: "#domains",
      },
      {
        id: "hosting",
        label: "3. Managed Hosting",
        icon: Server,
        count: hostingItems.length || undefined,
        badge: hostingSatisfied ? "Done" : "Required",
        href: "#hosting",
      },
      {
        id: "plans",
        label: "4. Care Plans",
        icon: Wrench,
        badge: careSatisfied ? "Done" : "Optional",
        href: "#plans",
      },
    ],
    [websiteSatisfied, domainSatisfied, hostingSatisfied, careSatisfied, hostingItems.length],
  );

  // Deep-link support: #/d6/store?add=<plan-slug|productId> — resolves the
  // target to the matching step selection + platform wizard preselection (the
  // legacy version added the item to the cart). `?cycle=` preselects the plan
  // display cycle.
  const searchParams = useD6SearchParams();
  const addParam = searchParams.get("add");
  const cycleParam = searchParams.get("cycle");

  useEffect(() => {
    if (!addParam || catalog.loading) return;
    // Deferred one tick so the selection setState calls run inside a callback
    // (React lint forbids synchronous setState in effect bodies); the cleanup
    // makes the apply-once behaviour StrictMode-safe.
    const applyTimer = setTimeout(() => {
      const raw = addParam.trim().toLowerCase();

      const planHit = storePlans.find((p) => p.slug === raw);
      if (planHit) {
        const norm = String(cycleParam || "MONTHLY").toUpperCase().replace("-", "_");
        const validCycle = BILLING_CYCLES_META.find(
          (m) => m.enumValue === norm || m.cycle === cycleParam?.toLowerCase(),
        );
        const cycleMeta = validCycle
          ? getBillingCycleMeta(validCycle.cycle)
          : getBillingCycleMeta(careCycle);
        if (validCycle) setCareCycle(validCycle.cycle);
        setPlanSelection({
          id: planHit.slug,
          name: `${planHit.plan.name} (${cycleMeta.label})`,
          family: planHit.plan.family,
        });
        openWizard({ family: planHit.plan.family, planName: planHit.plan.name });
        scrollToSectionId("plans");
      } else {
        const item = catalog.getProductPrice(raw, marketCode);
        if (item) {
          if (item.category === "hosting") {
            const hostPlan = catalog.hostingPlans.find((hp) => hp.planName === item.name);
            if (hostPlan) {
              setHostingSelection({ id: hostPlan.id, name: hostPlan.name });
              openWizard({ family: "HOSTING", planName: item.name });
            }
            scrollToSectionId("hosting");
          } else {
            const family =
              item.category === "website"
                ? "WEBSITE"
                : item.category === "ecommerce"
                  ? "ECOMMERCE"
                  : item.category === "custom"
                    ? "CUSTOM_SYSTEM"
                    : "ADDON";
            openWizard({ family, code: item.productId });
            if (item.category === "website" || item.category === "ecommerce") {
              setWebsiteSelection({ id: item.productId, name: item.name });
            } else if (item.category === "domain") {
              const dom = catalog.domainPackages.find((d) => d.code === item.productId);
              if (dom) setDomainSelection({ id: dom.id, name: dom.name });
            } else {
              setSelectedAddonIds((prev) =>
                prev.includes(item.productId) ? prev : [...prev, item.productId],
              );
            }
            scrollToSectionId("addons");
          }
        }
      }

      // Strip the ?add= param (legacy router.replace('/store', { scroll: false })).
      navigateD6("/store");
    }, 0);
    return () => clearTimeout(applyTimer);
  }, [addParam, cycleParam, catalog, marketCode, storePlans, careCycle, openWizard, scrollToSectionId]);

  const existingPackage = catalog.existingWebsitePackage;

  return (
    // Legacy rendered a nested <main>; the d6 shell already provides the page
    // <main>, so the store root is a plain div with the same classes.
    <div className="bg-[#F8FAFC] min-h-screen">
      {/* 1. Hero Banner */}
      <section className="bg-[#0F172A] pt-28 pb-10 md:pb-12 text-white border-b border-slate-800">
        <div className="container-default max-w-7xl mx-auto px-4">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-3">
            <ShoppingCart className="h-4 w-4" /> BazionWeb Single-Page Stack Configurator
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3">
            Build Your Complete Digital Stack in 4 Guided Steps
          </h1>
          <p className="text-sm md:text-base text-slate-300 max-w-3xl leading-relaxed">
            Follow our unified commercial sequence on one page: <strong>1. Website / App &amp; Add-Ons</strong> (bring your existing site or build a new one) &rarr;{" "}
            <strong>2. Domain Name</strong> (existing or new) &rarr; <strong>3. Managed Hosting</strong> &rarr;{" "}
            <strong>4. Care Plan (Required)</strong>, then configure your project in one guided flow.
          </p>
        </div>
      </section>

      {/* 2. High-Contrast Client Journey Steps Positioned BELOW the Hero Banner */}
      <section
        aria-label="Client journey steps bar"
        className="bg-slate-900/95 border-b border-slate-800 py-5 px-4 shadow-md"
      >
        <div className="container-default max-w-7xl mx-auto">
          <ClientJourneyProgress currentStep={1} variant="dark" />
        </div>
      </section>

      {/* 3. Sticky Step Navigation Bar (Distinct Dark Slate-Indigo Background #1E293B) */}
      <StoreCategoryNav
        categories={navCategories}
        activeId={activeNavStep}
        onSelectCategory={(id) => scrollToSectionId(id)}
      />

      {/* 4. Single-Page Builder: Collapsible Accordion Steps */}
      <div className="container-default max-w-7xl mx-auto px-4 py-8 pb-28">
        {/* Quick Accordion View Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Sparkles className="h-4 w-4 text-[#2563EB]" />
            <span>
              Guided Collapsible Menu — Click any step header to expand or collapse and avoid long scrolling.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setOpenSections({ websites: true, addons: true, domains: true, hosting: true, plans: true })
              }
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => {
                // Catalog browser: without a cart, "focus" collapses to the
                // currently active step.
                const focusId =
                  activeNavStep === "websites" || activeNavStep === "domains" || activeNavStep === "hosting" || activeNavStep === "plans"
                    ? activeNavStep
                    : "websites";
                setOpenSections({
                  websites: focusId === "websites",
                  addons: false,
                  domains: focusId === "domains",
                  hosting: focusId === "hosting",
                  plans: focusId === "plans",
                });
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-[#2563EB] bg-blue-50 hover:bg-blue-100 transition-colors"
            >
              Focus Current Step
            </button>
          </div>
        </div>

        {/* Left Column: 4-Step Collapsible Accordion Menu */}
        <div className="flex-1 min-w-0 max-w-4xl space-y-5">
          {/* ══════════════════════════════════════════════════════════════════
              STEP 1: WEBSITE / APP FOUNDATION & ADD-ONS (MANDATORY)
             ══════════════════════════════════════════════════════════════════ */}
          <section
            id="websites"
            aria-labelledby="websites-heading"
            className={`scroll-mt-44 rounded-3xl border-2 bg-white shadow-sm overflow-hidden transition-colors ${
              websiteSatisfied ? "border-emerald-300" : "border-[#2563EB]/40"
            }`}
          >
            <button
              type="button"
              aria-expanded={openSections["websites"]}
              aria-controls="websites-panel"
              onClick={() => toggleSection("websites")}
              className="w-full flex items-center justify-between gap-3 px-6 py-4 bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              <span className="flex flex-wrap items-center gap-3 text-left">
                <span
                  className={`inline-flex items-center justify-center size-7 rounded-full text-xs font-black ${
                    websiteSatisfied ? "bg-emerald-500 text-slate-950" : "bg-[#14B8A6] text-slate-950"
                  }`}
                >
                  {websiteSatisfied ? <Check className="h-4 w-4 stroke-[3]" /> : "1"}
                </span>
                <span id="websites-heading" className="text-base font-extrabold text-white">
                  {COMMERCIAL_FLOW_STEPS[0].title}
                </span>
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-wider rounded-full px-2.5 py-0.5 ${
                    websiteSatisfied
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                      : "bg-amber-500/20 text-amber-300 border border-amber-400/40"
                  }`}
                >
                  {websiteSatisfied ? "Completed" : "Step 1 · Required"}
                </span>
                {websiteSelection && (
                  <span className="text-xs font-bold text-teal-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                    {websiteSelection.name}
                    {selectedAddOnsCount > 0 ? ` + ${selectedAddOnsCount} Add-On(s)` : ""}
                  </span>
                )}
              </span>
              <ChevronDown
                className={`h-5 w-5 text-slate-300 shrink-0 transition-transform ${
                  openSections["websites"] ? "" : "-rotate-90"
                }`}
              />
            </button>

            <div id="websites-panel" hidden={!openSections["websites"]}>
              <div className="px-6 pb-6 border-t border-slate-100 pt-5 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-slate-600">
                    Every business starts with a website or app. Select <strong>I Already Have a Website</strong> to
                    onboard your existing site, or choose a new build tier below.
                  </p>
                  {/* Compact Sub-Category Switcher */}
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 shrink-0">
                    <button
                      type="button"
                      onClick={() => setWebsiteSubTab("existing")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        websiteSubTab === "existing"
                          ? "bg-[#0F172A] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Existing Website
                    </button>
                    <button
                      type="button"
                      onClick={() => setWebsiteSubTab("websites")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        websiteSubTab === "websites"
                          ? "bg-[#2563EB] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      New Websites
                    </button>
                    <button
                      type="button"
                      onClick={() => setWebsiteSubTab("ecommerce")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        websiteSubTab === "ecommerce"
                          ? "bg-[#2563EB] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      E-Commerce
                    </button>
                  </div>
                </div>

                {/* Sub-Tab 1A: Existing Website (Bring Your Own Website) + Quick Build Cards */}
                {websiteSubTab === "existing" && (
                  <div className="grid md:grid-cols-2 gap-5">
                    {/* Existing Website Package Card */}
                    {(() => {
                      const productId = existingPackage.code ?? existingPackage.id;
                      const isSelected = websiteSelection?.id === productId;
                      return (
                        <article
                          className={`rounded-2xl border-2 p-5 flex flex-col justify-between transition-all ${
                            isSelected
                              ? "border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/20"
                              : "border-[#14B8A6] bg-gradient-to-br from-teal-50/50 to-white hover:shadow-md"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#14B8A6] text-slate-950">
                                {EXISTING_BADGE}
                              </span>
                              <span className="text-xs font-bold text-teal-700">Zero Build Fee</span>
                            </div>
                            <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                              {existingPackage.name}
                            </h3>
                            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                              {existingPackage.description}
                            </p>
                            <ul className="space-y-1.5 mb-5">
                              {existingPackage.deliverables.slice(0, 4).map((d) => (
                                <li key={d} className="flex items-start gap-2 text-xs text-slate-700">
                                  <Check className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0" /> {d}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-3">
                            <div>
                              <span className="text-xl font-black text-slate-900">
                                {productPriceLabel(
                                  catalog.getProductPrice(productId, marketCode),
                                  symbol,
                                )}
                              </span>
                              <span className="block text-[10px] text-slate-500">Included Onboarding</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setWebsiteSelection({ id: productId, name: existingPackage.name });
                                openWizard({ family: "WEBSITE", code: productId });
                              }}
                              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors ${
                                isSelected
                                  ? "bg-emerald-600 text-white"
                                  : "bg-[#0F172A] text-white hover:bg-slate-800"
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="h-4 w-4" /> Selected
                                </>
                              ) : (
                                <>Use My Existing Website</>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })()}

                    {/* Most Popular New Website Build Card (Quick Comparison) */}
                    {(() => {
                      const businessPkg =
                        websitePackages.find((p) => p.id === "business") ?? websitePackages[0];
                      const productId = businessPkg.code ?? businessPkg.id;
                      const isSelected = websiteSelection?.id === productId;
                      return (
                        <article
                          className={`rounded-2xl border-2 p-5 flex flex-col justify-between transition-all ${
                            isSelected
                              ? "border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/20"
                              : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-md"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                Need a New Website Built?
                              </span>
                              <button
                                type="button"
                                onClick={() => setWebsiteSubTab("websites")}
                                className="text-xs font-bold text-[#2563EB] hover:underline"
                              >
                                Compare all {websitePackages.length} build tiers &rarr;
                              </button>
                            </div>
                            <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                              {businessPkg.name} Build
                            </h3>
                            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                              {businessPkg.description}
                            </p>
                            <ul className="space-y-1.5 mb-5">
                              {businessPkg.deliverables.slice(0, 4).map((d) => (
                                <li key={d} className="flex items-start gap-2 text-xs text-slate-700">
                                  <Check className="h-3.5 w-3.5 text-blue-600 mt-0.5 shrink-0" /> {d}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-3">
                            <div>
                              <span className="text-xl font-black text-slate-900">
                                {productPriceLabel(
                                  catalog.getProductPrice(productId, marketCode),
                                  symbol,
                                )}
                              </span>
                              <span className="block text-[10px] text-slate-500">{businessPkg.pages} · one-time</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setWebsiteSelection({ id: productId, name: businessPkg.name });
                                openWizard({ family: "WEBSITE", code: productId });
                              }}
                              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors ${
                                isSelected
                                  ? "bg-emerald-600 text-white"
                                  : "bg-[#2563EB] text-white hover:bg-blue-700"
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="h-4 w-4" /> Selected
                                </>
                              ) : (
                                <>Select Business Build</>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })()}
                  </div>
                )}

                {/* Sub-Tab 1B: New Website Builds */}
                {websiteSubTab === "websites" && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {websitePackages.map((pkg) => {
                      const productId = pkg.code ?? pkg.id;
                      const isSelected = websiteSelection?.id === productId;
                      return (
                        <article
                          key={pkg.id}
                          className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                            isSelected
                              ? "border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/20"
                              : pkg.popular
                                ? "border-[#2563EB] ring-1 ring-[#2563EB]/20 bg-white"
                                : "border-slate-200 bg-white"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-2">
                              <h3 className="font-extrabold text-slate-900 text-sm">{pkg.name}</h3>
                              {pkg.badge && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                                  {pkg.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mb-3">{pkg.pages} · {pkg.timeline}</p>
                            <ul className="space-y-1.5 mb-4">
                              {pkg.deliverables.slice(0, 4).map((d) => (
                                <li key={d} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                                  <Check className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" /> {d}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <div className="mb-3">
                              <span className="text-lg font-extrabold text-slate-900">
                                {productPriceLabel(
                                  catalog.getProductPrice(productId, marketCode),
                                  symbol,
                                )}
                              </span>
                              <span className="text-[10px] text-slate-500 block">One-time build</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setWebsiteSelection({ id: productId, name: pkg.name });
                                openWizard({ family: "WEBSITE", code: productId });
                              }}
                              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                                isSelected
                                  ? "bg-emerald-600 text-white"
                                  : "bg-[#2563EB] text-white hover:bg-blue-700"
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="h-3.5 w-3.5" /> Selected
                                </>
                              ) : (
                                <>Select {pkg.name}</>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Sub-Tab 1C: E-Commerce Stores */}
                {websiteSubTab === "ecommerce" && (
                  <div className="grid sm:grid-cols-3 gap-4">
                    {catalog.ecommercePackages.map((pkg) => {
                      const productId = pkg.code ?? pkg.id;
                      const isSelected = websiteSelection?.id === productId;
                      return (
                        <article
                          key={pkg.id}
                          className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                            isSelected
                              ? "border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/20"
                              : pkg.popular
                                ? "border-[#2563EB] ring-1 ring-[#2563EB]/20 bg-white"
                                : "border-slate-200 bg-white"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-2">
                              <h3 className="font-extrabold text-slate-900 text-sm">{pkg.name}</h3>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700">
                                {pkg.products}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mb-3">{pkg.description}</p>
                            <ul className="space-y-1.5 mb-4">
                              {pkg.features.slice(0, 4).map((f) => (
                                <li key={f} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                                  <Check className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" /> {f}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <div className="mb-3">
                              <span className="text-lg font-extrabold text-slate-900">
                                {productPriceLabel(
                                  catalog.getProductPrice(productId, marketCode),
                                  symbol,
                                )}
                              </span>
                              <span className="text-[10px] text-slate-500 block">One-time store build</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setWebsiteSelection({ id: productId, name: pkg.name });
                                openWizard({ family: "ECOMMERCE", code: productId });
                              }}
                              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                                isSelected
                                  ? "bg-emerald-600 text-white"
                                  : "bg-[#2563EB] text-white hover:bg-blue-700"
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="h-3.5 w-3.5" /> Selected
                                </>
                              ) : (
                                <>Select {pkg.name}</>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Nested Add-Ons Collapsible Sub-Section inside Step 1 */}
                <div
                  id="addons"
                  aria-labelledby="addons-heading"
                  className="scroll-mt-44 rounded-2xl border border-slate-200 bg-slate-50/80 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={openSections["addons"]}
                    aria-controls="addons-panel"
                    onClick={() => toggleSection("addons")}
                    className="w-full flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-100/80 transition-colors"
                  >
                    <span className="flex flex-wrap items-center gap-2.5">
                      <Puzzle className="h-4 w-4 text-[#2563EB]" />
                      <span id="addons-heading" className="text-sm font-extrabold text-slate-900">
                        Step 1B · Add Optional Website Add-Ons &amp; Integrations
                      </span>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider rounded-full bg-white text-slate-600 border border-slate-200 px-2 py-0.5">
                        Optional ({addonItems.length})
                      </span>
                      {selectedAddOnsCount > 0 && (
                        <span className="text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5">
                          {selectedAddOnsCount} selected
                        </span>
                      )}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition-transform ${
                        openSections["addons"] ? "" : "-rotate-90"
                      }`}
                    />
                  </button>

                  <div id="addons-panel" hidden={!openSections["addons"]}>
                    <div className="px-5 pb-5 pt-3 border-t border-slate-200/80">
                      <p className="text-xs text-slate-600 mb-4">
                        Bolt feature modules (M-Pesa STK Push, Booking, SEO, Copywriting) onto your new or
                        existing website — and if you're moving hosts, migration to our hosting is always free.
                      </p>
                      {catalog.loading ? (
                        <div className="flex items-center gap-2 text-sm text-slate-500 py-6 justify-center">
                          <Loader2 className="h-4 w-4 animate-spin" /> Loading add-ons…
                        </div>
                      ) : (
                        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                          {addonItems.map((item) => {
                            const isSelected = selectedAddonIds.includes(item.productId);
                            return (
                              <article
                                key={item.id}
                                className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between hover:shadow-xs transition-shadow"
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-2 mb-1.5">
                                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                                      {item.name}
                                    </h3>
                                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 rounded-full px-2 py-0.5 shrink-0">
                                      {item.billingPeriod}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-500 mb-3">{item.description}</p>
                                </div>
                                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                  <span className="text-sm font-extrabold text-slate-900">
                                    {item.billingPeriod === "starting"
                                      ? item.formatted
                                      : formatMoney(item.amount, symbol)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedAddonIds((prev) =>
                                        prev.includes(item.productId) ? prev : [...prev, item.productId],
                                      );
                                      openWizard({ family: "ADDON", code: item.productId });
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                                      isSelected
                                        ? "bg-emerald-600 text-white"
                                        : "bg-slate-800 text-white hover:bg-slate-900"
                                    }`}
                                  >
                                    {isSelected ? (
                                      <Check className="h-3.5 w-3.5" />
                                    ) : (
                                      <Plus className="h-3.5 w-3.5" />
                                    )}
                                    {isSelected ? "Added" : "Add"}
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Step 1 Footer Navigation */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500">
                    {websiteSatisfied
                      ? `Selected: ${websiteSelection?.name}`
                      : "Select an existing website or a new build tier above to complete Step 1."}
                  </span>
                  <button
                    type="button"
                    onClick={() => openOnlyStep("domains")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
                  >
                    Continue to Step 2: Domain <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════════════════════════════
              STEP 2: DOMAIN NAME (MANDATORY — EXISTING OR NEW)
             ══════════════════════════════════════════════════════════════════ */}
          <section
            id="domains"
            aria-labelledby="domains-heading"
            className={`scroll-mt-44 rounded-3xl border-2 bg-white shadow-sm overflow-hidden transition-colors ${
              domainSatisfied ? "border-emerald-300" : "border-slate-200"
            }`}
          >
            <button
              type="button"
              aria-expanded={openSections["domains"]}
              aria-controls="domains-panel"
              onClick={() => toggleSection("domains")}
              className="w-full flex items-center justify-between gap-3 px-6 py-4 bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              <span className="flex flex-wrap items-center gap-3 text-left">
                <span
                  className={`inline-flex items-center justify-center size-7 rounded-full text-xs font-black ${
                    domainSatisfied ? "bg-emerald-500 text-slate-950" : "bg-[#14B8A6] text-slate-950"
                  }`}
                >
                  {domainSatisfied ? <Check className="h-4 w-4 stroke-[3]" /> : "2"}
                </span>
                <span id="domains-heading" className="text-base font-extrabold text-white">
                  {COMMERCIAL_FLOW_STEPS[1].title}
                </span>
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-wider rounded-full px-2.5 py-0.5 ${
                    domainSatisfied
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                      : "bg-amber-500/20 text-amber-300 border border-amber-400/40"
                  }`}
                >
                  {domainSatisfied ? "Completed" : "Step 2 · Required"}
                </span>
                {domainSelection && (
                  <span className="text-xs font-bold text-teal-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                    {domainSelection.name}
                    {domainSelection.meta ? ` (${domainSelection.meta})` : ""}
                  </span>
                )}
              </span>
              <ChevronDown
                className={`h-5 w-5 text-slate-300 shrink-0 transition-transform ${
                  openSections["domains"] ? "" : "-rotate-90"
                }`}
              />
            </button>

            <div id="domains-panel" hidden={!openSections["domains"]}>
              <div className="px-6 pb-6 border-t border-slate-100 pt-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-slate-600">
                    After having a website, you need a domain name. Connect a domain you already bought or register a
                    new one below.
                  </p>
                  <div className="flex items-center gap-2">
                    <label htmlFor="store-domain-input" className="sr-only">
                      Your domain name
                    </label>
                    <input
                      id="store-domain-input"
                      type="text"
                      value={domainNameInput}
                      onChange={(e) => setDomainNameInput(e.target.value)}
                      placeholder="e.g. yourbusiness.co.ke"
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB] w-full sm:w-56"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {catalog.domainPackages.map((dom) => {
                    const amount = isKenya ? dom.rawKes : dom.rawUsd;
                    const isSelected = domainSelection?.id === dom.id;

                    return (
                      <article
                        key={dom.id}
                        className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/20"
                            : dom.isExisting
                              ? "border-[#14B8A6] bg-teal-50/30"
                              : dom.popular
                                ? "border-[#2563EB] bg-white"
                                : "border-slate-200 bg-white"
                        }`}
                      >
                        <div>
                          {dom.badge && (
                            <span
                              className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full mb-2 ${
                                dom.isExisting
                                  ? "bg-[#14B8A6] text-slate-950"
                                  : "bg-blue-50 text-blue-700"
                              }`}
                            >
                              {dom.badge}
                            </span>
                          )}
                          <h3 className="font-extrabold text-slate-900 text-sm mb-1">{dom.name}</h3>
                          <p className="text-xs text-slate-500 mb-3">{dom.description}</p>
                          <ul className="space-y-1.5 mb-4">
                            {dom.features.map((f) => (
                              <li key={f} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                                <Check className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" /> {f}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="mb-3">
                            <span className="text-lg font-extrabold text-slate-900">
                              {amount === 0 ? "Free" : formatMoney(amount, symbol)}
                            </span>
                            <span className="text-[10px] text-slate-500 block">
                              {dom.billingPeriod === "year" ? "Per year" : "Included DNS setup"}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setDomainSelection({
                                id: dom.id,
                                name: dom.name,
                                ...(domainNameInput.trim() ? { meta: domainNameInput.trim() } : {}),
                              });
                              openWizard({ family: "DOMAIN", code: dom.code ?? dom.id });
                            }}
                            className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                              isSelected
                                ? "bg-emerald-600 text-white"
                                : dom.isExisting
                                  ? "bg-[#0F172A] text-white hover:bg-slate-800"
                                  : "bg-[#2563EB] text-white hover:bg-blue-700"
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <Check className="h-3.5 w-3.5" /> Selected
                              </>
                            ) : dom.isExisting ? (
                              <>Use Existing Domain</>
                            ) : (
                              <>Select Domain</>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Step 2 Footer Navigation */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500">
                    {domainSatisfied
                      ? `Selected: ${domainSelection?.name}`
                      : "Choose an existing domain or new registration to complete Step 2."}
                  </span>
                  <button
                    type="button"
                    onClick={() => openOnlyStep("hosting")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
                  >
                    Continue to Step 3: Hosting <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════════════════════════════
              STEP 3: MANAGED HOSTING PACKAGE (MANDATORY)
             ══════════════════════════════════════════════════════════════════ */}
          <section
            id="hosting"
            aria-labelledby="hosting-heading"
            className={`scroll-mt-44 rounded-3xl border-2 bg-white shadow-sm overflow-hidden transition-colors ${
              hostingSatisfied ? "border-emerald-300" : "border-slate-200"
            }`}
          >
            <button
              type="button"
              aria-expanded={openSections["hosting"]}
              aria-controls="hosting-panel"
              onClick={() => toggleSection("hosting")}
              className="w-full flex items-center justify-between gap-3 px-6 py-4 bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              <span className="flex flex-wrap items-center gap-3 text-left">
                <span
                  className={`inline-flex items-center justify-center size-7 rounded-full text-xs font-black ${
                    hostingSatisfied ? "bg-emerald-500 text-slate-950" : "bg-[#14B8A6] text-slate-950"
                  }`}
                >
                  {hostingSatisfied ? <Check className="h-4 w-4 stroke-[3]" /> : "3"}
                </span>
                <span id="hosting-heading" className="text-base font-extrabold text-white">
                  {COMMERCIAL_FLOW_STEPS[2].title}
                </span>
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-wider rounded-full px-2.5 py-0.5 ${
                    hostingSatisfied
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                      : "bg-amber-500/20 text-amber-300 border border-amber-400/40"
                  }`}
                >
                  {hostingSatisfied ? "Completed" : "Step 3 · Required"}
                </span>
                {hostingSelection && (
                  <span className="text-xs font-bold text-teal-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                    {hostingSelection.name}
                  </span>
                )}
              </span>
              <ChevronDown
                className={`h-5 w-5 text-slate-300 shrink-0 transition-transform ${
                  openSections["hosting"] ? "" : "-rotate-90"
                }`}
              />
            </button>

            <div id="hosting-panel" hidden={!openSections["hosting"]}>
              <div className="px-6 pb-6 border-t border-slate-100 pt-5 space-y-5">
                <p className="text-xs sm:text-sm text-slate-600">
                  Choose a managed cloud hosting package for fast online visibility, automated SSL, and daily offsite
                  R2 backups.
                </p>

                {/* Interactive Commitment Cycle Selector for Hosting */}
                <div className="flex flex-col items-center justify-center gap-2 pt-1 pb-2">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Select Hosting Commitment Term &amp; Unlock Progressive Discounts
                  </div>
                  <div className="inline-flex flex-wrap items-center justify-center p-1.5 bg-slate-100 rounded-2xl border border-slate-200 gap-1 shadow-inner">
                    {BILLING_CYCLES_META.map((meta) => {
                      const isSelected = hostingCycle === meta.cycle;
                      return (
                        <button
                          key={meta.cycle}
                          type="button"
                          onClick={() => setHostingCycle(meta.cycle)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                            isSelected
                              ? "bg-[#2563EB] text-white shadow-sm"
                              : "text-slate-600 hover:text-slate-900 hover:bg-white"
                          }`}
                        >
                          <span>{meta.pillLabel}</span>
                          {meta.popular && !isSelected && (
                            <span className="text-[9px] bg-blue-100 text-[#2563EB] px-1.5 py-0.5 rounded-full font-extrabold">
                              Popular
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {catalog.loading && hostingItems.length === 0 ? (
                  <div className="flex items-center gap-2 text-sm text-slate-500 py-10 justify-center">
                    <Loader2 className="h-5 w-5 animate-spin" /> Loading hosting packages…
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {hostingItems.map((item) => {
                      const isSelected = hostingSelection?.id === item.id;
                      return (
                        <article
                          key={item.id}
                          className={`rounded-2xl border overflow-hidden bg-white shadow-sm flex flex-col hover:shadow-md transition-all ${
                            isSelected ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-slate-200"
                          }`}
                        >
                          <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-5 py-3.5">
                            <h3 className="text-white font-bold text-base">{item.name}</h3>
                          </div>
                          <div className="p-5 flex flex-col flex-1">
                            <p className="text-xs text-slate-500 mb-4">{item.description}</p>
                            <ul className="space-y-2 mb-5 flex-1">
                              {item.features.map((f) => (
                                <li key={f} className="flex items-start gap-2 text-xs text-slate-600">
                                  <Check className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" /> {f}
                                </li>
                              ))}
                            </ul>
                            <div className="mb-4">
                              <span className="text-2xl font-extrabold text-slate-900">
                                {formatMoney(item.amount, symbol)}
                              </span>
                              <span className="text-xs text-slate-500"> /{item.billingPeriod}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setHostingSelection({ id: item.id, name: item.name });
                                openWizard({ family: "HOSTING", planName: item.planName });
                              }}
                              className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                                isSelected
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-800 text-white hover:bg-slate-900"
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="h-4 w-4" /> Selected
                                </>
                              ) : (
                                <>
                                  <Plus className="h-4 w-4" /> Select Hosting
                                </>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Step 3 Footer Navigation */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500">
                    {hostingSatisfied
                      ? `Selected: ${hostingSelection?.name ?? "Included in Plan"}`
                      : "Select a hosting package above to complete Step 3."}
                  </span>
                  <button
                    type="button"
                    onClick={() => openOnlyStep("plans")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
                  >
                    Continue to Step 4: Care Plan <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════════════════════════════
              STEP 4: WEBSITE CARE & MAINTENANCE PLAN (OPTIONAL)
             ══════════════════════════════════════════════════════════════════ */}
          <section
            id="plans"
            aria-labelledby="plans-heading"
            className={`scroll-mt-44 rounded-3xl border-2 bg-white shadow-sm overflow-hidden transition-colors ${
              careSatisfied ? "border-emerald-300" : "border-slate-200"
            }`}
          >
            <button
              type="button"
              aria-expanded={openSections["plans"]}
              aria-controls="plans-panel"
              onClick={() => toggleSection("plans")}
              className="w-full flex items-center justify-between gap-3 px-6 py-4 bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              <span className="flex flex-wrap items-center gap-3 text-left">
                <span
                  className={`inline-flex items-center justify-center size-7 rounded-full text-xs font-black ${
                    careSatisfied ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-white"
                  }`}
                >
                  {careSatisfied ? <Check className="h-4 w-4 stroke-[3]" /> : "4"}
                </span>
                <span id="plans-heading" className="text-base font-extrabold text-white">
                  {COMMERCIAL_FLOW_STEPS[3].title}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/40 px-2.5 py-0.5">
                  Step 4 · Optional
                </span>
                {planSelection && (
                  <span className="text-xs font-bold text-teal-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                    {planSelection.name}
                  </span>
                )}
              </span>
              <ChevronDown
                className={`h-5 w-5 text-slate-300 shrink-0 transition-transform ${
                  openSections["plans"] ? "" : "-rotate-90"
                }`}
              />
            </button>

            <div id="plans-panel" hidden={!openSections["plans"]}>
              <div className="px-6 pb-6 border-t border-slate-100 pt-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-slate-600">
                    Optional ongoing maintenance that keeps your site updated, backed up, and secure. You can add a
                    care plan below or proceed with the standard post-launch warranty.
                  </p>
                  {planSelection && (
                    <button
                      type="button"
                      onClick={() => setPlanSelection(null)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 shrink-0"
                    >
                      Skip Care Plan (Warranty Only)
                    </button>
                  )}
                </div>

                {/* Interactive Commitment Cycle Selector for Care Plans */}
                <div className="flex flex-col items-center justify-center gap-2 pt-1 pb-2">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Select Care Commitment Term &amp; Unlock Progressive Discounts
                  </div>
                  <div className="inline-flex flex-wrap items-center justify-center p-1.5 bg-slate-100 rounded-2xl border border-slate-200 gap-1 shadow-inner">
                    {BILLING_CYCLES_META.map((meta) => {
                      const isSelected = careCycle === meta.cycle;
                      return (
                        <button
                          key={meta.cycle}
                          type="button"
                          onClick={() => setCareCycle(meta.cycle)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                            isSelected
                              ? "bg-[#2563EB] text-white shadow-sm"
                              : "text-slate-600 hover:text-slate-900 hover:bg-white"
                          }`}
                        >
                          <span>{meta.pillLabel}</span>
                          {meta.popular && !isSelected && (
                            <span className="text-[9px] bg-blue-100 text-[#2563EB] px-1.5 py-0.5 rounded-full font-extrabold">
                              Popular
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {catalog.loading ? (
                  <div className="flex items-center gap-2 text-sm text-slate-500 py-10 justify-center">
                    <Loader2 className="h-5 w-5 animate-spin" /> Loading care plans…
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
                    {storePlans.map(({ plan, slug }) => {
                      const marketing = PLAN_MARKETING[slug];
                      const cycleMeta = getBillingCycleMeta(careCycle);
                      const baseMonthly = isKenya ? plan.priceMonthlyKes : plan.priceMonthly;
                      const baseAnnual = isKenya ? plan.priceAnnualKes : plan.priceAnnual;
                      const cyclePrice = calculatePlanCyclePrice(baseMonthly, cycleMeta.enumValue, {
                        canonicalAnnualAmount: baseAnnual,
                        isKes: isKenya,
                      });
                      const isPlanSelected = planSelection?.id === slug;
                      const headerStyle = PLAN_HEADER_STYLES[slug] ?? "bg-slate-800 text-white";
                      const displayName = plan.name;
                      return (
                        <article
                          key={slug}
                          className={`rounded-2xl border overflow-hidden bg-white shadow-sm flex flex-col transition-shadow hover:shadow-md ${
                            isPlanSelected
                              ? "border-emerald-500 ring-2 ring-emerald-500/20"
                              : plan.tier === "RECOMMENDED"
                                ? "border-[#2563EB] ring-1 ring-[#2563EB]/30"
                                : "border-slate-200"
                          }`}
                        >
                          <div className={`px-5 py-4 flex items-center justify-between ${headerStyle}`}>
                            <h3 className="text-white font-extrabold text-lg tracking-tight">{displayName}</h3>
                            {plan.tier === "RECOMMENDED" ||
                            slug === "growth" ||
                            slug === "care-business" ? (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 text-white">
                                Popular
                              </span>
                            ) : null}
                          </div>
                          <div className="p-5 flex flex-col flex-1">
                            <p className="text-xs text-slate-500 mb-4">{marketing?.description ?? ""}</p>
                            <ul className="space-y-2 mb-5 flex-1">
                              {(marketing?.features ?? []).slice(0, 5).map((f) => (
                                <li key={f} className="flex items-start gap-2 text-xs text-slate-600">
                                  <Check className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" /> {f}
                                </li>
                              ))}
                            </ul>
                            <div className="flex flex-col mb-4">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-extrabold text-slate-900">
                                  {formatMoney(cyclePrice.amount, symbol)}
                                </span>
                                <span className="text-xs text-slate-500">
                                  /{cycleMeta.label.toLowerCase()}
                                </span>
                              </div>
                              {cycleMeta.durationMonths > 1 && (
                                <span className="text-[11px] font-semibold text-emerald-600">
                                  {formatMoney(cyclePrice.monthlyEquivalent, symbol)}/mo equivalent
                                  {cyclePrice.discountPct > 0 ? ` (-${cyclePrice.discountPct}%)` : ""}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setPlanSelection({
                                  id: slug,
                                  name: `${displayName} (${cycleMeta.label})`,
                                  family: plan.family,
                                });
                                openWizard({ family: plan.family, planName: plan.name });
                              }}
                              className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                                isPlanSelected
                                  ? "bg-emerald-600 text-white"
                                  : "bg-[#2563EB] text-white hover:bg-blue-700"
                              }`}
                            >
                              {isPlanSelected ? (
                                <>
                                  <Check className="h-4 w-4" /> Selected
                                </>
                              ) : (
                                <>
                                  <Plus className="h-4 w-4" /> Configure
                                </>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Contextual WhatsApp Support Banner */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
            <div>
              <p className="text-sm font-bold text-emerald-950">Need a custom enterprise scope or proposal?</p>
              <p className="text-xs text-emerald-700">
                Generate a formal PDF proposal in our Quote Calculator or chat directly with our solutions engineering
                team on WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <D6Link
                href="/quote"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs sm:text-sm font-bold hover:bg-slate-800 transition-colors shadow-sm"
              >
                Formal Proposal Builder <ArrowRight className="h-4 w-4" />
              </D6Link>
              <WhatsAppLink
                source="store"
                message="Hello BazionWeb, I'm configuring my stack and need help choosing the right package."
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-700 transition-colors shadow-sm"
                iconClassName="h-4 w-4"
              >
                Chat on WhatsApp
              </WhatsAppLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
