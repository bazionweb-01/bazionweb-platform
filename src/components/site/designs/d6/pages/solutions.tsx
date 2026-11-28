"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — SOLUTIONS pages (port of the legacy bazionweb.com):
//   app/(public)/solutions/page.tsx                    → SolutionsPage
//   app/(public)/solutions/[slug]/page.tsx              → SolutionDetailPage
//   app/(public)/solutions/[slug]/SolutionPricingCard.tsx → internal card
//
// Adaptations:
// - next/link → D6Link · generateStaticParams/generateMetadata dropped (SPA)
// - SOLUTIONS_DATA → useD6Catalog().solutionsData (catalog-built; every bundle
//   and add-on price string already flows from the platform catalog)
// - `/quote…` provisioning CTAs → platform wizard (openWizard); verticals
//   preselect the same offering codes the catalog's recommendedBundle uses
// - unknown slug → in-page 404 (SPA equivalent of the legacy notFound())
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import {
  Building2,
  Church,
  GraduationCap,
  HeartHandshake,
  Rocket,
  Briefcase,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  HelpCircle,
  Check,
} from "lucide-react";
import { D6Link } from "../router";
import { Breadcrumbs, JsonLd, MarketPriceText, MarketPriceTag } from "../ui";
import { useD6Catalog, type SolutionAddonItem, type SolutionVertical } from "../catalog";
import { useWizard, type WizardPreselect } from "@/components/site/wizard-v2";

// ─── Sector icons (page-local — mirrors the legacy verticalIcons map) ───────

const verticalIcons: Record<string, React.ElementType> = {
  smes: Building2,
  churches: Church,
  education: GraduationCap,
  ngos: HeartHandshake,
  startups: Rocket,
  "professional-services": Briefcase,
};

/**
 * `/quote?solution=<slug>` preselections for the platform wizard — one entry
 * per vertical, pointing at the same offering the catalog's recommendedBundle
 * prices (e.g. smes → website-business, education → custom-institutional).
 */
const SOLUTION_WIZARD_PRESELECT: Record<string, WizardPreselect> = {
  smes: { family: "WEBSITE", code: "website-business" },
  churches: { family: "WEBSITE", code: "website-professional" },
  education: { family: "CUSTOM_SYSTEM", code: "custom-institutional" },
  ngos: { family: "WEBSITE", code: "website-professional" },
  startups: { family: "CUSTOM_SYSTEM", code: "custom-platform" },
  "professional-services": { family: "WEBSITE", code: "website-professional" },
};

// ─── Solutions overview (legacy /solutions) ─────────────────────────────────

export function SolutionsPage() {
  const { solutionsData } = useD6Catalog();
  const openWizard = useWizard((s) => s.openWizard);

  const verticals = Object.values(solutionsData);

  return (
    <div className="bg-[#F8FAFC]">
      {/* ─── Hero ─── */}
      <section className="bg-[#0F172A] pt-32 pb-20 text-white relative overflow-hidden">
        <div className="container-default relative z-10 text-center max-w-4xl mx-auto">
          <div className="flex justify-center mb-4">
            <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Solutions" }]} />
          </div>

          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">
            Domain-Specific Digital Engineering
          </span>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight">
            Digital platforms engineered for your organization
          </h1>

          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
            We don&apos;t build generic brochure websites. We solve industry-specific bottlenecks: from M-Pesa tithe automation for churches to student portals for schools and high-converting funnels for SMEs.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <button type="button" onClick={() => openWizard()} className="btn-primary text-sm px-6 py-3">
              Configure Your Solution
            </button>
            <D6Link
              href="/pricing"
              className="px-6 py-3 rounded-xl border border-slate-700 hover:border-slate-500 text-white text-sm font-semibold transition-colors"
            >
              Explore Pricing
            </D6Link>
          </div>
        </div>
      </section>

      {/* ─── Solutions Grid ─── */}
      <section className="py-20">
        <div className="container-default">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-[#0F172A] mb-4">
              Select Your Organizational Sector
            </h2>
            <p className="text-slate-600 text-sm md:text-base">
              Every vertical is backed by specialized feature stacks, compliance workflows, and proven case benchmarks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {verticals.map(vertical => {
              const Icon = verticalIcons[vertical.slug] || Building2;
              return (
                <div
                  key={vertical.slug}
                  className="bg-white rounded-2xl border border-slate-200/80 p-8 hover:shadow-xl hover:border-[#14B8A6]/40 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center mb-6 group-hover:bg-[#14B8A6] transition-colors">
                      <Icon className="w-6 h-6 text-[#0D9488] group-hover:text-white transition-colors" />
                    </div>

                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      {vertical.badge}
                    </span>

                    <h3 className="text-xl font-bold text-[#0F172A] mb-3 group-hover:text-[#0D9488] transition-colors">
                      {vertical.name}
                    </h3>

                    <p className="text-xs md:text-sm text-slate-600 leading-relaxed mb-6">
                      {vertical.shortDesc}
                    </p>

                    <div className="space-y-2 mb-6 pt-4 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Key Capabilities:
                      </div>
                      {vertical.solutionStack.slice(0, 3).map((item, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{item.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <D6Link
                      href={`/solutions/${vertical.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#0D9488] group-hover:text-[#0f766e] transition-colors"
                    >
                      <span>Explore {vertical.name} Platform</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </D6Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Bottom CTA ─── */}
      <section className="bg-gradient-to-br from-[#0F172A] to-slate-900 py-16 text-white text-center">
        <div className="container-default max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-extrabold mb-4 text-white">
            Need a tailored solution for your organization?
          </h2>
          <p className="text-slate-300 text-sm md:text-base mb-8">
            Our systems engineers can walk you through architecture, data compliance, and return on investment during a free technical assessment.
          </p>
          <button type="button" onClick={() => openWizard()} className="btn-primary text-sm px-8 py-3.5 shadow-lg">
            Request an Organizational Assessment
          </button>
        </div>
      </section>
    </div>
  );
}

// ─── Solution pricing card (legacy SolutionPricingCard.tsx, exact) ──────────

interface BundleProps {
  bundle: SolutionVertical["recommendedBundle"];
  addons: (string | SolutionAddonItem)[];
}

/**
 * Bundle + add-on investment card. Every amount is a catalog-built price
 * string rendered through the market-aware <MarketPriceText /> island.
 */
function SolutionPricingCard({ bundle, addons }: BundleProps) {
  const openWizard = useWizard((s) => s.openWizard);

  return (
    <div className="bg-white rounded-3xl border-2 border-[#0D9488]/40 shadow-xl overflow-hidden">
      <div className="bg-[#0F172A] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#14B8A6] mb-1 block">
            Integrated Solution Stack
          </span>
          <h3 className="text-2xl font-black text-white">{bundle.packageName}</h3>
          <p className="text-xs text-slate-300 mt-1 max-w-md">{bundle.summary}</p>
        </div>

        <div className="text-left md:text-right shrink-0">
          <div className="text-xs text-slate-400 font-medium">Build Investment</div>
          <div className="text-3xl font-black text-white tracking-tight">
            <MarketPriceText ke={bundle.packagePriceKenya} global={bundle.packagePriceIntl} />
          </div>
          <div className="text-xs text-teal-400 font-semibold mt-0.5">
            + {bundle.carePlan} (
            <MarketPriceText ke={bundle.carePriceKenya} global={bundle.carePriceIntl} />)
          </div>
          <div className="flex items-center md:justify-end gap-1.5 text-[10px] text-slate-400 mt-1">
            <span><MarketPriceTag /></span>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Core Scope Deliverables:
          </h4>
          <div className="space-y-2.5">
            {[
              "Custom UI/UX architecture aligned with your sector",
              "Full CMS & self-service administration",
              "Enterprise security hardening & automated daily backups",
              "Core Web Vitals performance tuning (Lighthouse 90+)",
              "Staff training video & operational documentation",
              "Dedicated defect warranty period included",
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700">
                <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Recommended Modular Add-Ons:
          </h4>
          <div className="space-y-2 mb-6">
            {addons.map((addon, i) => {
              const component = typeof addon === "string"
                ? addon
                : (
                  <span>
                    {addon.title} (
                    <MarketPriceText ke={addon.priceKenya} global={addon.priceIntl} />)
                  </span>
                );
              return (
                <div key={i} className="flex items-center gap-2 text-xs font-medium text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]" />
                  <span>{component}</span>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => openWizard()}
              className="btn-primary w-full justify-center text-xs py-3 shadow-md"
            >
              Configure in Digital Quotation Engine <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>100% Client Asset &amp; Data Ownership Guaranteed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Solution detail (legacy /solutions/[slug]) ──────────────────────────────

function SolutionNotFound() {
  return (
    <section className="min-h-[70vh] bg-[#0F172A] flex items-center justify-center px-4 pt-20">
      <div className="text-center max-w-lg">
        <div className="text-8xl font-black text-white/10 mb-2 leading-none">404</div>
        <h1 className="text-2xl font-bold text-white mb-3">Solution not found</h1>
        <p className="text-slate-400 mb-10 leading-relaxed">
          This sector solution doesn&apos;t exist — or has been moved. Let&apos;s get you back to the catalog.
        </p>
        <D6Link href="/solutions" className="btn-primary px-6 py-3">
          Back to solutions
        </D6Link>
      </div>
    </section>
  );
}

export function SolutionDetailPage({ slug }: { slug: string }) {
  const { solutionsData } = useD6Catalog();
  const openWizard = useWizard((s) => s.openWizard);

  const data = solutionsData[slug];
  if (!data) return <SolutionNotFound />;

  const wizardPreselect = SOLUTION_WIZARD_PRESELECT[data.slug] ?? {};

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faqs.map(f => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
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
                { name: "Solutions", href: "/solutions" },
                { name: data.name },
              ]}
            />
          </div>

          <span className="inline-block text-xs font-bold tracking-widest uppercase text-[#14B8A6] bg-teal-950/60 px-3.5 py-1 rounded-full border border-teal-800/40 mb-4">
            {data.badge}
          </span>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight">
            {data.heroTitle}
          </h1>

          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
            {data.heroSubtitle}
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => openWizard(wizardPreselect)}
              className="btn-primary text-sm px-7 py-3.5 shadow-md shadow-teal-500/20"
            >
              Configure Your Platform Quote
            </button>
            <D6Link
              href="/contact"
              className="px-6 py-3.5 rounded-xl border border-slate-700 hover:border-slate-500 text-white text-sm font-semibold transition-colors"
            >
              Book Solutions Call
            </D6Link>
          </div>
        </div>
      </section>

      {/* ─── Sector Overview & Pain Points ─── */}
      <section className="py-20">
        <div className="container-default max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0D9488] mb-2 block">
              The Reality of the Sector
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-[#0F172A] mb-4">
              Common Bottlenecks We Eliminate
            </h2>
            <p className="text-slate-600 text-sm md:text-base">
              {data.overview}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {data.painPoints.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-rose-600 text-xs font-bold uppercase tracking-wider mb-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>The Problem</span>
                  </div>
                  <h3 className="font-bold text-[#0F172A] text-base mb-2">{item.problem}</h3>
                  <p className="text-xs text-slate-500 mb-4">{item.consequence}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 bg-teal-50/50 -mx-6 -mb-6 p-6 rounded-b-2xl">
                  <div className="flex items-center gap-1.5 text-teal-700 text-xs font-bold uppercase tracking-wider mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>BazionWeb Solution</span>
                  </div>
                  <p className="text-xs text-slate-700 font-medium leading-relaxed">
                    {item.solution}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* ─── Proven Metric Banner ─── */}
          <div className="bg-gradient-to-r from-[#0F172A] via-slate-900 to-[#0F172A] text-white rounded-2xl p-8 text-center flex flex-col sm:flex-row items-center justify-around gap-6 border border-slate-800">
            <div>
              <div className="text-4xl md:text-5xl font-black text-[#14B8A6] mb-1">
                {data.proofMetric.stat}
              </div>
              <div className="text-xs md:text-sm text-slate-300 font-medium">
                {data.proofMetric.label}
              </div>
            </div>
            <div className="h-10 w-px bg-slate-800 hidden sm:block" />
            <div className="flex items-center gap-3 text-left">
              <ShieldCheck className="w-10 h-10 text-[#14B8A6] shrink-0" />
              <div>
                <div className="text-sm font-bold text-white">100% Client Asset Ownership</div>
                <div className="text-xs text-slate-400">Domains, code, databases, and credentials.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Solution Stack ─── */}
      <section className="py-20 bg-white border-y border-slate-200/80">
        <div className="container-default max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0D9488] mb-2 block">
              Engineered Architecture
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-[#0F172A] mb-4">
              What We Build for {data.name}
            </h2>
            <p className="text-slate-600 text-sm md:text-base">
              A comprehensive system built around your team&apos;s exact workflows and compliance guidelines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {data.solutionStack.map((stack, idx) => (
              <div
                key={idx}
                className="bg-[#F8FAFC] rounded-2xl p-7 border border-slate-200/70 hover:border-[#0D9488]/40 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-teal-100/70 text-[#0D9488] font-bold text-sm flex items-center justify-center mb-4">
                  0{idx + 1}
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] mb-2">{stack.title}</h3>
                <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
                  {stack.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Recommended Bundle & Pricing ─── */}
      <section className="py-20">
        <div className="container-default max-w-4xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0D9488] mb-2 block">
              Investment Blueprint
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0F172A] mb-3">
              Recommended Solution Package
            </h2>
            <p className="text-xs md:text-sm text-slate-500">
              Transparent baseline quotation with zero hidden licensing markups.
            </p>
          </div>

          <SolutionPricingCard bundle={data.recommendedBundle} addons={data.recommendedAddons} />
        </div>
      </section>

      {/* ─── Sector FAQs ─── */}
      <section className="py-20 bg-white border-t border-slate-200/80">
        <div className="container-default max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0D9488] mb-2 block">
              Operational Clarity
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0F172A] mb-3">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {data.faqs.map((faq, i) => (
              <div key={i} className="bg-[#F8FAFC] rounded-2xl p-6 border border-slate-200/80">
                <div className="flex items-start gap-3">
                  <HelpCircle className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] mb-2">{faq.question}</h3>
                    <p className="text-xs md:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Final CTA ─── */}
      <section className="bg-[#0F172A] py-16 text-white text-center">
        <div className="container-default max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-black mb-4">
            Ready to upgrade your organization&apos;s digital platform?
          </h2>
          <p className="text-slate-300 text-sm mb-8">
            Speak directly with a senior systems engineer. We assess your workflows, compliance requirements, and timeline.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => openWizard(wizardPreselect)}
              className="btn-primary text-sm px-8 py-3.5"
            >
              Start Free Assessment
            </button>
            <D6Link
              href="/contact"
              className="px-6 py-3.5 rounded-xl border border-slate-700 hover:border-slate-500 text-white text-sm font-semibold transition-colors"
            >
              Contact Us Directly
            </D6Link>
          </div>
        </div>
      </section>
    </div>
  );
}
