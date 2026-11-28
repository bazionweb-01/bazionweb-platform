"use client";

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN 4 — "PULSE" · Neo-brutalist bold. Cream canvas, ink borders, hard
// offset shadows that flatten on hover (the "press"), sticker badges, marquee
// ticker, oversized Archivo Black display type on Space Grotesk body. Loud,
// tactile, zero ambiguity — every price and CTA hits like a stamp.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight, ArrowDown, Menu, X, Check, Quote, MessageCircle, Mail, Phone, MapPin,
  Lock, ShieldCheck, Sparkles, Star, TrendingUp,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BazionLogo } from "@/components/shared/bits";
import { useCatalog } from "@/hooks/use-catalog";
import { useWizard } from "@/components/site/wizard-v2";
import { archivoBlack, grotesk } from "./fonts";
import {
  BRAND, WHATSAPP_URL, formatKes, periodLabel, familyFromPrice,
  SERVICE_FAMILIES, TRUST_STATS, TRUST_BADGES, PROCESS_STEPS, WORK_CASES,
  TESTIMONIALS, FAQS, STORY,
  type CatalogOffering, type CatalogPlan,
} from "./data";

// ─── Palette & primitives ─────────────────────────────────────────────────────

const INK = "#111111";
const CREAM = "#FFF8E7";
const YELLOW = "#FFD43D";
const BLUE = "#1B4FC4";
const GREEN = "#1FA97C";
const RED = "#FF5A5F";

/** Hard shadow flattens on hover: card moves into the shadow it cast. */
const PRESS6 = "transition-all duration-150 ease-out hover:translate-x-[6px] hover:translate-y-[6px] hover:shadow-none";
const PRESS4 = "transition-all duration-150 ease-out hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none";
const PRESS3 = "transition-all duration-150 ease-out hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none";

/** Icon squares cycle through the sticker palette. */
const ICON_STYLES = [
  { bg: YELLOW, fg: INK },
  { bg: BLUE, fg: "#FFFFFF" },
  { bg: GREEN, fg: "#FFFFFF" },
  { bg: RED, fg: "#FFFFFF" },
];

/** Work-case metric stickers cycle too. */
const METRIC_STYLES = [
  { bg: YELLOW, fg: INK },
  { bg: GREEN, fg: "#FFFFFF" },
  { bg: RED, fg: "#FFFFFF" },
  { bg: BLUE, fg: "#FFFFFF" },
];

const MARQUEE_ITEMS = [
  "M-PESA ACCEPTED",
  "99.9% UPTIME",
  "NO HIDDEN COSTS",
  "14-DAY MONEY-BACK",
  "YOU OWN YOUR SITE",
];

const PRICING_TABS: { id: string; label: string; family: string }[] = [
  { id: "websites", label: "Websites", family: "WEBSITE" },
  { id: "ecommerce", label: "E-commerce", family: "ECOMMERCE" },
  { id: "systems", label: "Custom Systems", family: "CUSTOM_SYSTEM" },
  { id: "hosting", label: "Hosting", family: "HOSTING" },
  { id: "care", label: "Care", family: "CARE" },
];

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ─── Motion & sticker primitives ──────────────────────────────────────────────

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Sticker({
  children, bg = YELLOW, fg = INK, rotate = 2, delay = 0, small = false, className = "",
}: {
  children: ReactNode; bg?: string; fg?: string; rotate?: number; delay?: number; small?: boolean; className?: string;
}) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.6, rotate: rotate - 14 }}
      whileInView={{ opacity: 1, scale: 1, rotate }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 300, damping: 17, delay }}
      whileHover={{ rotate: [rotate, rotate + 7, rotate - 5, rotate + 3, rotate], transition: { duration: 0.5 } }}
      className={`display inline-block whitespace-nowrap uppercase tracking-wide ${
        small ? "border-2 px-3 py-1.5 text-[11px] shadow-[4px_4px_0_#111111]" : "border-[3px] px-3.5 py-2 text-sm shadow-[5px_5px_0_#111111]"
      } border-[#111111] ${className}`}
      style={{ background: bg, color: fg }}
    >
      {children}
    </motion.span>
  );
}

/** A word stamped onto a colored block inside a display heading. */
function Mark({
  children, bg = YELLOW, fg = INK, size = "md",
}: { children: ReactNode; bg?: string; fg?: string; size?: "sm" | "md" | "lg" }) {
  const sz = size === "lg"
    ? "border-[3px] px-4 py-2 shadow-[8px_8px_0_#111111]"
    : size === "sm"
      ? "border-2 px-2 py-0.5 shadow-[4px_4px_0_#111111]"
      : "border-[3px] px-3 py-1 shadow-[5px_5px_0_#111111]";
  return (
    <span className={`display -rotate-1 inline-block border-[#111111] ${sz}`} style={{ background: bg, color: fg }}>
      {children}
    </span>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <span className="display inline-block border-2 border-[#111] bg-[#FFD43D] px-3.5 py-1.5 text-[11px] uppercase tracking-[0.18em] shadow-[3px_3px_0_#111]">
        {eyebrow}
      </span>
      <h2 className="mt-6 text-4xl uppercase leading-[1.04] tracking-tight sm:text-5xl md:text-6xl">{title}</h2>
      {sub ? <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#3D3A33]">{sub}</p> : null}
    </Reveal>
  );
}

function StartProjectButton({
  big = false, full = false, label = "Start your project", className = "",
}: { big?: boolean; full?: boolean; label?: string; className?: string }) {
  const { openWizard } = useWizard();
  return (
    <button
      onClick={() => openWizard()}
      className={`display inline-flex items-center justify-center gap-2.5 border-[3px] border-[#111] bg-[#1B4FC4] uppercase tracking-wider text-white shadow-[6px_6px_0_#111] ${PRESS6} ${
        big ? "px-7 py-4 text-sm md:px-9 md:py-5 md:text-base" : "px-5 py-2.5 text-xs md:text-[13px]"
      } ${full ? "w-full" : ""} ${className}`}
    >
      {label}
      <ArrowRight size={big ? 18 : 15} strokeWidth={2.5} />
    </button>
  );
}

function Marquee() {
  return (
    <div className="overflow-hidden border-y-[3px] border-[#111] bg-[#FFD43D] py-3.5">
      <div className="d4-marquee flex w-max items-center">
        {[0, 1].map((half) => (
          <div key={half} aria-hidden={half === 1} className="flex items-center">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span
                key={`${half}-${i}`}
                className="display flex items-center gap-6 whitespace-nowrap pr-6 text-sm uppercase tracking-[0.12em] md:text-base"
              >
                {item}
                <Star size={14} strokeWidth={0} fill="#111111" className="shrink-0" aria-hidden />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Design ───────────────────────────────────────────────────────────────────

export default function PulseDesign() {
  const { offerings, plans } = useCatalog();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("");

  // Scroll-spy
  useEffect(() => {
    const ids = ["services", "pricing", "about", "work", "faq", "contact"];
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const websiteFrom = useMemo(
    () => familyFromPrice("WEBSITE", offerings, plans),
    [offerings, plans]
  );
  const websiteFromLabel = formatKes(websiteFrom?.price ?? 29500);

  const navItems = [
    { id: "services", label: "Services" },
    { id: "pricing", label: "Pricing" },
    { id: "about", label: "About" },
    { id: "work", label: "Work" },
    { id: "faq", label: "FAQ" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <div
      className={`${archivoBlack.variable} ${grotesk.variable} d4-pulse flex min-h-screen flex-col bg-[#FFF8E7] text-[#111111] antialiased selection:bg-[#FFD43D] selection:text-[#111111]`}
    >
      {/* scoped typography + marquee keyframes */}
      <style>{`
        .d4-pulse { font-family: var(--f-grotesk), ui-sans-serif, system-ui, sans-serif; }
        .d4-pulse h1, .d4-pulse h2, .d4-pulse h3, .d4-pulse .display {
          font-family: var(--f-archivo), 'Arial Black', var(--f-grotesk), sans-serif;
          font-weight: 400;
        }
        @keyframes d4-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .d4-marquee { animation: d4-marquee 32s linear infinite; }
        .d4-marquee:hover { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .d4-marquee { animation: none; } }
      `}</style>

      {/* ─── Header ──────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b-[3px] border-[#111] bg-[#FFF8E7]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:h-[74px]">
          <a href="#/" aria-label="Bazion Web — home" className="shrink-0">
            <BazionLogo height={54} tone="light" />
          </a>
          <nav className="hidden items-center gap-2 lg:flex" aria-label="Main navigation">
            {navItems.map((n) => (
              <button
                key={n.id}
                onClick={() => scrollToId(n.id)}
                className={`rounded-full border-2 border-[#111] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all duration-150 ${
                  active === n.id
                    ? "bg-[#FFD43D] text-[#111] shadow-[3px_3px_0_#111]"
                    : "bg-white text-[#111] hover:-translate-y-0.5 hover:bg-[#FFD43D]/40 hover:shadow-[3px_3px_0_#111]"
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <StartProjectButton label="Start project" className="hidden md:inline-flex" />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className={`grid size-11 place-items-center border-2 border-[#111] bg-white shadow-[3px_3px_0_#111] lg:hidden ${PRESS3}`}
            >
              {mobileOpen ? <X size={20} strokeWidth={2.5} /> : <Menu size={20} strokeWidth={2.5} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="border-t-[3px] border-[#111] bg-[#FFF8E7] px-4 pb-5 pt-4 sm:px-6 lg:hidden">
            <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
              {navItems.map((n) => (
                <button
                  key={n.id}
                  onClick={() => { scrollToId(n.id); setMobileOpen(false); }}
                  className={`flex items-center justify-between border-2 border-[#111] px-4 py-3 text-left text-sm font-bold uppercase tracking-wider ${
                    active === n.id ? "bg-[#FFD43D]" : "bg-white"
                  }`}
                >
                  {n.label}
                  <ArrowRight size={15} strokeWidth={2.5} />
                </button>
              ))}
              <div className="mt-2 flex flex-col gap-3">
                <StartProjectButton full />
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`display inline-flex items-center justify-center gap-2 border-2 border-[#111] bg-[#1FA97C] px-5 py-3 text-xs uppercase tracking-wider text-white shadow-[4px_4px_0_#111] ${PRESS4}`}
                >
                  <MessageCircle size={15} /> Chat on WhatsApp
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ─── Hero ──────────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-[#FFF8E7] px-4 pb-16 pt-14 sm:px-6 md:pb-20 md:pt-20 lg:pb-24">
          {/* halftone dot texture */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 [background-image:radial-gradient(#1111111f_1.5px,transparent_1.5px)] [background-size:26px_26px]"
          />
          {/* floating geometry */}
          <motion.div
            aria-hidden
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-[7%] top-[16%] hidden size-14 border-[3px] border-[#111] bg-[#1B4FC4] lg:block"
          />
          <motion.div
            aria-hidden
            animate={{ y: [0, 10, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
            className="absolute bottom-[26%] left-[9%] hidden size-10 rounded-full border-[3px] border-[#111] bg-[#FF5A5F] lg:block"
          />

          <div className="relative mx-auto max-w-4xl text-center">
            <Reveal>
              <span className="display inline-block border-2 border-[#111] bg-white px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] shadow-[4px_4px_0_#111]">
                Web development · Hosting · Maintenance — Kenya
              </span>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-8 text-[15.5vw] uppercase leading-[0.96] tracking-tight sm:text-7xl md:text-8xl">
                We build.
                <br />
                You <Mark size="lg">grow.</Mark>
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-[#3D3A33] md:text-lg">
                Websites, online stores and custom systems — priced honestly, built fast,
                hosted on our own cloud and cared for by people who actually answer.
                You own everything we ship.
              </p>
            </Reveal>
            <Reveal delay={0.22}>
              <p className="mt-4 text-sm font-bold uppercase tracking-wider">
                From <span className="text-[#1FA97C]">{websiteFromLabel}</span> one-time
                <span className="mx-2 text-[#111]/30">/</span> M-Pesa ready
                <span className="mx-2 text-[#111]/30">/</span> 14-day money-back
              </p>
            </Reveal>
            <Reveal delay={0.28} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <StartProjectButton big label="Start your project" />
              <button
                onClick={() => scrollToId("pricing")}
                className={`display inline-flex items-center justify-center gap-2.5 border-[3px] border-[#111] bg-white px-7 py-4 text-sm uppercase tracking-wider shadow-[6px_6px_0_#111] md:py-5 md:text-base ${PRESS6}`}
              >
                View packages & prices
                <ArrowDown size={17} strokeWidth={2.5} />
              </button>
            </Reveal>
            {/* sticker badges — inline on small screens */}
            <Reveal delay={0.36} className="mt-10 flex flex-wrap items-center justify-center gap-3 xl:hidden">
              <Sticker bg={GREEN} fg="#FFFFFF" rotate={-2} small>M-Pesa ready</Sticker>
              <Sticker rotate={2} small>120+ projects</Sticker>
              <Sticker bg="#FFFFFF" rotate={-1} small>From {websiteFromLabel}</Sticker>
            </Reveal>
          </div>

          {/* sticker badges — scattered on wide screens */}
          <Sticker bg={GREEN} fg="#FFFFFF" rotate={-5} delay={0.5} className="absolute right-[5%] top-[13%] hidden xl:inline-block">
            M-Pesa ready
          </Sticker>
          <Sticker rotate={3} delay={0.65} className="absolute left-[4%] top-[42%] hidden xl:inline-block">
            120+ projects delivered
          </Sticker>
          <Sticker bg="#FFFFFF" rotate={2} delay={0.8} className="absolute bottom-[12%] right-[8%] hidden xl:inline-block">
            From {websiteFromLabel}
          </Sticker>
        </section>

        {/* ─── Marquee ticker ────────────────────────────────────────────────── */}
        <Marquee />

        {/* ─── Trust stats ───────────────────────────────────────────────────── */}
        <section className="bg-[#FFF8E7] px-4 py-12 sm:px-6 md:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 md:gap-6 lg:grid-cols-4">
            {TRUST_STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.07}>
                <div className={`border-2 border-[#111] bg-white p-6 shadow-[6px_6px_0_#111] ${PRESS6}`}>
                  <p
                    className="display text-4xl leading-none md:text-5xl"
                    style={{ color: i === 0 ? BLUE : i === 2 ? GREEN : INK }}
                  >
                    {s.value}
                  </p>
                  <p className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C584E]">
                    {s.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ─── Services ─────────────────────────────────────────────────────── */}
        <section id="services" className="scroll-mt-24 border-y-[3px] border-[#111] bg-white px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="What we do · six families"
              title={<>Everything you need to <Mark>grow.</Mark></>}
              sub="One studio for the whole stack — design, build, host and maintain. Pick a lane below, or bolt them together."
            />
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {SERVICE_FAMILIES.map((f, i) => {
                const ic = ICON_STYLES[i % ICON_STYLES.length];
                return (
                  <Reveal key={f.id} delay={(i % 3) * 0.07} className="h-full">
                    <div className={`flex h-full flex-col border-2 border-[#111] bg-white p-6 shadow-[6px_6px_0_#111] ${PRESS6}`}>
                      <div className="flex items-start justify-between">
                        <span
                          className="grid size-12 place-items-center border-2 border-[#111]"
                          style={{ background: ic.bg, color: ic.fg }}
                        >
                          <f.icon size={22} strokeWidth={2.2} />
                        </span>
                        <span className="display border-2 border-[#111] bg-[#FFF8E7] px-2 py-1 text-[11px] tracking-wider">
                          {`0${i + 1}`}
                        </span>
                      </div>
                      <h3 className="display mt-5 text-xl uppercase leading-tight">{f.title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-[#3D3A33]">{f.blurb}</p>
                      <p className="display mt-4 text-lg uppercase leading-none text-[#1FA97C]">
                        {f.fromLabel(offerings, plans)}
                      </p>
                      <button
                        onClick={() => scrollToId("pricing")}
                        className="mt-5 inline-flex w-fit items-center gap-1.5 border-2 border-[#111] bg-[#FFF8E7] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors hover:bg-[#FFD43D]"
                      >
                        See packages <ArrowRight size={12} strokeWidth={2.5} />
                      </button>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── Pricing (single source of truth) ─────────────────────────────── */}
        <PricingSection offerings={offerings} plans={plans} />

        {/* ─── History, mission & vision ────────────────────────────────────── */}
        <section id="about" className="scroll-mt-24 border-y-[3px] border-[#111] bg-white px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow={`Since ${STORY.founded} · Nairobi, Kenya`}
              title={<>Our history, mission & <Mark bg={GREEN} fg="#FFFFFF">vision</Mark></>}
            />
            <Reveal className="mt-14">
              <div className="relative border-[3px] border-[#111] bg-[#FFF8E7] p-7 shadow-[8px_8px_0_#111] md:p-12">
                <span className="display absolute -top-5 left-6 -rotate-2 border-[3px] border-[#111] bg-[#FFD43D] px-3 py-1.5 text-sm uppercase tracking-wide shadow-[4px_4px_0_#111]">
                  Est. {STORY.founded}
                </span>
                <p className="text-lg font-medium leading-relaxed md:text-[1.3rem]">{STORY.history}</p>
              </div>
            </Reveal>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <Reveal delay={0.06} className="h-full">
                <div className={`h-full border-2 border-[#111] bg-white p-7 shadow-[6px_6px_0_#111] ${PRESS6}`}>
                  <span className="display inline-block border-2 border-[#111] bg-[#1B4FC4] px-3 py-1 text-xs uppercase tracking-wider text-white">
                    Mission
                  </span>
                  <p className="mt-4 leading-relaxed text-[#3D3A33]">{STORY.mission}</p>
                </div>
              </Reveal>
              <Reveal delay={0.12} className="h-full">
                <div className={`h-full border-2 border-[#111] bg-white p-7 shadow-[6px_6px_0_#111] ${PRESS6}`}>
                  <span className="display inline-block border-2 border-[#111] bg-[#1FA97C] px-3 py-1 text-xs uppercase tracking-wider text-white">
                    Vision
                  </span>
                  <p className="mt-4 leading-relaxed text-[#3D3A33]">{STORY.vision}</p>
                </div>
              </Reveal>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STORY.values.map((v, i) => (
                <Reveal key={v.title} delay={i * 0.06} className="h-full">
                  <div className={`h-full border-2 border-[#111] bg-white p-5 shadow-[6px_6px_0_#111] ${PRESS6}`}>
                    <span className="display grid size-9 place-items-center border-2 border-[#111] bg-[#111] text-sm text-[#FFD43D]">
                      {`0${i + 1}`}
                    </span>
                    <h4 className="display mt-4 text-base uppercase leading-tight">{v.title}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C584E]">{v.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Process ────────────────────────────────────────────────────────── */}
        <section className="bg-[#FFF8E7] px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="How it works"
              title={<>From idea to <Mark>online.</Mark></>}
              sub="Four steps, zero mystery. You always know what is happening, what it costs and when it ships."
            />
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.08} className="h-full">
                  <div className={`flex h-full flex-col border-2 border-[#111] bg-white p-6 shadow-[6px_6px_0_#111] ${PRESS6}`}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="display grid size-12 shrink-0 place-items-center border-[3px] border-[#111] bg-[#1B4FC4] text-xl text-white shadow-[3px_3px_0_#111]">
                        {s.n}
                      </span>
                      <span className="-rotate-2 whitespace-nowrap border-2 border-[#111] bg-[#FFD43D] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        {s.duration}
                      </span>
                    </div>
                    <h3 className="display mt-5 text-lg uppercase leading-tight">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#3D3A33]">{s.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.1} className="mt-12 text-center">
              <StartProjectButton label="Start step 01 now" />
            </Reveal>
          </div>
        </section>

        {/* ─── Work ───────────────────────────────────────────────────────────── */}
        <section id="work" className="scroll-mt-24 border-y-[3px] border-[#111] bg-white px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="Selected work"
              title={<>Results you can <Mark bg={GREEN} fg="#FFFFFF">measure.</Mark></>}
              sub="Real clients, real numbers. Every case below started with the same builder you are about to use."
            />
            <div className="mt-14 grid gap-8 md:grid-cols-2">
              {WORK_CASES.map((w, i) => {
                const ms = METRIC_STYLES[i % METRIC_STYLES.length];
                return (
                  <Reveal key={w.client} delay={(i % 2) * 0.08} className="h-full">
                    <div className={`relative flex h-full flex-col border-2 border-[#111] bg-white p-6 pt-8 shadow-[6px_6px_0_#111] ${PRESS6}`}>
                      <span
                        className="display absolute -top-5 right-5 rotate-3 border-[3px] border-[#111] px-3 py-2 text-center shadow-[4px_4px_0_#111]"
                        style={{ background: ms.bg, color: ms.fg }}
                      >
                        <span className="block text-2xl leading-none">{w.metric}</span>
                        <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider">{w.metricLabel}</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-2 pr-24">
                        <span className="border-2 border-[#111] bg-[#FFF8E7] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                          {w.sector}
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B675C]">{w.service}</span>
                      </div>
                      <h3 className="display mt-3 text-2xl uppercase leading-tight">{w.client}</h3>
                      <p className="mt-3 text-sm italic leading-relaxed text-[#5C584E]">“{w.problem}”</p>
                      <p className="mt-3 flex items-start gap-2.5 text-sm font-medium leading-relaxed">
                        <span className="mt-0.5 grid size-[18px] shrink-0 place-items-center border-2 border-[#111] bg-[#1FA97C] text-white">
                          <Check size={11} strokeWidth={3.5} />
                        </span>
                        {w.result}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── Testimonials ───────────────────────────────────────────────────── */}
        <section className="bg-[#FFF8E7] px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="Kind words"
              title={<>Clients who <Mark>stay.</Mark></>}
            />
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {TESTIMONIALS.map((t, i) => (
                <Reveal key={t.name} delay={(i % 3) * 0.07} className="h-full">
                  <div className={`flex h-full flex-col border-2 border-[#111] bg-white p-6 shadow-[6px_6px_0_#111] ${PRESS6}`}>
                    <span className="grid size-10 place-items-center rounded-full border-[3px] border-[#111] bg-[#FFD43D]">
                      <Quote size={16} strokeWidth={2.5} className="text-[#111]" />
                    </span>
                    <p className="mt-4 flex-1 text-[15px] leading-relaxed text-[#3D3A33]">“{t.quote}”</p>
                    <div className="mt-5 flex items-center gap-3 border-t-2 border-[#111]/10 pt-4">
                      <span className="display grid size-10 shrink-0 place-items-center border-2 border-[#111] bg-[#1B4FC4] text-sm text-white">
                        {t.initials}
                      </span>
                      <div>
                        <p className="text-sm font-bold">{t.name}</p>
                        <p className="text-xs text-[#6B675C]">{t.role} · {t.org}</p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── FAQ ────────────────────────────────────────────────────────────── */}
        <section id="faq" className="scroll-mt-24 border-y-[3px] border-[#111] bg-white px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto max-w-3xl">
            <SectionHead
              eyebrow="Good questions"
              title={<>Asked & <Mark bg={RED} fg="#FFFFFF">answered.</Mark></>}
            />
            <Reveal delay={0.1} className="mt-12">
              <Accordion type="single" collapsible>
                {FAQS.map((f, i) => (
                  <AccordionItem
                    key={f.q}
                    value={`faq-${i}`}
                    className="mb-3 border-[3px] border-[#111] bg-white px-5 shadow-[4px_4px_0_#111] transition-colors last:mb-0 last:border-b-[3px] data-[state=open]:bg-[#FFF8E7]"
                  >
                    <AccordionTrigger className="py-5 text-left text-[15px] font-bold uppercase tracking-wide text-[#111] hover:no-underline [&>svg]:size-5 [&>svg]:text-[#111] [&[data-state=open]>svg]:text-[#1B4FC4]">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-relaxed text-[#3D3A33] md:text-[15px]">
                      {f.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          </div>
        </section>

        {/* ─── CTA block ─────────────────────────────────────────────────────── */}
        <section className="bg-[#FFF8E7] px-4 py-16 sm:px-6 md:py-24">
          <Reveal className="mx-auto max-w-5xl">
            <div className="relative border-[4px] border-[#111] bg-[#FFD43D] px-6 py-12 text-center shadow-[12px_12px_0_#111] md:px-12 md:py-16">
              <div aria-hidden className="absolute -left-3 -top-3 size-8 border-[3px] border-[#111] bg-[#1FA97C]" />
              <div aria-hidden className="absolute -bottom-3 -right-3 size-8 border-[3px] border-[#111] bg-[#1B4FC4]" />
              <span className="display absolute -top-5 right-6 rotate-3 border-[3px] border-[#111] bg-white px-3 py-1.5 text-[11px] uppercase tracking-wider shadow-[4px_4px_0_#111] md:right-10">
                No sales pressure
              </span>
              <h2 className="display text-5xl uppercase leading-[0.96] tracking-tight sm:text-6xl md:text-8xl">
                Ready to build?
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-base font-medium leading-relaxed md:text-lg">
                Configure your project in five minutes and see the full price before you
                talk to anyone. M-Pesa accepted, money-back guaranteed.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <StartProjectButton big label="Start your project" />
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`display inline-flex items-center justify-center gap-2.5 border-[3px] border-[#111] bg-white px-7 py-4 text-sm uppercase tracking-wider shadow-[6px_6px_0_#111] md:py-5 md:text-base ${PRESS6}`}
                >
                  <MessageCircle size={17} strokeWidth={2.5} /> Chat on WhatsApp
                </a>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ─── Contact ────────────────────────────────────────────────────────── */}
        <section id="contact" className="scroll-mt-24 border-t-[3px] border-[#111] bg-white px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="Get in touch"
              title={<>Talk to a <Mark bg={BLUE} fg="#FFFFFF">human.</Mark></>}
            />
            <div className="mt-14 grid gap-8 lg:grid-cols-5">
              <Reveal className="lg:col-span-2">
                <p className="text-base leading-relaxed text-[#3D3A33]">
                  Prefer email or a quick call? We reply to every message within 24 hours —
                  usually much faster. Or swing by: the coffee is hot and the Wi-Fi is faster.
                </p>
                <div className="mt-6 space-y-4">
                  <a
                    href={`mailto:${BRAND.email}`}
                    className={`flex items-center gap-3 border-2 border-[#111] bg-white px-4 py-3 shadow-[4px_4px_0_#111] ${PRESS4}`}
                  >
                    <span className="grid size-10 shrink-0 place-items-center border-2 border-[#111] bg-[#1B4FC4] text-white">
                      <Mail size={17} />
                    </span>
                    <span className="text-sm font-bold">{BRAND.email}</span>
                  </a>
                  <a
                    href={`tel:${BRAND.phone.replace(/\s/g, "")}`}
                    className={`flex items-center gap-3 border-2 border-[#111] bg-white px-4 py-3 shadow-[4px_4px_0_#111] ${PRESS4}`}
                  >
                    <span className="grid size-10 shrink-0 place-items-center border-2 border-[#111] bg-[#1FA97C] text-white">
                      <Phone size={17} />
                    </span>
                    <span className="text-sm font-bold">{BRAND.phone}</span>
                  </a>
                  <div className="flex items-center gap-3 border-2 border-[#111] bg-white px-4 py-3 shadow-[4px_4px_0_#111]">
                    <span className="grid size-10 shrink-0 place-items-center border-2 border-[#111] bg-[#FFD43D] text-[#111]">
                      <MapPin size={17} />
                    </span>
                    <span className="text-sm font-bold">{BRAND.location}</span>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.1} className="lg:col-span-3">
                <div className="h-full border-[3px] border-[#111] bg-[#FFF8E7] p-7 shadow-[8px_8px_0_#111] md:p-9">
                  <h3 className="display text-2xl uppercase leading-tight md:text-3xl">
                    Or start configuring right now
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#3D3A33] md:text-base">
                    The project builder shows real prices as you go — most people finish
                    in under five minutes and get an exact, itemized quote instantly.
                  </p>
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {TRUST_BADGES.map((b) => (
                      <li key={b} className="flex items-center gap-2.5 text-sm font-semibold">
                        <span className="grid size-[18px] shrink-0 place-items-center border-2 border-[#111] bg-[#1FA97C] text-white">
                          <Check size={11} strokeWidth={3.5} />
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <StartProjectButton big />
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#111] underline decoration-[#1FA97C] decoration-[3px] underline-offset-4 transition-colors hover:text-[#1FA97C]"
                    >
                      <MessageCircle size={16} className="text-[#1FA97C]" /> or chat on WhatsApp
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* ─── Footer ────────────────────────────────────────────────────────────── */}
      <footer className="mt-auto bg-[#111111] px-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-14 text-[#FFF8E7] sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <BazionLogo height={58} tone="dark" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
                Honest web development, hosting and maintenance for Kenyan
                businesses — since {STORY.founded}.
              </p>
              <p className="display mt-5 inline-block border-2 border-white/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-white/80">
                {BRAND.motto}
              </p>
            </div>
            <FooterCol
              title="Services"
              links={SERVICE_FAMILIES.slice(0, 4).map((f) => ({ label: f.title, onClick: () => scrollToId("pricing") }))}
            />
            <FooterCol
              title="Company"
              links={[
                { label: "About us", onClick: () => scrollToId("about") },
                { label: "Our work", onClick: () => scrollToId("work") },
                { label: "FAQ", onClick: () => scrollToId("faq") },
                { label: "Contact", onClick: () => scrollToId("contact") },
              ]}
            />
            <FooterCol
              title="Get started"
              links={[
                { label: "Start a project", wizard: {} },
                { label: "Get a domain + hosting", wizard: { family: "HOSTING" } },
                { label: "Care & maintenance", wizard: { family: "CARE" } },
                { label: "Explore add-ons", wizard: { family: "ADDON" } },
                { label: "WhatsApp us", href: WHATSAPP_URL },
              ]}
            />
          </div>
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t-2 border-white/15 pt-6 text-xs text-white/50 sm:flex-row">
            <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
            <p className="inline-flex items-center gap-1.5">
              <TrendingUp size={13} className="text-[#1FA97C]" /> Built in Nairobi, hosted in the cloud, paid with M-Pesa.
            </p>
            <a
              href="#/login"
              className="inline-flex items-center gap-1.5 border border-white/25 px-3 py-1.5 font-bold uppercase tracking-wide text-white/75 transition-all duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:border-[#FFD43D] hover:text-[#FFD43D]"
            >
              <Lock size={11} /> Client portal · Log in
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Pricing section (tabbed, single source of truth) ─────────────────────────

type PriceEntry =
  | { kind: "offering"; item: CatalogOffering }
  | { kind: "plan"; item: CatalogPlan };

function PricingSection({ offerings, plans }: { offerings: CatalogOffering[]; plans: CatalogPlan[] }) {
  const { openWizard } = useWizard();
  const [tab, setTab] = useState(PRICING_TABS[0].id);
  const current = PRICING_TABS.find((t) => t.id === tab) ?? PRICING_TABS[0];
  const isPlans = current.family === "HOSTING" || current.family === "CARE";

  const entries = useMemo<PriceEntry[]>(() => {
    if (isPlans) {
      return plans
        .filter((p) => p.family === current.family)
        .map((p) => ({ kind: "plan", item: p }));
    }
    return offerings
      .filter((o) => o.family === current.family)
      .map((o) => ({ kind: "offering", item: o }));
  }, [isPlans, current.family, offerings, plans]);

  const cols =
    entries.length >= 6
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : entries.length === 4
        ? "sm:grid-cols-2 xl:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section id="pricing" className="scroll-mt-24 bg-[#FFF8E7] px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          eyebrow="Real prices · no games"
          title={<>Packages & <Mark bg={BLUE} fg="#FFFFFF">pricing</Mark></>}
          sub="Every price below is final — the same numbers you’ll see in the project builder. One-time builds, monthly plans and KES throughout."
        />

        {/* tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-2.5">
          {PRICING_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`display rounded-full border-2 border-[#111] px-4 py-2 text-[11px] uppercase tracking-wider transition-all duration-150 md:px-5 md:text-xs ${
                tab === t.id
                  ? "bg-[#1B4FC4] text-white shadow-[4px_4px_0_#111]"
                  : "bg-white text-[#111] hover:-translate-y-0.5 hover:bg-[#FFD43D]/40 hover:shadow-[3px_3px_0_#111]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* cards */}
        <div className={`mt-12 grid gap-8 ${cols}`}>
          {entries.map((entry, i) => (
            <Reveal key={`${current.id}-${entry.item.name}`} delay={i * 0.05} className="h-full">
              {entry.kind === "plan" ? <PlanCard plan={entry.item} /> : <OfferingCard offering={entry.item} />}
            </Reveal>
          ))}
        </div>

        {/* add-on teaser */}
        <Reveal className="mt-12">
          <div className="border-[3px] border-dashed border-[#111] bg-white p-6 md:p-7">
            <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
              <div>
                <p className="display inline-flex items-center gap-2 text-lg uppercase leading-tight md:text-xl">
                  <Sparkles size={18} strokeWidth={2.5} className="shrink-0 text-[#1B4FC4]" />
                  Plus 40+ add-ons in the builder
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#3D3A33]">
                  Domains from {formatKes(1500)}/yr · SEO from {formatKes(4500)} · M-Pesa
                  integration {formatKes(18500)} · Logo &amp; brand {formatKes(12000)}
                </p>
              </div>
              <button
                onClick={() => openWizard({ family: "ADDON" })}
                className={`display inline-flex shrink-0 items-center gap-2 border-2 border-[#111] bg-[#FFD43D] px-6 py-3.5 text-xs uppercase tracking-wider shadow-[6px_6px_0_#111] ${PRESS6}`}
              >
                Explore add-ons <ArrowRight size={14} strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </Reveal>

        {/* trust chips */}
        <Reveal delay={0.06} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {TRUST_BADGES.map((b) => (
            <span
              key={b}
              className="inline-flex items-center gap-2 border-2 border-[#111] bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider"
            >
              <ShieldCheck size={14} strokeWidth={2.5} className="text-[#1FA97C]" /> {b}
            </span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function OfferingCard({ offering: o }: { offering: CatalogOffering }) {
  const { openWizard } = useWizard();
  const popular = Boolean(o.popular);
  return (
    <div
      className={`relative flex h-full flex-col border-[#111] p-6 md:p-7 ${PRESS6} ${
        popular ? "border-[3px] bg-[#1B4FC4] text-white shadow-[8px_8px_0_#111]" : "border-2 bg-white shadow-[6px_6px_0_#111]"
      }`}
    >
      {popular && (
        <span className="display absolute -top-4 right-4 rotate-3 border-[3px] border-[#111] bg-[#FFD43D] px-3 py-1 text-[11px] uppercase tracking-wider text-[#111] shadow-[4px_4px_0_#111]">
          Most popular
        </span>
      )}
      <h3 className="display text-xl uppercase leading-tight">{o.name}</h3>
      <p className={`mt-1 text-[11px] font-bold uppercase tracking-[0.16em] ${popular ? "text-white/75" : "text-[#6B675C]"}`}>
        {o.tagline}
      </p>
      <p className="mt-5">
        {o.billingPeriod === "quote" ? (
          <span className={`display text-3xl uppercase leading-none ${popular ? "text-[#FFD43D]" : "text-[#111]"}`}>
            Custom quote
          </span>
        ) : (
          <>
            <span className={`display text-4xl leading-none ${popular ? "text-[#FFD43D]" : "text-[#1FA97C]"}`}>
              {o.priceKes === 0 ? "Free" : formatKes(o.priceKes ?? 0)}
            </span>
            <span className={`ml-1.5 text-xs font-bold uppercase ${popular ? "text-white/75" : "text-[#6B675C]"}`}>
              {periodLabel(o.billingPeriod)}
            </span>
          </>
        )}
      </p>
      <ul className="mt-5 flex-1 space-y-2.5 text-sm">
        {o.features.slice(0, 7).map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <span
              className={`mt-0.5 grid size-[18px] shrink-0 place-items-center border-2 border-[#111] ${
                popular ? "bg-[#FFD43D] text-[#111]" : "bg-[#1FA97C] text-white"
              }`}
            >
              <Check size={11} strokeWidth={3.5} />
            </span>
            <span className={popular ? "text-white/90" : "text-[#3D3A33]"}>{f}</span>
          </li>
        ))}
      </ul>
      <button
        onClick={() => openWizard({ family: o.family, code: o.code })}
        className={`display mt-7 inline-flex items-center justify-center gap-2 border-2 border-[#111] px-4 py-3 text-xs uppercase tracking-wider shadow-[4px_4px_0_#111] ${PRESS4} ${
          popular ? "bg-[#FFD43D] text-[#111]" : "bg-[#1B4FC4] text-white"
        }`}
      >
        {o.billingPeriod === "quote" ? "Get a fixed quote" : `Choose ${o.name.split(" ")[0]}`}
        <ArrowRight size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}

function PlanCard({ plan: p }: { plan: CatalogPlan }) {
  const { openWizard } = useWizard();
  const popular = p.tier === "GROWTH";
  const features = [
    `${p.uptimeSla} uptime SLA`,
    `P1 response in ${p.p1ResponseMinutes} min`,
    `Backups kept ${p.maxBackupRetention} days`,
    p.hasMaintenance ? "Maintenance included" : null,
    p.hasSecurityMgmt ? "Security management" : null,
    p.hasPerformanceOpt ? "Performance optimization" : null,
    p.hasUnlimitedUpdates ? "Unlimited content updates" : null,
    p.hasDedicatedAM ? "Dedicated account manager" : null,
  ].filter(Boolean) as string[];

  return (
    <div
      className={`relative flex h-full flex-col border-[#111] p-6 md:p-7 ${PRESS6} ${
        popular ? "border-[3px] bg-[#1B4FC4] text-white shadow-[8px_8px_0_#111]" : "border-2 bg-white shadow-[6px_6px_0_#111]"
      }`}
    >
      {popular && (
        <span className="display absolute -top-4 right-4 rotate-3 border-[3px] border-[#111] bg-[#FFD43D] px-3 py-1 text-[11px] uppercase tracking-wider text-[#111] shadow-[4px_4px_0_#111]">
          Most popular
        </span>
      )}
      <h3 className="display text-xl uppercase leading-tight">{p.name}</h3>
      <p className={`mt-1 text-[11px] font-bold uppercase tracking-[0.16em] ${popular ? "text-white/75" : "text-[#6B675C]"}`}>
        {p.uptimeSla} uptime SLA
      </p>
      <p className="mt-5">
        <span className={`display text-4xl leading-none ${popular ? "text-[#FFD43D]" : "text-[#1FA97C]"}`}>
          {formatKes(p.priceMonthlyKes)}
        </span>
        <span className={`ml-1.5 text-xs font-bold uppercase ${popular ? "text-white/75" : "text-[#6B675C]"}`}>/month</span>
      </p>
      <p className={`mt-1.5 text-xs font-semibold ${popular ? "text-white/75" : "text-[#6B675C]"}`}>
        or {formatKes(p.priceAnnualKes)}/yr = 2 months free
      </p>
      <ul className="mt-5 flex-1 space-y-2.5 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <span
              className={`mt-0.5 grid size-[18px] shrink-0 place-items-center border-2 border-[#111] ${
                popular ? "bg-[#FFD43D] text-[#111]" : "bg-[#1FA97C] text-white"
              }`}
            >
              <Check size={11} strokeWidth={3.5} />
            </span>
            <span className={popular ? "text-white/90" : "text-[#3D3A33]"}>{f}</span>
          </li>
        ))}
      </ul>
      <button
        onClick={() => openWizard({ family: p.family, planName: p.name })}
        className={`display mt-7 inline-flex items-center justify-center gap-2 border-2 border-[#111] px-4 py-3 text-xs uppercase tracking-wider shadow-[4px_4px_0_#111] ${PRESS4} ${
          popular ? "bg-[#FFD43D] text-[#111]" : "bg-[#1B4FC4] text-white"
        }`}
      >
        Choose {p.name}
        <ArrowRight size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}

// ─── Footer column ───────────────────────────────────────────────────────────

interface FooterLink {
  label: string;
  onClick?: () => void;
  href?: string;
  wizard?: { family?: string; code?: string; planName?: string };
}

function FooterCol({ title, links }: { title: string; links: FooterLink[] }) {
  const { openWizard } = useWizard();
  const chip =
    "inline-block border border-white/20 bg-white/[0.03] px-3 py-1.5 text-[13px] font-semibold text-white/75 transition-all duration-150 hover:translate-x-[3px] hover:border-[#FFD43D] hover:text-[#FFD43D]";
  return (
    <nav aria-label={title}>
      <p className="display text-sm uppercase tracking-[0.18em] text-[#FFD43D]">{title}</p>
      <ul className="mt-4 space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            {l.href ? (
              <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={chip}>
                {l.label}
              </a>
            ) : l.wizard ? (
              <button onClick={() => openWizard(l.wizard)} className={chip}>
                {l.label}
              </button>
            ) : (
              <button onClick={l.onClick} className={chip}>
                {l.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
