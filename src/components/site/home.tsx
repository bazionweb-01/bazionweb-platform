"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { apiGet, fmtMoney } from "@/lib/api-client";
import {
  Reveal,
  SectionHead,
  SpotlightCard,
  CountUp,
  Marquee,
  Tilt,
  Sparkline,
  GaugeRing,
  BZ_EASE,
} from "@/components/site/motion";
import {
  Check,
  ArrowRight,
  Globe,
  ShoppingBag,
  Boxes,
  ServerCog,
  Smartphone,
  ShieldCheck,
  LineChart,
  FileClock,
  Quote,
  ChevronRight,
  Star,
  ChevronLeft,
  Bell,
  Zap,
  BadgeCheck,
  CreditCard,
  Lock,
  RefreshCw,
  Gauge,
  Layers,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Offering = {
  id: string; code: string; name: string; family: string; tagline: string; description: string;
  features: string[]; priceKes: number | null; priceUsd: number | null; billingPeriod: string; popular: boolean;
};

/* ─── Hero ─────────────────────────────────────────────────────────────────── */

function HeroHeadline() {
  const words = [
    { t: "Build." },
    { t: "Launch." },
    { t: "Manage." },
    { t: "Grow.", grad: true },
  ];
  return (
    <h1 className="bz-display text-[2.7rem] leading-[0.98] font-semibold sm:text-6xl lg:text-7xl">
      {words.map((w, i) => (
        <motion.span
          key={w.t}
          initial={{ opacity: 0, y: 34, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.12 + i * 0.14, duration: 0.7, ease: BZ_EASE }}
          className={cn("mr-[0.22em] inline-block", w.grad && "bz-text-gradient")}
        >
          {w.t}
        </motion.span>
      ))}
    </h1>
  );
}

function DashboardMockup() {
  const activity = [
    { icon: BadgeCheck, text: "M-Pesa STK confirmed — KSh 12,500", tone: "text-bz-green", ago: "now" },
    { icon: Bell, text: "New enquiry — Amani Interiors", tone: "text-bz-cyan", ago: "2m" },
    { icon: RefreshCw, text: "Nightly backup verified — 1.2 GB", tone: "text-bz-azure", ago: "1h" },
    { icon: ShieldCheck, text: "WAF blocked 42 attempts", tone: "text-bz-red", ago: "3h" },
  ];
  return (
    <div className="relative mx-auto mt-16 w-full max-w-4xl lg:mt-20" role="img" aria-label="Bazion client dashboard preview">
      {/* floating accent cards */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.75, duration: 0.7, ease: BZ_EASE }}
        className="bz-float absolute -top-8 -left-3 z-20 hidden rounded-2xl border border-bz-green/30 bg-[oklch(0.24_0.05_160/0.9)] px-4 py-3 shadow-2xl backdrop-blur-md md:block"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-bz-green/15 text-bz-green">
            <BadgeCheck size={18} />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">M-Pesa · STK Push</p>
            <p className="bz-display text-sm font-semibold text-bz-green">KSh 12,500 received</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.95, duration: 0.7, ease: BZ_EASE }}
        className="bz-float-slow absolute -right-4 top-16 z-20 hidden rounded-2xl border border-bz-cyan/30 bg-[oklch(0.22_0.05_240/0.9)] px-4 py-3 shadow-2xl backdrop-blur-md md:block"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-bz-cyan/15 text-bz-cyan">
            <Gauge size={18} />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Core Web Vitals</p>
            <p className="bz-display text-sm font-semibold text-bz-cyan">98 / 100 LCP 0.9s</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 1.1, duration: 0.7, ease: BZ_EASE }}
        className="bz-float-fast absolute -bottom-7 right-6 z-20 hidden rounded-2xl border border-bz-azure/30 bg-[oklch(0.22_0.06_258/0.9)] px-4 py-3 shadow-2xl backdrop-blur-md md:block"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-bz-azure/15 text-bz-azure">
            <Zap size={18} />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Deploy</p>
            <p className="bz-display text-sm font-semibold text-bz-azure">Live in 38s · zero downtime</p>
          </div>
        </div>
      </motion.div>

      <Tilt>
        <motion.div
          initial={{ opacity: 0, y: 44, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.45, duration: 0.9, ease: BZ_EASE }}
          className="overflow-hidden rounded-2xl border border-border/80 bg-card/90 shadow-[0_40px_120px_-30px_oklch(0.35_0.15_262/0.55)] backdrop-blur-xl"
        >
          {/* window chrome */}
          <div className="flex items-center gap-3 border-b border-border/70 bg-secondary/60 px-4 py-2.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-bz-red/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-bz-amber/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-bz-green/80" />
            </div>
            <div className="mx-auto flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-4 py-1 text-[11px] text-muted-foreground">
              <Lock size={10} className="text-bz-green" /> app.bazionweb.com/dashboard
            </div>
            <Badge className="rounded-full bg-bz-green/15 text-bz-green hover:bg-bz-green/15">LIVE</Badge>
          </div>

          <div className="grid gap-4 p-4 sm:grid-cols-[1fr_1.6fr] sm:p-5">
            {/* KPI column */}
            <div className="space-y-3">
              {[
                { l: "Revenue · Oct", v: "KSh 482,300", d: "+18.2%", spark: [4, 7, 5, 9, 8, 12, 11, 15], tone: "text-bz-green" },
                { l: "Orders", v: "1,284", d: "+9.4%", spark: [6, 5, 8, 7, 10, 9, 12, 13], tone: "text-bz-cyan" },
                { l: "Enquiries", v: "312", d: "+21.7%", spark: [3, 5, 4, 7, 9, 8, 11, 14], tone: "text-bz-azure" },
              ].map((k) => (
                <div key={k.l} className="rounded-xl border border-border/70 bg-background/50 p-3.5">
                  <p className="text-[11px] text-muted-foreground">{k.l}</p>
                  <div className="mt-1 flex items-end justify-between gap-2">
                    <p className="bz-display text-lg font-semibold">{k.v}</p>
                    <span className={cn("text-xs font-semibold", k.tone)}>{k.d}</span>
                  </div>
                  <Sparkline points={k.spark} className={cn("mt-2 h-6 w-full", k.tone)} strokeWidth={2} />
                </div>
              ))}
            </div>

            {/* activity + gauge */}
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-border/70 bg-background/50 p-4">
                <div>
                  <p className="text-[11px] text-muted-foreground">Uptime · last 90 days</p>
                  <p className="bz-display mt-1 text-xl font-semibold text-bz-green">99.97%</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">SLA-backed · auto service credits</p>
                </div>
                <GaugeRing value={99.97} label="uptime" size={92} />
              </div>
              <div className="rounded-xl border border-border/70 bg-background/50 p-2">
                {activity.map((a, i) => (
                  <motion.div
                    key={a.text}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.15 + i * 0.16, duration: 0.5, ease: BZ_EASE }}
                    className="flex items-center gap-3 rounded-lg px-2.5 py-2.5 hover:bg-secondary/60"
                  >
                    <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary/80", a.tone)}>
                      <a.icon size={15} />
                    </span>
                    <p className="flex-1 truncate text-xs text-muted-foreground">{a.text}</p>
                    <span className="text-[10px] text-muted-foreground/60">{a.ago}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </Tilt>
    </div>
  );
}

function Hero() {
  return (
    <section className="bz-noise relative overflow-hidden pb-16 pt-14 sm:pb-24 sm:pt-20">
      <div className="bz-aurora" aria-hidden />
      <div className="absolute inset-0 bz-grid" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: BZ_EASE }}
          >
            <span className="inline-flex items-center gap-2.5 rounded-full border border-border/80 bg-secondary/50 py-1.5 pl-2 pr-4 text-xs font-medium text-muted-foreground backdrop-blur">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-bz-royal to-bz-azure px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                <Sparkles size={11} /> New
              </span>
              2 months free on annual hosting · 30-day money-back guarantee
            </span>
          </motion.div>

          <div className="mt-7">
            <HeroHeadline />
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.72, duration: 0.7, ease: BZ_EASE }}
            className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
          >
            Bazion designs, builds and operates your website, store or institution system — then keeps
            it secure, fast and online. Web development, hosting and maintenance on one platform,
            with one invoice and complete ownership.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.88, duration: 0.7, ease: BZ_EASE }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Button
              asChild
              size="lg"
              className="bz-shine rounded-full bg-gradient-to-r from-bz-royal to-bz-azure px-8 text-[15px] text-white shadow-[0_14px_40px_-12px_oklch(0.55_0.19_262/0.65)] hover:opacity-90"
            >
              <a href="#/contact">
                Start your project <ArrowRight size={16} />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-border/80 bg-secondary/40 px-8 text-[15px] backdrop-blur hover:bg-secondary/80"
            >
              <a href="#/pricing">
                See pricing <ChevronRight size={16} />
              </a>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.05, duration: 0.8 }}
            className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs text-muted-foreground"
          >
            <span className="inline-flex items-center gap-1.5"><Smartphone size={13} className="text-bz-azure" /> M-Pesa STK · Cards · Bank</span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} className="text-bz-green" /> 100% asset ownership</span>
            <span className="inline-flex items-center gap-1.5"><Gauge size={13} className="text-bz-cyan" /> 99.9–99.99% SLA</span>
            <span className="inline-flex items-center gap-1.5"><FileClock size={13} className="text-bz-red" /> P1 response from 5 min</span>
          </motion.div>
        </div>

        <DashboardMockup />
      </div>
    </section>
  );
}

/* ─── Stats band ───────────────────────────────────────────────────────────── */

function StatsBand() {
  const stats = [
    { value: 120, suffix: "+", label: "sites & systems launched" },
    { value: 99.97, suffix: "%", decimals: 2, label: "uptime, last 90 days" },
    { value: 6, suffix: " min", label: "median support response" },
    { value: 24, suffix: "/7", label: "care & monitoring" },
  ];
  return (
    <section className="border-y border-border/70 bg-secondary/30">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-4 sm:px-6 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} i={i} className="bg-background/40 px-6 py-8 text-center">
            <p className="bz-display text-3xl font-semibold text-bz-azure sm:text-4xl">
              <CountUp to={s.value} decimals={s.decimals ?? 0} suffix={s.suffix} />
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ─── Trusted-by marquee ───────────────────────────────────────────────────── */

function TrustedMarquee() {
  const orgs = [
    "Global Mission For Christ",
    "BMI University",
    "HKM Ministries",
    "Safari Retail Co",
    "Amani Interiors",
    "Pamoja NGO",
    "Kilimo Fresh",
    "Grace Chapel Nairobi",
  ];
  return (
    <section className="py-12">
      <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
        Trusted by teams across Kenya & beyond
      </p>
      <Marquee className="mt-7">
        {orgs.map((o) => (
          <span
            key={o}
            className="mx-5 inline-flex items-center gap-2.5 whitespace-nowrap text-[15px] font-semibold text-muted-foreground/70 transition-colors hover:text-foreground"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-bz-azure to-bz-cyan" />
            {o}
          </span>
        ))}
      </Marquee>
    </section>
  );
}

/* ─── Product families ─────────────────────────────────────────────────────── */

function Families() {
  const families = [
    {
      icon: Globe, title: "Websites",
      text: "Launch to Corporate packages — CMS-driven, SEO-ready, fast. From KSh 29,500 one-time.",
      chips: ["5–10 day delivery", "Free SSL + CDN"],
    },
    {
      icon: ShoppingBag, title: "E-commerce",
      text: "Online stores with M-Pesa STK checkout, inventory and order management. From KSh 110,000.",
      chips: ["Daraja built in", "Abandoned-cart"],
    },
    {
      icon: Boxes, title: "Custom systems",
      text: "Client portals, CRMs, school & church management — multi-tenant by design. From KSh 185,000.",
      chips: ["RBAC + audit", "M-Pesa ledgers"],
    },
    {
      icon: ServerCog, title: "Hosting & care",
      text: "Managed hosting, security, backups and SLA-backed care retainers. From KSh 3,500/month.",
      chips: ["99.9–99.99% SLA", "7 pillars of care"],
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHead
        kicker="What we build"
        title={<>Four product families. <span className="bz-text-gradient">One platform.</span></>}
        sub="Everything we deliver runs on the same secure multi-tenant core — the tooling improves for everyone, every week."
      />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {families.map((f, i) => (
          <Reveal key={f.title} i={i}>
            <SpotlightCard className="group h-full">
              <CardContent className="flex h-full flex-col p-6">
                <span className="inline-flex w-fit rounded-xl bg-gradient-to-br from-bz-royal/25 to-bz-cyan/15 p-3 text-bz-azure ring-1 ring-bz-azure/25 transition-transform duration-300 group-hover:scale-110">
                  <f.icon size={22} strokeWidth={1.7} />
                </span>
                <h3 className="bz-display mt-5 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {f.chips.map((c) => (
                    <span key={c} className="rounded-full border border-border/80 bg-secondary/50 px-2.5 py-1 text-[11px] text-muted-foreground">
                      {c}
                    </span>
                  ))}
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-bz-azure">
                  Explore <ChevronRight size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
              </CardContent>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ─── Featured packages ────────────────────────────────────────────────────── */

const PLACEHOLDER_PACKAGES: Offering[] = [
  { id: "1", code: "website-launch", name: "Launch Website", family: "WEBSITE", tagline: "Get online fast", description: "", features: [], priceKes: 29500, priceUsd: 225, billingPeriod: "one-time", popular: false },
  { id: "2", code: "website-business", name: "Business Website", family: "WEBSITE", tagline: "Most popular", description: "", features: [], priceKes: 59500, priceUsd: 455, billingPeriod: "one-time", popular: true },
  { id: "3", code: "website-professional", name: "Professional Website", family: "WEBSITE", tagline: "Stronger presence", description: "", features: [], priceKes: 99500, priceUsd: 760, billingPeriod: "one-time", popular: false },
];

function FeaturedPackages() {
  const [featured, setFeatured] = useState<Offering[]>([]);
  useEffect(() => {
    apiGet<{ offerings: Offering[] }>("/public/catalog")
      .then((res) => {
        const site = res.offerings.filter((o) => o.family === "WEBSITE" && o.priceKes);
        setFeatured(site.slice(0, 3));
      })
      .catch(() => setFeatured([]));
  }, []);

  const list = featured.length ? featured : PLACEHOLDER_PACKAGES;
  return (
    <section className="relative overflow-hidden border-y border-border/70 bg-secondary/20 py-16 sm:py-24">
      <div className="bz-aurora opacity-50" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead
            kicker="Website packages"
            title={<>Pick a package. <span className="bz-text-gradient">Launch fast.</span></>}
          />
          <Reveal className="mb-2">
            <a href="#/pricing" className="inline-flex items-center gap-1 text-sm font-medium text-bz-azure hover:underline">
              Full pricing & add-ons <ArrowRight size={14} />
            </a>
          </Reveal>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {list.map((p, i) => (
            <Reveal key={p.code} i={i} className="h-full">
              <div className="relative h-full">
                {p.popular ? (
                  <span className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 rounded-full bg-gradient-to-r from-bz-royal to-bz-azure px-4 py-1.5 text-xs font-semibold text-white shadow-lg">
                    Most popular
                  </span>
                ) : null}
                <Card
                  className={cn(
                    "bz-card-hover h-full border shadow-none",
                    p.popular ? "bz-glow-card border-transparent" : "border-border/80 bg-card/80"
                  )}
                >
                  <CardContent className="flex h-full flex-col p-7">
                    <p className="bz-kicker">{p.tagline}</p>
                    <h3 className="bz-display mt-2 text-2xl font-semibold">{p.name}</h3>
                    <p className="mt-3 flex items-baseline gap-2">
                      <span className="bz-display text-3xl font-semibold">{fmtMoney(p.priceKes, "KES")}</span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      one-time · ${p.priceUsd?.toLocaleString()} international
                    </p>
                    <div className="bz-hairline my-5" />
                    <ul className="flex-1 space-y-2.5">
                      {p.features.slice(0, 6).map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-sm">
                          <Check size={15} className="mt-0.5 shrink-0 text-bz-green" />
                          <span className="text-muted-foreground">{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      asChild
                      variant={p.popular ? "default" : "outline"}
                      className={cn(
                        "mt-7 w-full rounded-full",
                        p.popular && "bz-shine bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90"
                      )}
                    >
                      <a href="#/contact">Get started</a>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-6">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-dashed border-border/80 px-6 py-4 text-center text-sm text-muted-foreground">
            <span>Already have a site?</span>
            <span className="font-semibold text-foreground">Existing Site Takeover — free audit, free migration plan.</span>
            <a href="#/pricing" className="inline-flex items-center gap-1 font-medium text-bz-azure hover:underline">
              See how <ArrowRight size={13} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── Included in every build ──────────────────────────────────────────────── */

function IncludedBand() {
  const items = [
    { icon: Lock, text: "Free SSL, auto-renewed" },
    { icon: RefreshCw, text: "Automated backups" },
    { icon: Zap, text: "Cloudflare CDN" },
    { icon: Layers, text: "Your client dashboard" },
    { icon: FileClock, text: "Full audit trail" },
    { icon: Smartphone, text: "M-Pesa ready" },
    { icon: Globe, text: "Domain in your name" },
    { icon: ShieldCheck, text: "OWASP hardening" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHead
        align="center"
        kicker="No hidden extras"
        title="Included in every build"
        sub="Table stakes at most agencies, standard on every Bazion package."
      />
      <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {items.map((it, i) => (
          <Reveal key={it.text} i={i}>
            <div className="bz-card-hover flex h-full items-center gap-3 rounded-2xl border border-border/80 bg-card/70 px-4 py-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bz-azure/12 text-bz-azure ring-1 ring-bz-azure/25">
                <it.icon size={16} strokeWidth={1.9} />
              </span>
              <p className="text-sm font-medium">{it.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ─── Platform bento ───────────────────────────────────────────────────────── */

function PlatformBento() {
  return (
    <section className="border-y border-border/70 bg-secondary/20 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead
          kicker="Built-in, not bolted on"
          title={<>A platform <span className="bz-text-gradient">under every product</span></>}
          sub="Payments, analytics, security and support live inside every build — not stitched together from third parties."
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {/* analytics — wide */}
          <Reveal className="lg:col-span-2">
            <div className="bz-card-hover h-full rounded-2xl border border-border/80 bg-card/80 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="bz-kicker">Analytics</p>
                  <h3 className="bz-display mt-2 text-lg font-semibold">Privacy-aware, conversion-focused</h3>
                  <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                    Page views, clicks and form conversions per page — no cookies, no consent banner needed.
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bz-azure/12 text-bz-azure ring-1 ring-bz-azure/25">
                  <LineChart size={19} />
                </span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {[
                  { v: "24,912", l: "page views / mo" },
                  { v: "4.8%", l: "conversion rate" },
                  { v: "0.9s", l: "median LCP" },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl border border-border/70 bg-background/50 px-3 py-3.5">
                    <p className="bz-display text-lg font-semibold">{s.v}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{s.l}</p>
                  </div>
                ))}
              </div>
              <Sparkline
                points={[8, 12, 9, 14, 13, 17, 15, 19, 18, 22, 21, 26]}
                className="mt-4 h-16 w-full text-bz-cyan"
                strokeWidth={2.2}
              />
            </div>
          </Reveal>

          {/* payments */}
          <Reveal i={1}>
            <div className="bz-card-hover flex h-full flex-col rounded-2xl border border-border/80 bg-card/80 p-6">
              <p className="bz-kicker">Payments</p>
              <h3 className="bz-display mt-2 text-lg font-semibold">M-Pesa, cards & bank — reconciled</h3>
              <div className="mt-5 space-y-2.5">
                {[
                  { icon: Smartphone, l: "M-Pesa STK Push", s: "Daraja · auto-reconciled" },
                  { icon: CreditCard, l: "Visa / Mastercard", s: "PCI-DSS L1 gateway" },
                  { icon: Globe, l: "Bank transfer", s: "Wise virtual accounts" },
                ].map((p) => (
                  <div key={p.l} className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/50 px-3.5 py-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-bz-green/12 text-bz-green ring-1 ring-bz-green/25">
                      <p.icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{p.l}</p>
                      <p className="text-[11px] text-muted-foreground">{p.s}</p>
                    </div>
                  </div>
                ))}
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="mt-auto pt-4"
              >
                <div className="bz-float flex items-center gap-3 rounded-xl border border-bz-green/30 bg-bz-green/10 px-4 py-3">
                  <BadgeCheck size={18} className="text-bz-green" />
                  <p className="text-sm font-medium text-bz-green">Payment received — receipt mailed instantly</p>
                </div>
              </motion.div>
            </div>
          </Reveal>

          {/* security */}
          <Reveal i={2}>
            <div className="bz-card-hover h-full rounded-2xl border border-border/80 bg-card/80 p-6">
              <p className="bz-kicker">Security</p>
              <h3 className="bz-display mt-2 text-lg font-semibold">Isolation by default</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Row-level tenant separation, AES-256 vault, immutable audit on every action.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-bz-red/12 text-bz-red ring-1 ring-bz-red/25">
                  <ShieldCheck size={22} />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">AES-256-GCM vault</p>
                  <p className="text-[11px] text-muted-foreground">Credentials encrypted at rest</p>
                </div>
                <Badge className="rounded-full bg-bz-green/15 text-bz-green hover:bg-bz-green/15">VERIFIED</Badge>
              </div>
            </div>
          </Reveal>

          {/* support */}
          <Reveal i={3} className="lg:col-span-2">
            <div className="bz-card-hover flex h-full flex-col gap-5 rounded-2xl border border-border/80 bg-card/80 p-6 sm:flex-row sm:items-center">
              <div className="flex-1">
                <p className="bz-kicker">Support</p>
                <h3 className="bz-display mt-2 text-lg font-semibold">SLA-backed care, 7 pillars</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Monitor · Secure · Backup · Update · Optimize · Support · Report — from KSh 4,500/month.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {["Monitor", "Secure", "Backup", "Update", "Optimize", "Support", "Report"].map((p, i) => (
                  <motion.span
                    key={p}
                    initial={{ opacity: 0, scale: 0.85 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.07, duration: 0.35 }}
                    className="rounded-full border border-border/80 bg-secondary/50 px-3 py-1.5 text-xs font-medium text-muted-foreground"
                  >
                    {p}
                  </motion.span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ─── Process timeline ─────────────────────────────────────────────────────── */

function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const steps = [
    { n: "01", title: "Tell us what you need", text: "Pick a package or talk to us. We scope it, quote it and lock the price — 30-day quote validity." },
    { n: "02", title: "We build & launch", text: "Your project board tracks every task, milestone and approval to launch day — 50/50 or milestone payments." },
    { n: "03", title: "You run it from your dashboard", text: "Edit pages, see enquiries, orders, analytics and invoices in one place. No developer needed for daily edits." },
    { n: "04", title: "We care for it", text: "Hosting, backups, security patches and SLA support — the 7 pillars of care, while you focus on the work." },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHead
        kicker="How Bazion works"
        title={<>From first call <span className="bz-text-gradient">to full care</span></>}
      />
      <div ref={ref} className="relative mt-12">
        <div className="absolute bottom-5 left-0 right-0 hidden h-[2px] bg-border/60 lg:block" />
        <motion.div
          style={{ scaleX: lineScale }}
          className="absolute bottom-5 left-0 right-0 hidden h-[2px] origin-left bg-gradient-to-r from-bz-royal via-bz-azure to-bz-cyan lg:block"
        />
        <div className="grid gap-10 lg:grid-cols-4 lg:gap-6">
          {steps.map((s, i) => (
            <Reveal key={s.n} i={i}>
              <div className="relative">
                <span className="bz-display relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-full border border-bz-azure/40 bg-card text-sm font-semibold text-bz-azure shadow-[0_0_24px_-6px_oklch(0.55_0.19_262/0.6)]">
                  {s.n}
                </span>
                <div className="bz-hairline my-5" />
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Testimonials carousel ─────────────────────────────────────────────────── */

const TESTIMONIALS = [
  {
    quote: "Our giving pages run on Bazion — M-Pesa donations reconcile themselves and the dashboard shows every shilling. It just works.",
    name: "Rev. Joseph Kamau", org: "Global Mission For Christ", role: "14 branches, KSh 30M+ annual giving",
  },
  {
    quote: "Admissions, programs and student records in one portal. The team shipped phase two ahead of schedule.",
    name: "Dr. Alice Mwangi", org: "BMI University", role: "6,000+ student records",
  },
  {
    quote: "We migrated 300 products to their store platform. Checkout conversions went up 31% in the first month.",
    name: "Cynthia Achieng", org: "Safari Retail Co", role: "E-commerce, KSh 12M/yr online",
  },
];

function Testimonials() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((v) => (v + 1) % TESTIMONIALS.length), 6000);
    return () => clearInterval(t);
  }, []);
  const item = TESTIMONIALS[idx];
  return (
    <section className="border-y border-border/70 bg-secondary/20 py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <SectionHead align="center" kicker="Client words" title="Teams that run on Bazion" />
        <div className="relative mt-12">
          <AnimatePresence mode="wait">
            <motion.figure
              key={idx}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.98 }}
              transition={{ duration: 0.5, ease: BZ_EASE }}
              className="bz-glow-card rounded-2xl p-8 sm:p-10"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={15} className="fill-bz-amber text-bz-amber" />
                  ))}
                </div>
                <Quote size={26} className="text-bz-azure/50" />
              </div>
              <blockquote className="bz-display mt-5 text-lg leading-relaxed font-medium sm:text-2xl">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-7 flex items-center gap-4 border-t border-border/60 pt-5">
                <span className="bz-display flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-bz-royal to-bz-azure text-base font-semibold text-white">
                  {item.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                </span>
                <div className="flex-1">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.org} · {item.role}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    aria-label="Previous testimonial"
                    onClick={() => setIdx((idx - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:border-bz-azure/60 hover:text-bz-azure"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    aria-label="Next testimonial"
                    onClick={() => setIdx((idx + 1) % TESTIMONIALS.length)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:border-bz-azure/60 hover:text-bz-azure"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          <div className="mt-6 flex justify-center gap-2">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                aria-label={`Go to testimonial ${i + 1}`}
                onClick={() => setIdx(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === idx ? "w-7 bg-gradient-to-r from-bz-royal to-bz-azure" : "w-1.5 bg-border"
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Pricing teaser ───────────────────────────────────────────────────────── */

function PricingTeaser() {
  const cards = [
    { kicker: "Most loved build", name: "Business Website", price: "KSh 59,500", sub: "one-time · $455 intl", note: "CMS, blog, lead forms, SEO, training" },
    { kicker: "Start selling", name: "Store Growth", price: "KSh 195,000", sub: "one-time · $1,490 intl", note: "Unlimited products, M-Pesa + cards, promos" },
    { kicker: "Keep it running", name: "Hosting Business", price: "KSh 6,900", sub: "per month · $53 intl", note: "Daily backups, staging, WAF, 99.95% SLA" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHead
        kicker="Popular ways to start"
        title={<>Transparent pricing. <span className="bz-text-gradient">No surprises.</span></>}
        sub="KES for Kenya, USD for international. VAT stated on every quotation. Add-ons from KSh 2,800."
      />
      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {cards.map((c, i) => (
          <Reveal key={c.name} i={i}>
            <SpotlightCard className="h-full">
              <CardContent className="flex h-full flex-col p-6">
                <p className="bz-kicker">{c.kicker}</p>
                <h3 className="bz-display mt-2 text-xl font-semibold">{c.name}</h3>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="bz-display text-3xl font-semibold">{c.price}</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{c.sub}</p>
                <p className="mt-4 flex-1 text-sm text-muted-foreground">{c.note}</p>
                <Button asChild variant="outline" className="mt-6 w-full rounded-full">
                  <a href="#/pricing">See details</a>
                </Button>
              </CardContent>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ─── FAQ ───────────────────────────────────────────────────────────────────── */

const FAQS = [
  { q: "How is Bazion different from a typical web agency?", a: "You get one platform, not a pile of logins. Website, store or system, hosting, backups, security, billing and support live in one place — with a dashboard for your team and an audit trail behind everything." },
  { q: "Do you support M-Pesa payments?", a: "Yes. M-Pesa STK Push is built into checkout, giving and invoice settlement, with automatic reconciliation and retry handling. Cards and bank transfers are supported too." },
  { q: "Who owns my website and data?", a: "You do — completely. Domains are registered in your name, data is exportable, and credentials live in an encrypted vault you control. We never hold anything hostage." },
  { q: "What if I already have a website?", a: "Our Existing Site Takeover is free: we audit compatibility, DNS and SSL, plan a zero-downtime migration, and move you onto managed hosting — usually within 24–48 hours." },
  { q: "Can I manage content myself?", a: "Yes. Your dashboard includes a simple CMS for pages and media, an enquiry inbox, and analytics — no developer needed for day-to-day edits." },
  { q: "What happens if I stop paying?", a: "Your site stays yours. After a grace period we suspend hosting (never delete data), and you can export everything or resume any time within the retention window. New subscriptions carry a 30-day money-back guarantee." },
  { q: "How fast can we launch?", a: "Launch websites go live in 5–10 working days. Stores and portals typically run 3–6 weeks depending on scope — tracked on your project board." },
];

function Faq() {
  return (
    <section className="border-t border-border/70 bg-secondary/20 py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHead align="center" kicker="Questions" title="Frequently asked" />
        <Accordion type="single" collapsible className="mt-9">
          {FAQS.map((f) => (
            <AccordionItem key={f.q} value={f.q} className="border-border/70">
              <AccordionTrigger className="text-left text-[15px] font-medium hover:text-bz-azure hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

/* ─── CTA band ─────────────────────────────────────────────────────────────── */

function CtaBand() {
  return (
    <section className="bz-noise relative overflow-hidden">
      <div className="bz-aurora" aria-hidden />
      <div className="absolute inset-0 bz-grid" aria-hidden />
      <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:flex-row lg:items-center">
        <Reveal>
          <h2 className="bz-display text-3xl font-semibold sm:text-5xl">
            Ready when <span className="bz-text-gradient">you are.</span>
          </h2>
          <p className="mt-3 max-w-lg text-muted-foreground">
            Book a free scoping call or pick a package — most clients launch within two weeks.
            Quotes are valid for 30 days, and every new subscription has a 30-day money-back guarantee.
          </p>
        </Reveal>
        <Reveal i={1} className="flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="bz-shine rounded-full bg-gradient-to-r from-bz-royal to-bz-azure px-8 text-white shadow-[0_14px_40px_-12px_oklch(0.55_0.19_262/0.65)] hover:opacity-90"
          >
            <a href="#/contact">Get a quote <ArrowRight size={16} /></a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="rounded-full border-border/80 bg-secondary/40 px-8 backdrop-blur hover:bg-secondary/80"
          >
            <a href="#/pricing">Compare packages</a>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── Home ──────────────────────────────────────────────────────────────────── */

export function Home() {
  return (
    <div>
      <Hero />
      <StatsBand />
      <TrustedMarquee />
      <Families />
      <FeaturedPackages />
      <IncludedBand />
      <PlatformBento />
      <Process />
      <Testimonials />
      <PricingTeaser />
      <Faq />
      <CtaBand />
    </div>
  );
}
