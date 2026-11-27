"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiGet, fmtMoney } from "@/lib/api-client";
import { Reveal, SectionHead, SpotlightCard, BZ_EASE } from "@/components/site/motion";
import {
  Check,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Undo2,
  BadgeCheck,
  Wallet,
  Clock,
  KeyRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Plan = {
  id: string; name: string; family: string; tier: string;
  priceMonthly: number; priceAnnual: number; priceMonthlyKes: number; priceAnnualKes: number;
  uptimeSla: string; p1ResponseMinutes: number; p2ResponseMinutes: number; maxBackupRetention: number;
  hasMaintenance: boolean; hasSecurityMgmt: boolean; hasPerformanceOpt: boolean;
  hasUnlimitedUpdates: boolean; hasDedicatedAM: boolean;
};

type Offering = {
  id: string; code: string; name: string; family: string; tagline: string; description: string;
  features: string[]; priceKes: number | null; priceUsd: number | null; billingPeriod: string; popular: boolean;
};

type Currency = "KES" | "USD";
type Tab = "websites" | "ecommerce" | "systems" | "hosting" | "care" | "addons" | "domains";

const TABS: { id: Tab; label: string }[] = [
  { id: "websites", label: "Websites" },
  { id: "ecommerce", label: "E-commerce" },
  { id: "systems", label: "Custom systems" },
  { id: "hosting", label: "Hosting" },
  { id: "care", label: "Care plans" },
  { id: "addons", label: "Add-ons" },
  { id: "domains", label: "Domains" },
];

function price(o: Offering, cur: Currency) {
  if (o.billingPeriod === "quote") {
    return o.priceKes != null ? { from: true, v: o.priceKes, alt: o.priceUsd } : null;
  }
  return { from: false, v: cur === "KES" ? o.priceKes : o.priceUsd, alt: cur === "KES" ? o.priceUsd : o.priceKes };
}

function periodLabel(p: string) {
  return p === "month" ? "/mo" : p === "year" ? "/yr" : p === "quote" ? "starting" : "one-time";
}

export function Pricing() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [currency, setCurrency] = useState<Currency>("KES");
  const [annual, setAnnual] = useState(true);
  const [tab, setTab] = useState<Tab>("websites");

  useEffect(() => {
    apiGet<{ offerings: Offering[]; plans: Plan[] }>("/public/catalog")
      .then((res) => {
        setOfferings(res.offerings);
        setPlans(res.plans ?? []);
      })
      .catch(() => {
        setOfferings([]);
        setPlans([]);
      });
  }, []);

  const hosting = plans.filter((p) => p.family === "HOSTING");
  const care = plans.filter((p) => p.family === "CARE");
  const websites = offerings.filter((o) => o.family === "WEBSITE");
  const ecommerce = offerings.filter((o) => o.family === "ECOMMERCE");
  const systems = offerings.filter((o) => o.family === "CUSTOM_SYSTEM");
  const addons = offerings.filter((o) => o.family === "ADDON");
  const domains = offerings.filter((o) => o.family === "DOMAIN");

  const planPrice = (p: Plan) =>
    currency === "KES"
      ? annual ? p.priceAnnualKes / 12 : p.priceMonthlyKes
      : annual ? p.priceAnnual / 12 : p.priceMonthly;

  const alt = (kes: number | null, usd: number | null) =>
    currency === "KES" ? (usd != null ? `$${usd.toLocaleString()} intl.` : "") : (kes != null ? `KSh ${Math.round(kes).toLocaleString()} KE` : "");

  return (
    <div>
      {/* ── Hero ── */}
      <section className="bz-noise relative overflow-hidden border-b border-border/70 pb-12 pt-14 sm:pb-16 sm:pt-20">
        <div className="bz-aurora" aria-hidden />
        <div className="absolute inset-0 bz-grid" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Reveal>
              <span className="bz-kicker">2026 Commercial Price Book</span>
              <h1 className="bz-display mt-3 text-4xl font-semibold sm:text-5xl">
                Transparent pricing. <span className="bz-text-gradient">No surprises.</span>
              </h1>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Fixed-scope builds, managed hosting and care retainers — in KES for Kenya, USD for
                international. VAT stated on every quotation; quotes valid 30 days.
              </p>
            </Reveal>
            <Reveal i={1} className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <div className="inline-flex rounded-full border border-border/80 bg-card/70 p-1 backdrop-blur">
                {(["KES", "USD"] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={cn(
                      "rounded-full px-5 py-2 text-sm font-semibold transition-all",
                      currency === c
                        ? "bg-gradient-to-r from-bz-royal to-bz-azure text-white shadow-md"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {c === "KES" ? "KSh · Kenya" : "$ · International"}
                  </button>
                ))}
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/70 p-1 pr-2 backdrop-blur">
                {(["monthly", "annual"] as const).map((m) => {
                  const isAnnual = m === "annual";
                  return (
                    <button
                      key={m}
                      onClick={() => setAnnual(isAnnual)}
                      className={cn(
                        "rounded-full px-5 py-2 text-sm font-semibold transition-all",
                        annual === isAnnual
                          ? "bg-gradient-to-r from-bz-royal to-bz-azure text-white shadow-md"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {isAnnual ? "Annual" : "Monthly"}
                    </button>
                  );
                })}
                <span className="hidden items-center gap-1 rounded-full bg-bz-green/15 px-2.5 py-1 text-[11px] font-semibold text-bz-green sm:inline-flex">
                  <Sparkles size={11} /> 2 months free
                </span>
              </div>
            </Reveal>
          </div>

          {/* Tabs */}
          <Reveal i={2} className="mt-9">
            <div className="bz-scroll flex gap-1.5 overflow-x-auto pb-1.5" role="tablist" aria-label="Pricing categories">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition-all",
                    tab === t.id
                      ? "border-transparent bg-gradient-to-r from-bz-royal to-bz-azure text-white shadow-[0_8px_24px_-8px_oklch(0.55_0.19_262/0.7)]"
                      : "border-border/80 bg-card/60 text-muted-foreground hover:border-bz-azure/50 hover:text-foreground"
                  )}
                >
                  {t.label}
                  {t.id === "addons" && addons.length ? (
                    <span className="ml-2 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-semibold">{addons.length}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Tab panels ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: BZ_EASE }}
        >
          {/* Websites */}
          {tab === "websites" ? (
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
              <SectionHead
                kicker="One-time builds"
                title="Website packages"
                sub="Fixed-scope, fixed-price. Delivery from 5 working days. Defect warranty of 14–90 days by tier."
              />
              <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {websites.map((o, i) => {
                  const p = price(o, currency);
                  return (
                    <Reveal key={o.id} i={i} className="h-full">
                      <div className="relative h-full">
                        {o.popular ? (
                          <span className="absolute -top-3 left-6 z-10 rounded-full bg-gradient-to-r from-bz-royal to-bz-azure px-3 py-1 text-xs font-semibold text-white shadow-lg">
                            Most popular
                          </span>
                        ) : null}
                        <Card className={cn("bz-card-hover h-full border shadow-none", o.popular ? "bz-glow-card border-transparent" : "border-border/80 bg-card/70")}>
                          <CardContent className="flex h-full flex-col p-6">
                            <p className="bz-kicker">{o.tagline}</p>
                            <h3 className="bz-display mt-2 text-xl font-semibold">{o.name}</h3>
                            <p className="mt-1 flex items-baseline gap-2">
                              {p ? (
                                <>
                                  {p.from ? <span className="text-sm text-muted-foreground">from</span> : null}
                                  <span className="bz-display text-2xl font-semibold">
                                    {fmtMoney(currency === "KES" ? o.priceKes : o.priceUsd, currency)}
                                  </span>
                                  <span className="text-xs text-muted-foreground">{periodLabel(o.billingPeriod)}</span>
                                </>
                              ) : (
                                <span className="bz-display text-2xl font-semibold">Custom quote</span>
                              )}
                            </p>
                            {p ? <p className="mt-0.5 text-xs text-muted-foreground">{alt(o.priceKes, o.priceUsd)}</p> : null}
                            <div className="bz-hairline my-4" />
                            <ul className="flex-1 space-y-2 text-sm">
                              {(o.features.length ? o.features : [o.description]).slice(0, 7).map((f) => (
                                <li key={f} className="flex items-start gap-2">
                                  <Check size={14} className="mt-0.5 shrink-0 text-bz-green" />
                                  <span className="text-muted-foreground">{f}</span>
                                </li>
                              ))}
                            </ul>
                            <Button
                              asChild
                              variant={o.popular ? "default" : "outline"}
                              className={cn("mt-6 w-full rounded-full", o.popular && "bz-shine bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90")}
                            >
                              <a href="#/contact">{o.billingPeriod === "quote" ? "Request quote" : "Get started"}</a>
                            </Button>
                          </CardContent>
                        </Card>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
              <Reveal className="mt-8">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-border/80 px-6 py-5">
                  <div>
                    <p className="font-semibold">Already have a website?</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Existing Site Takeover — free compatibility & DNS audit, free migration plan, no obligation.
                    </p>
                  </div>
                  <Button asChild variant="outline" className="rounded-full">
                    <a href="#/contact">Free audit <ArrowRight size={14} /></a>
                  </Button>
                </div>
              </Reveal>
            </section>
          ) : null}

          {/* E-commerce */}
          {tab === "ecommerce" ? (
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
              <SectionHead
                kicker="Selling online"
                title="E-commerce packages"
                sub="M-Pesa STK checkout in every tier. 30–90 day warranty, store training included."
              />
              <div className="mt-10 grid gap-5 lg:grid-cols-3">
                {ecommerce.map((o, i) => {
                  const p = price(o, currency);
                  return (
                    <Reveal key={o.id} i={i} className="h-full">
                      <Card className={cn("bz-card-hover h-full border shadow-none", o.popular ? "bz-glow-card border-transparent" : "border-border/80 bg-card/70")}>
                        <CardContent className="flex h-full flex-col p-6">
                          <p className="bz-kicker">{o.tagline}</p>
                          <h3 className="bz-display mt-2 text-xl font-semibold">{o.name}</h3>
                          <p className="mt-1 flex items-baseline gap-2">
                            {p ? (
                              <>
                                {p.from ? <span className="text-sm text-muted-foreground">from</span> : null}
                                <span className="bz-display text-2xl font-semibold">{fmtMoney(currency === "KES" ? o.priceKes : o.priceUsd, currency)}</span>
                                <span className="text-xs text-muted-foreground">{periodLabel(o.billingPeriod)}</span>
                              </>
                            ) : (
                              <span className="bz-display text-2xl font-semibold">Custom quote</span>
                            )}
                          </p>
                          {p ? <p className="mt-0.5 text-xs text-muted-foreground">{alt(o.priceKes, o.priceUsd)}</p> : null}
                          <p className="mt-3 text-sm text-muted-foreground">{o.description}</p>
                          <ul className="mt-4 flex-1 space-y-2 text-sm">
                            {o.features.map((f) => (
                              <li key={f} className="flex items-start gap-2">
                                <Check size={14} className="mt-0.5 shrink-0 text-bz-green" />
                                <span className="text-muted-foreground">{f}</span>
                              </li>
                            ))}
                          </ul>
                          <Button
                            asChild
                            variant={o.popular ? "default" : "outline"}
                            className={cn("mt-6 w-full rounded-full", o.popular && "bz-shine bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90")}
                          >
                            <a href="#/contact">{o.billingPeriod === "quote" ? "Request quote" : "Start selling"}</a>
                          </Button>
                        </CardContent>
                      </Card>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* Custom systems */}
          {tab === "systems" ? (
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
              <SectionHead
                kicker="Built for you"
                title="Custom digital systems"
                sub="Every engagement starts with a Discovery Blueprint — 100% credited to the build cost."
              />
              <div className="mt-10 space-y-4">
                {systems.map((o, i) => {
                  const p = price(o, currency);
                  return (
                    <Reveal key={o.id} i={i}>
                      <SpotlightCard>
                        <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="bz-display text-xl font-semibold">{o.name}</h3>
                              {o.popular ? <Badge className="rounded-full bg-bz-azure/15 text-bz-azure hover:bg-bz-azure/15">Most requested</Badge> : null}
                            </div>
                            <p className="mt-1.5 text-sm text-muted-foreground">{o.description}</p>
                            <ul className="mt-3 flex flex-wrap gap-1.5">
                              {o.features.map((f) => (
                                <li key={f} className="rounded-full border border-border/80 bg-secondary/40 px-2.5 py-1 text-[11px] text-muted-foreground">
                                  {f}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="shrink-0 text-left sm:text-right">
                            {p ? (
                              <>
                                {p.from ? <p className="text-xs text-muted-foreground">starting at</p> : null}
                                <p className="bz-display text-2xl font-semibold">{fmtMoney(currency === "KES" ? o.priceKes : o.priceUsd, currency)}</p>
                                <p className="mt-0.5 text-xs text-muted-foreground">{alt(o.priceKes, o.priceUsd)}</p>
                              </>
                            ) : (
                              <p className="bz-display text-2xl font-semibold">Custom quote</p>
                            )}
                            <Button asChild size="sm" variant="outline" className="mt-3 rounded-full">
                              <a href="#/contact">Scope it <ArrowRight size={13} /></a>
                            </Button>
                          </div>
                        </CardContent>
                      </SpotlightCard>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* Hosting */}
          {tab === "hosting" ? (
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
              <SectionHead
                kicker="Recurring"
                title="Managed hosting"
                sub="Hardened infrastructure, daily backups, staging and the client dashboard — free migration from any host."
              />
              <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {hosting.map((p, i) => (
                  <Reveal key={p.id} i={i} className="h-full">
                    <Card className={cn("bz-card-hover h-full border shadow-none", p.name === "Business" ? "bz-glow-card border-transparent xl:-mt-3" : "border-border/80 bg-card/70")}>
                      <CardContent className="flex h-full flex-col p-6">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="bz-display text-lg font-semibold">{p.name}</h3>
                          <Badge className="rounded-full bg-secondary text-muted-foreground hover:bg-secondary">{p.uptimeSla}</Badge>
                        </div>
                        <p className="mt-4 flex items-baseline gap-1.5">
                          <span className="bz-display text-3xl font-semibold">{fmtMoney(planPrice(p), currency)}</span>
                          <span className="text-xs text-muted-foreground">/mo</span>
                        </p>
                        <p className="mt-1 text-xs text-bz-green">
                          {annual ? `billed annually — 2 months free (${fmtMoney(currency === "KES" ? p.priceAnnualKes : p.priceAnnual, currency)}/yr)` : "switch to annual, save 17%"}
                        </p>
                        <div className="bz-hairline my-4" />
                        <ul className="flex-1 space-y-2 text-sm">
                          <PlanRow label={`P1 response ≤ ${p.p1ResponseMinutes} min`} />
                          <PlanRow label={`P2 response ≤ ${p.p2ResponseMinutes} min`} />
                          <PlanRow label={`${p.maxBackupRetention}-day backup retention`} />
                          <PlanRow label="Free migration + SSL + CDN" />
                          {p.hasMaintenance ? <PlanRow label="Core maintenance & updates" /> : null}
                          {p.hasSecurityMgmt ? <PlanRow label="Security & WAF management" /> : null}
                          {p.hasPerformanceOpt ? <PlanRow label="Performance optimization" /> : null}
                          {p.hasUnlimitedUpdates ? <PlanRow label="Unlimited content updates" /> : null}
                          {p.hasDedicatedAM ? <PlanRow label="Dedicated account manager" /> : null}
                        </ul>
                        <Button
                          asChild
                          variant={p.name === "Business" ? "default" : "outline"}
                          className={cn("mt-6 w-full rounded-full", p.name === "Business" && "bz-shine bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90")}
                        >
                          <a href="#/contact">Start with {p.name}</a>
                        </Button>
                      </CardContent>
                    </Card>
                  </Reveal>
                ))}
              </div>
            </section>
          ) : null}

          {/* Care */}
          {tab === "care" ? (
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
              <SectionHead
                kicker="Recurring"
                title="Care retainers"
                sub="Proactive maintenance, security and support hours on top of hosting — the 7 pillars of care."
              />
              <div className="mt-6 flex flex-wrap gap-2">
                {["Monitor", "Secure", "Backup", "Update", "Optimize", "Support", "Report"].map((pillar, i) => (
                  <Reveal key={pillar} i={i}>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                      <BadgeCheck size={13} className="text-bz-green" /> {pillar}
                    </span>
                  </Reveal>
                ))}
              </div>
              <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {care.map((p, i) => (
                  <Reveal key={p.id} i={i} className="h-full">
                    <Card className={cn("bz-card-hover h-full border shadow-none", p.name === "Care Business" ? "bz-glow-card border-transparent xl:-mt-3" : "border-border/80 bg-card/70")}>
                      <CardContent className="flex h-full flex-col p-6">
                        <h3 className="bz-display text-lg font-semibold">{p.name.replace("Care ", "")}</h3>
                        <p className="mt-4 flex items-baseline gap-1.5">
                          <span className="bz-display text-3xl font-semibold">{fmtMoney(planPrice(p), currency)}</span>
                          <span className="text-xs text-muted-foreground">/mo</span>
                        </p>
                        <p className="mt-1 text-xs text-bz-green">
                          {annual ? "2 months free on annual" : "save 17% annually"}
                        </p>
                        <div className="bz-hairline my-4" />
                        <ul className="flex-1 space-y-2 text-sm">
                          <PlanRow label={`P1 response ≤ ${p.p1ResponseMinutes} min`} />
                          <PlanRow label={`${p.maxBackupRetention}-day retention + restore tests`} />
                          {p.hasMaintenance ? <PlanRow label="Updates & compatibility tests" /> : null}
                          {p.hasSecurityMgmt ? <PlanRow label="Security patching & scans" /> : null}
                          {p.hasPerformanceOpt ? <PlanRow label="Speed & CWV monitoring" /> : null}
                          {p.hasUnlimitedUpdates ? <PlanRow label="Unlimited content updates" /> : null}
                          {p.hasDedicatedAM ? <PlanRow label="Named account manager" /> : null}
                        </ul>
                        <Button
                          asChild
                          variant={p.name === "Care Business" ? "default" : "outline"}
                          className={cn("mt-6 w-full rounded-full", p.name === "Care Business" && "bz-shine bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90")}
                        >
                          <a href="#/contact">Add {p.name.replace("Care ", "")} care</a>
                        </Button>
                      </CardContent>
                    </Card>
                  </Reveal>
                ))}
              </div>
            </section>
          ) : null}

          {/* Add-ons */}
          {tab === "addons" ? (
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
              <SectionHead
                kicker="Bolt on"
                title="Add-ons & extras"
                sub="Everything à la carte — pages, SEO, integrations, SMS, support hours. Most ship within 3–5 days."
              />
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {addons.map((o, i) => {
                  const p = price(o, currency);
                  return (
                    <Reveal key={o.id} i={i % 3}>
                      <SpotlightCard className="h-full">
                        <CardContent className="flex h-full flex-col p-5">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-[15px] font-semibold leading-snug">{o.name}</h3>
                            <span className="bz-display shrink-0 text-lg font-semibold text-bz-azure">
                              {p ? fmtMoney(currency === "KES" ? o.priceKes : o.priceUsd, currency) : "Quote"}
                            </span>
                          </div>
                          <p className="mt-1.5 flex-1 text-sm text-muted-foreground">{o.tagline}</p>
                          <div className="mt-3 flex items-center justify-between">
                            <Badge variant="secondary" className="rounded-full text-[10px] font-medium">
                              {o.billingPeriod === "month" ? "monthly" : o.billingPeriod === "year" ? "per year" : "one-time"}
                            </Badge>
                            <a href="#/contact" className="text-xs font-semibold text-bz-azure hover:underline">
                              Add to quote →
                            </a>
                          </div>
                        </CardContent>
                      </SpotlightCard>
                    </Reveal>
                  );
                })}
              </div>
              <p className="mt-8 text-sm text-muted-foreground">
                Priority rush delivery adds +25% to any build. Prepaid support: KSh 2,800/hour or a
                10-hour block at KSh 24,900. Third-party costs (domains, SMS credits, gateway fees)
                pass through at cost — never marked up.
              </p>
            </section>
          ) : null}

          {/* Domains */}
          {tab === "domains" ? (
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
              <SectionHead
                kicker="Your address"
                title="Domains & SSL"
                sub="Registered in your name, always. SSL is free and auto-renewed on every plan — no exceptions."
              />
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {domains.map((o, i) => (
                  <Reveal key={o.id} i={i} className="h-full">
                    <SpotlightCard className="h-full">
                      <CardContent className="flex h-full flex-col p-6">
                        <h3 className="bz-display text-lg font-semibold">{o.name}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{o.tagline}</p>
                        <p className="mt-5 flex items-baseline gap-1.5">
                          <span className="bz-display text-2xl font-semibold">
                            {o.priceKes === 0 ? "Free" : fmtMoney(currency === "KES" ? o.priceKes : o.priceUsd, currency)}
                          </span>
                          {o.priceKes !== 0 ? <span className="text-xs text-muted-foreground">/yr</span> : null}
                        </p>
                        {o.priceKes !== 0 ? <p className="mt-0.5 text-xs text-muted-foreground">{alt(o.priceKes, o.priceUsd)}</p> : null}
                        <ul className="mt-4 flex-1 space-y-1.5 text-sm">
                          {o.features.slice(0, 4).map((f) => (
                            <li key={f} className="flex items-start gap-2">
                              <Check size={13} className="mt-0.5 shrink-0 text-bz-green" />
                              <span className="text-muted-foreground">{f}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </SpotlightCard>
                  </Reveal>
                ))}
              </div>
              <Reveal className="mt-8">
                <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl border border-dashed border-border/80 px-6 py-5 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-bz-green" /> WHOIS privacy on .com</span>
                  <span className="inline-flex items-center gap-2"><RefreshCw size={15} className="text-bz-azure" /> Free DNS on Cloudflare Anycast</span>
                  <span className="inline-flex items-center gap-2"><KeyRound size={15} className="text-bz-cyan" /> 100% in your name — never hostage</span>
                </div>
              </Reveal>
            </section>
          ) : null}
        </motion.div>
      </AnimatePresence>

      {/* ── Guarantees ── */}
      <section className="border-y border-border/70 bg-secondary/20 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead align="center" kicker="Our promises" title="Priced for value, backed by guarantees" />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[
              { icon: KeyRound, t: "100% ownership", d: "Domain, code, data & credentials — yours" },
              { icon: Undo2, t: "30-day money-back", d: "On all new subscriptions, no questions" },
              { icon: ShieldCheck, t: "SLA credits", d: "99.9–99.99% uptime, credits auto-applied" },
              { icon: BadgeCheck, t: "Defect warranty", d: "14–90 days on every build tier" },
              { icon: RefreshCw, t: "Free migration", d: "Zero-downtime move from any host" },
              { icon: Clock, t: "On-time delivery", d: "Agreed launch date, or 2 weeks care free" },
            ].map((g, i) => (
              <Reveal key={g.t} i={i}>
                <div className="bz-card-hover h-full rounded-2xl border border-border/80 bg-card/60 p-5 text-center">
                  <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-bz-azure/12 text-bz-azure ring-1 ring-bz-azure/25">
                    <g.icon size={17} />
                  </span>
                  <p className="mt-3 text-sm font-semibold">{g.t}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{g.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-8">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Wallet size={14} className="text-bz-green" /> M-Pesa · Cards · Bank / Wise</span>
              <span className="inline-flex items-center gap-1.5"><Sparkles size={14} className="text-bz-cyan" /> 50/50 or milestone payments</span>
              <span className="inline-flex items-center gap-1.5"><Clock size={14} className="text-bz-red" /> Quotes valid 30 days</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bz-noise relative overflow-hidden py-16">
        <div className="bz-aurora" aria-hidden />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
          <Reveal>
            <h2 className="bz-display text-2xl font-semibold sm:text-3xl">Need a bundle or a custom scope?</h2>
            <p className="mt-2 max-w-lg text-muted-foreground">
              Vertical bundles (SME, church, school, NGO) combine a build + care + add-ons at a better
              price. Ask for the sector sheet.
            </p>
          </Reveal>
          <Reveal i={1}>
            <Button
              asChild
              size="lg"
              className="bz-shine rounded-full bg-gradient-to-r from-bz-royal to-bz-azure px-8 text-white hover:opacity-90"
            >
              <a href="#/contact">Request a quote <ArrowRight size={16} /></a>
            </Button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

function PlanRow({ label, ok = true }: { label: string; ok?: boolean }) {
  return (
    <li className="flex items-center gap-2">
      <Check size={14} className={ok ? "shrink-0 text-bz-green" : "shrink-0 text-muted-foreground/40"} />
      <span className="text-muted-foreground">{label}</span>
    </li>
  );
}
