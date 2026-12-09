"use client";

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN 6 — PRICING PAGE PARTS.
// Companions for pages/pricing.tsx (the price book view); split out only to
// keep that file manageable:
//   • AddonPriceCard          — legacy components/pricing/AddonPriceCard.tsx
//   • PricingPrinciplesSection — legacy components/pricing/PricingPrinciplesSection.tsx
//   • PricingWizardSummary     — replaces the legacy store/StoreOrderSummary cart
//     rail: identical card chrome + mandatory 4-step stack checklist, but the
//     checkout action opens the platform wizard (there is no cart flow here).
// Adaptations: next/link → D6Link; add-on prices flow from ../catalog data
// (passed in by the pricing view); /quote links → wizard CTAs.
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from "react";
import { useWizard } from "@/components/site/wizard-v2";
import { D6Link as Link } from "../router";
import { PRICING_PRINCIPLES, type AddOnItem, type Market } from "../catalog";
import { useD6Market } from "../lib";
import {
  ArrowRight,
  CheckCircle,
  CircleAlert,
  Clock,
  DollarSign,
  Globe,
  Layout,
  Layers,
  Lock,
  Server,
  ShieldCheck,
  ShoppingCart,
  Wrench,
} from "lucide-react";

// ─── Add-on price card (legacy AddonPriceCard.tsx) ──────────────────────────

interface AddonPriceCardProps {
  market: Market;
  /** The full add-on rate card from ../catalog (single source of prices). */
  addOns: AddOnItem[];
  /** Pay-as-you-go engineering rates from ../catalog, per market. */
  hourlyRates: { kenya: string; international: string };
}

export function AddonPriceCard({ market, addOns, hourlyRates }: AddonPriceCardProps) {
  const [filter, setFilter] = useState<"all" | "feature" | "integration" | "marketing" | "workflow">("all");
  const openWizard = useWizard((s) => s.openWizard);

  const filteredItems = addOns.filter((item) => filter === "all" || item.category === filter);

  return (
    <div className="space-y-8">
      {/* Category selector */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(
          [
            { id: "all", label: "All Add-Ons" },
            { id: "feature", label: "Features & Pages" },
            { id: "integration", label: "Payments & APIs" },
            { id: "marketing", label: "SEO & Copy" },
            { id: "workflow", label: "Delivery & Ops" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              filter === tab.id
                ? "bg-[#0F172A] text-white shadow-sm"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid of Add-Ons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.map((item) => {
          const price = market === "kenya" ? item.kenyaPrice : item.intlPrice;
          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-[#2563EB]/40 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-bold text-[#0F172A] text-base">{item.name}</h3>
                  <span className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                    {price}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">{item.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {item.category}
                </span>
                {/* Legacy /quote?addon= deep link → platform wizard (add-ons step) */}
                <button
                  type="button"
                  onClick={() => openWizard({ family: "ADDON" })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-blue-800 transition-colors"
                >
                  Configure in Quote <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pay-as-you-go Technical Support Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-[#1E293B] text-white rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-slate-800">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-600/30 border border-blue-400/20 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
                Flexible Support
              </span>
              <span className="text-[11px] bg-white/10 px-2 py-0.5 rounded-full text-slate-300">
                No Contract Needed
              </span>
            </div>
            <h4 className="text-lg md:text-xl font-bold text-white">
              Pay-As-You-Go Engineering & Tech Support
            </h4>
            <p className="text-xs md:text-sm text-slate-300 max-w-xl mt-1">
              Need on-demand troubleshooting, speed audits, or custom fixes without a monthly care subscription? Book our senior engineers on demand.
            </p>
          </div>
        </div>

        <div className="text-center md:text-right shrink-0 w-full md:w-auto">
          <div className="text-2xl md:text-3xl font-extrabold text-white">
            {hourlyRates[market]}
          </div>
          <p className="text-[11px] text-slate-400 mb-3">Billed per engineer hour with live time logs</p>
          <Link
            href="/contact?service=hourly-support"
            className="btn-primary text-xs px-5 py-2.5 w-full md:w-auto justify-center"
          >
            Request Support Hours
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Commercial & pricing principles (legacy PricingPrinciplesSection.tsx) ───

const PRINCIPLE_ICONS = [
  ShieldCheck,
  Layers,
  DollarSign,
  CheckCircle,
  Clock,
  Lock,
];

export function PricingPrinciplesSection() {
  return (
    <section className="section bg-white border-t border-slate-100">
      <div className="container-default max-w-6xl">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#2563EB] mb-3">
            BazionWeb Code of Integrity
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A] mb-4">
            Our Commercial & Pricing Principles
          </h2>
          <p className="text-slate-500 text-base leading-relaxed">
            We operate on radical scope clarity, zero technical hostage-taking, and transparent client ownership.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PRICING_PRINCIPLES.map((principle, index) => {
            const Icon = PRINCIPLE_ICONS[index % PRINCIPLE_ICONS.length];
            return (
              <div
                key={principle.title}
                className="bg-slate-50/70 rounded-2xl p-7 border border-slate-100 hover:border-slate-200 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-100/60 text-[#2563EB] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#0F172A] text-base mb-2">
                  {principle.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {principle.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Post-launch warranty table */}
        <div className="mt-12 bg-blue-50/50 rounded-2xl border border-blue-100 p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h4 className="font-bold text-[#0F172A] text-lg">
                Included Post-Launch Defect Warranty by Tier
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Every website build includes an ironclad warranty covering defect fixes and launch stability.
              </p>
            </div>
            <span className="self-start md:self-auto text-xs font-bold bg-[#2563EB] text-white px-3 py-1.5 rounded-full">
              Zero Billable Extras During Window
            </span>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {[
              { tier: "Launch", days: "14 Days Free Support", for: "Startups & Brochure Sites" },
              { tier: "Business", days: "30 Days Free Support", for: "SMEs & Organizations" },
              { tier: "Professional", days: "60 Days Free Support", for: "High-Touch Corporate" },
              { tier: "Corporate", days: "90 Days Dedicated SLA", for: "Custom Enterprise & Portals" },
            ].map((w) => (
              <div key={w.tier} className="bg-white rounded-xl p-4 border border-blue-100/70 shadow-xs text-center">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">{w.tier}</div>
                <div className="text-sm font-extrabold text-[#2563EB] mb-1">{w.days}</div>
                <div className="text-[11px] text-slate-500">{w.for}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Right-rail summary (replaces legacy StoreOrderSummary cart rail) ─────────

/**
 * The legacy page froze a live shopping-cart summary in this rail. The cart
 * flow is gone: this keeps the identical card layout — dark schedule header,
 * mandatory 4-step stack checklist with jump links into the left column — and
 * its primary CTA opens the platform wizard instead of the checkout.
 */
export function PricingWizardSummary({
  onSelectStep,
}: {
  /** Jump into the matching configurator step in the left column. */
  onSelectStep: (stepId: "websites" | "domains" | "hosting" | "plans") => void;
}) {
  const openWizard = useWizard((s) => s.openWizard);
  const { marketCode, marketDef } = useD6Market();

  return (
    <section
      aria-label="Stack configuration summary"
      className="rounded-3xl border-2 border-slate-200 bg-white shadow-xl overflow-hidden"
    >
      <div className="bg-[#0F172A] px-5 py-4 text-white border-b border-slate-800">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#14B8A6]">
            <ShoppingCart className="h-4 w-4" /> Guided Stack Builder
          </span>
          <span className="text-[11px] font-bold rounded-full bg-white/10 px-2.5 py-0.5 border border-white/15">
            Live Price Book
          </span>
        </div>
        <div className="mt-2 flex items-baseline justify-between pt-2 border-t border-slate-800/80">
          <span className="text-[11px] font-semibold text-slate-300">Active commercial schedule:</span>
          <span className="text-lg font-black text-white">
            {marketDef.currency} {marketCode === "KE" ? "· M-Pesa" : "· Card / Wire"}
          </span>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Mandatory 4-step stack checklist */}
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
            Mandatory Step-by-Step Stack Flow
          </p>
          <ul className="space-y-2">
            {/* Step 1: Website / App (Mandatory) */}
            <li className="flex items-start gap-2 text-xs rounded-xl px-3 py-2 border transition-colors border-amber-200 bg-amber-50/70 text-amber-900">
              <CircleAlert className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <span className="font-semibold flex-1">
                1. Choose Website (New or Existing) — required{" "}
                <button
                  type="button"
                  onClick={() => onSelectStep("websites")}
                  className="text-[#2563EB] font-bold hover:underline"
                >
                  (Step 1)
                </button>
              </span>
              <Layout className="h-3.5 w-3.5 ml-auto text-slate-400 shrink-0" />
            </li>

            {/* Step 2: Domain Name (Mandatory) */}
            <li className="flex items-start gap-2 text-xs rounded-xl px-3 py-2 border transition-colors border-amber-200 bg-amber-50/70 text-amber-900">
              <CircleAlert className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <span className="font-semibold flex-1">
                2. Choose Domain (Existing or New) — required{" "}
                <button
                  type="button"
                  onClick={() => onSelectStep("domains")}
                  className="text-[#2563EB] font-bold hover:underline"
                >
                  (Step 2)
                </button>
              </span>
              <Globe className="h-3.5 w-3.5 ml-auto text-slate-400 shrink-0" />
            </li>

            {/* Step 3: Managed Hosting (Mandatory) */}
            <li className="flex items-start gap-2 text-xs rounded-xl px-3 py-2 border transition-colors border-amber-200 bg-amber-50/70 text-amber-900">
              <CircleAlert className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <span className="font-semibold flex-1">
                3. Add hosting — required{" "}
                <button
                  type="button"
                  onClick={() => onSelectStep("hosting")}
                  className="text-[#2563EB] font-bold hover:underline"
                >
                  (browse hosting)
                </button>
              </span>
              <Server className="h-3.5 w-3.5 ml-auto text-slate-400 shrink-0" />
            </li>

            {/* Step 4: Care Plan (Required — must-have stack) */}
            <li className="flex items-start gap-2 text-xs rounded-xl px-3 py-2 border transition-colors border-amber-200 bg-amber-50/70 text-amber-900">
              <CircleAlert className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <span className="font-semibold flex-1">
                4. Choose care plan — required{" "}
                <button
                  type="button"
                  onClick={() => onSelectStep("plans")}
                  className="text-[#2563EB] font-bold hover:underline"
                >
                  (add care)
                </button>
              </span>
              <Wrench className="h-3.5 w-3.5 ml-auto text-slate-400 shrink-0" />
            </li>
          </ul>
        </div>

        {/* Builder hint (the legacy empty-cart guidance) */}
        <p className="text-xs text-slate-500 text-center py-3">
          Start at Step 1 (Website/App), then pick your Domain (Step 2), Hosting (Step 3), and Care Plan (Step 4) — the complete required stack, configured in the guided builder.
        </p>

        {/* Schedule note (the legacy totals block) */}
        <div className="border-t border-slate-200 pt-3 space-y-1.5">
          <div className="flex justify-between text-xs text-slate-800">
            <span className="font-bold">Price Book 2026</span>
            <span className="font-black text-sm text-slate-900">
              {marketCode === "KE" ? "KES" : "USD"} schedule
            </span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Every price on this page renders live from the official {marketDef.currency} commercial schedule — the guided builder produces your final itemized quotation.
          </p>
        </div>

        {/* CTA — legacy "Continue to Secure Checkout" → platform wizard */}
        <button
          type="button"
          onClick={() => openWizard()}
          title="Configure your complete stack in the guided builder"
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 transition-colors shadow-sm"
        >
          Configure & Get Instant Quote <ArrowRight className="h-4 w-4" />
        </button>
        <p className="text-[11px] rounded-xl border border-amber-200 bg-amber-50/70 text-amber-900 px-3 py-2 leading-relaxed">
          Recommended order: <strong>1. Website/App</strong> (new build or existing website) &rarr;{" "}
          <strong>2. Domain</strong> (existing or new) &rarr; <strong>3. Hosting</strong> &rarr; <strong>4. Care Plan</strong> — every Bazion site ships with the complete stack (wizard-enforced, warranty included).
        </p>
      </div>
    </section>
  );
}
