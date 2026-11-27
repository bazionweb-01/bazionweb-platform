"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiGet, fmtMoney } from "@/lib/api-client";
import { SectionHead } from "@/components/site/home";
import { Check, ArrowRight } from "lucide-react";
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

export function Pricing() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [currency, setCurrency] = useState<"KES" | "USD">("KES");
  const [annual, setAnnual] = useState(false);

  useEffect(() => {
    apiGet<{ offerings: Offering[] }>("/public/catalog")
      .then((res) => setOfferings(res.offerings))
      .catch(() => setOfferings([]));
    fetch("/api/public/catalog")
      .then((r) => r.json())
      .then((res: { plans?: Plan[] }) => setPlans(res.plans ?? []))
      .catch(() => setPlans([]));
  }, []);

  const hosting = plans.filter((p) => p.family === "HOSTING");
  const care = plans.filter((p) => p.family === "CARE");
  const websites = offerings.filter((o) => o.family === "WEBSITE");
  const ecommerce = offerings.filter((o) => o.family === "ECOMMERCE");
  const custom = offerings.filter((o) => o.family === "CUSTOM_SYSTEM");
  const addons = offerings.filter((o) => o.family === "ADDON");

  const planPrice = (p: Plan) =>
    currency === "KES"
      ? annual
        ? p.priceAnnualKes / 12
        : p.priceMonthlyKes
      : annual
        ? p.priceAnnual / 12
        : p.priceMonthly;

  return (
    <div>
      <section className="bz-grain border-b">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <span className="bz-kicker">Pricing</span>
            <h1 className="bz-display mt-3 text-4xl font-semibold sm:text-5xl">Transparent pricing. No surprises.</h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Prices in KES for Kenya, USD for international. VAT is included where applicable and stated on every quotation.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border bg-card p-1">
              {(["KES", "USD"] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={cn(
                    "rounded-full px-5 py-2 text-sm font-semibold transition-all",
                    currency === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {c === "KES" ? "KSh · Kenya" : "$ · International"}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-full border bg-card p-1">
              {(["monthly", "annual"] as const).map((m) => {
                const isAnnual = m === "annual";
                return (
                  <button
                    key={m}
                    onClick={() => setAnnual(isAnnual)}
                    className={cn(
                      "rounded-full px-5 py-2 text-sm font-semibold transition-all",
                      annual === isAnnual ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isAnnual ? "Annual · save ~17%" : "Monthly"}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Hosting plans */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHead kicker="Recurring" title="Hosting plans" sub="Every plan includes managed hosting on hardened infrastructure, daily backups and the client dashboard." />
        <div className="mt-10 grid gap-5 lg:grid-cols-4">
          {hosting.map((p, i) => (
            <motion.div key={p.id} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { delay: i * 0.06 } } }} className={cn(p.tier === "GROWTH" && "lg:-mt-3")}>
              <Card className={cn("bz-card-hover h-full border shadow-xs", p.tier === "GROWTH" && "border-primary/60 shadow-md")}>
                <CardContent className="flex h-full flex-col p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="bz-display text-lg font-semibold">{p.name}</h3>
                    <Badge variant="secondary" className="rounded-full">{p.uptimeSla} SLA</Badge>
                  </div>
                  <p className="mt-4 flex items-baseline gap-1.5">
                    <span className="bz-display text-3xl font-semibold">{fmtMoney(planPrice(p), currency)}</span>
                    <span className="text-xs text-muted-foreground">/mo</span>
                  </p>
                  {annual ? <p className="mt-1 text-xs text-emerald-600">billed {fmtMoney(currency === "KES" ? p.priceAnnualKes : p.priceAnnual, currency)}/yr</p> : null}
                  <ul className="mt-5 flex-1 space-y-2 text-sm">
                    <PlanRow label={`P1 response in ${p.p1ResponseMinutes} min`} />
                    <PlanRow label={`P2 response in ${p.p2ResponseMinutes} min`} />
                    <PlanRow label={`${p.maxBackupRetention}-day backup retention`} />
                    <PlanRow label="Client dashboard & analytics" label2="included" ok />
                    {p.hasMaintenance ? <PlanRow label="Core maintenance & updates" /> : null}
                    {p.hasSecurityMgmt ? <PlanRow label="Security management" /> : null}
                    {p.hasPerformanceOpt ? <PlanRow label="Performance optimization" /> : null}
                    {p.hasUnlimitedUpdates ? <PlanRow label="Unlimited content updates" /> : null}
                    {p.hasDedicatedAM ? <PlanRow label="Dedicated account manager" /> : null}
                  </ul>
                  <Button asChild variant={p.tier === "GROWTH" ? "default" : "outline"} className="mt-6 w-full rounded-full">
                    <a href="#/contact">Start with {p.name}</a>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Website packages */}
      <section className="border-y bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionHead kicker="One-time builds" title="Website packages" sub="Fixed-scope, fixed-price builds. Delivery in 5 working days to 4 weeks depending on package." />
          <div className="mt-10 grid gap-5 lg:grid-cols-4">
            {websites.map((o, i) => (
              <motion.div key={o.id} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { delay: i * 0.06 } } }}>
                <Card className={cn("bz-card-hover h-full border shadow-xs", o.popular && "border-primary/60 shadow-md")}>
                  <CardContent className="flex h-full flex-col p-6">
                    {o.popular ? <Badge className="mb-3 w-fit rounded-full">Recommended</Badge> : <p className="bz-kicker">{o.tagline}</p>}
                    <h3 className="bz-display text-lg font-semibold">{o.name}</h3>
                    <p className="mt-3 flex items-baseline gap-2">
                      <span className="bz-display text-2xl font-semibold">
                        {o.billingPeriod === "quote" ? "Custom quote" : fmtMoney(o.priceKes, "KES")}
                      </span>
                    </p>
                    {o.billingPeriod !== "quote" ? (
                      <p className="text-xs text-muted-foreground">one-time · ${o.priceUsd} international</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">scoped to your requirements</p>
                    )}
                    <ul className="mt-5 flex-1 space-y-2 text-sm">
                      {o.features.slice(0, 6).map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check size={14} className="mt-0.5 shrink-0 text-primary" />
                          <span className="text-muted-foreground">{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild variant={o.popular ? "default" : "outline"} className="mt-6 w-full rounded-full">
                      <a href="#/contact">Get started</a>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Ecommerce + custom systems */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHead kicker="Selling online" title="E-commerce packages" />
            <div className="mt-8 space-y-4">
              {ecommerce.map((o) => <OfferingRow key={o.id} o={o} />)}
            </div>
          </div>
          <div>
            <SectionHead kicker="Built for you" title="Custom digital systems" />
            <div className="mt-8 space-y-4">
              {custom.map((o) => <OfferingRow key={o.id} o={o} />)}
            </div>
          </div>
        </div>
      </section>

      {/* Care retainers */}
      <section className="border-y bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionHead kicker="Recurring" title="Care retainers" sub="Proactive maintenance, security and support hours on top of your hosting plan." />
          <div className="mt-10 grid gap-5 lg:grid-cols-4">
            {care.map((p) => (
              <Card key={p.id} className="bz-card-hover border shadow-xs">
                <CardContent className="p-6">
                  <h3 className="bz-display text-lg font-semibold">{p.name.replace("Care ", "")}</h3>
                  <p className="mt-3 flex items-baseline gap-1.5">
                    <span className="bz-display text-3xl font-semibold">{fmtMoney(currency === "KES" ? (annual ? p.priceAnnualKes / 12 : p.priceMonthlyKes) : (annual ? p.priceAnnual / 12 : p.priceMonthly), currency)}</span>
                    <span className="text-xs text-muted-foreground">/mo</span>
                  </p>
                  <ul className="mt-4 space-y-2 text-sm">
                    <PlanRow label={`${p.maxBackupRetention}-day retention`} />
                    <PlanRow label={`P1 response in ${p.p1ResponseMinutes} min`} />
                    {p.hasMaintenance ? <PlanRow label="Proactive maintenance" /> : null}
                    {p.hasSecurityMgmt ? <PlanRow label="Security management" /> : null}
                    {p.hasPerformanceOpt ? <PlanRow label="Performance optimization" /> : null}
                    {p.hasDedicatedAM ? <PlanRow label="Dedicated account manager" /> : null}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Add-ons */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHead kicker="Bolt on" title="Add-ons & extras" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {addons.map((o) => (
            <Card key={o.id} className="bz-card-hover border shadow-xs">
              <CardContent className="flex items-center justify-between gap-4 p-5">
                <div>
                  <h3 className="font-semibold">{o.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{o.tagline}</p>
                </div>
                <p className="bz-display shrink-0 text-lg font-semibold">{fmtMoney(o.priceKes, "KES")}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          All prices exclude applicable taxes for international clients; Kenyan prices are VAT-inclusive where stated on the quotation.
          <a href="#/contact" className="ml-1 font-medium text-primary hover:underline">Request a detailed quote →</a>
        </p>
      </section>
    </div>
  );
}

function PlanRow({ label, label2, ok = true }: { label: string; label2?: string; ok?: boolean }) {
  return (
    <li className="flex items-center gap-2">
      <Check size={14} className={ok ? "shrink-0 text-primary" : "shrink-0 text-muted-foreground/40"} />
      <span className="text-muted-foreground">{label}</span>
      {label2 ? <span className="ml-auto text-xs font-semibold text-emerald-600">{label2}</span> : null}
    </li>
  );
}

function OfferingRow({ o }: { o: Offering }) {
  return (
    <Card className="bz-card-hover border shadow-xs">
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="bz-display font-semibold">{o.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{o.description}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {o.features.slice(0, 4).map((f) => (
                <Badge key={f} variant="secondary" className="rounded-full text-[11px] font-normal">{f}</Badge>
              ))}
            </ul>
          </div>
          <div className="shrink-0 text-right">
            <p className="bz-display text-xl font-semibold">{o.billingPeriod === "quote" ? "Quote" : fmtMoney(o.priceKes, "KES")}</p>
            {o.priceUsd ? <p className="text-xs text-muted-foreground">${o.priceUsd} intl.</p> : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
