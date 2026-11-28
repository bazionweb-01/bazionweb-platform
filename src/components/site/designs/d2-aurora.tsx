"use client";

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN 2 — "AURORA" · Dark premium glassmorphism. Deep-space navy, drifting
// aurora gradients (azure / cyan / violet), starfield + fine grid, glass cards
// with glow rings, gradient headlines and count-up stats. Linear/Raycast energy
// expressed in Sora + Inter.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  Activity, ArrowRight, ArrowUpRight, BadgeCheck, Check, ChevronRight, Clock, Eye,
  Lock, Mail, MapPin, Menu, MessageCircle, Phone, Quote, ShieldCheck, Smartphone,
  Sparkles, Star, Target, TrendingUp, X, Zap,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BazionLogo } from "@/components/shared/bits";
import { useCatalog } from "@/hooks/use-catalog";
import { useWizard, type WizardPreselect } from "@/components/site/wizard-v2";
import { sora, inter } from "./fonts";
import {
  BRAND, WHATSAPP_URL, formatKes,
  SERVICE_FAMILIES, TRUST_STATS, TRUST_BADGES, PROCESS_STEPS, WORK_CASES,
  TESTIMONIALS, FAQS, STORY,
  type CatalogOffering, type CatalogPlan,
} from "./data";

// ─── Palette ──────────────────────────────────────────────────────────────────

const AZURE = "#4F8DFD";
const CYAN = "#2FD8F5";
const VIOLET = "#7C5CFF";
const GREEN = "#3DDC97";
const GRAD_TEXT = "bg-gradient-to-r from-[#8FB7FF] via-[#2FD8F5] to-[#4F8DFD] bg-clip-text text-transparent";

// Deterministic starfield (same seed on server & client — no hydration drift).
const STARS = Array.from({ length: 26 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233 + 3.1) * 12543.1987;
  return {
    left: `${((a - Math.floor(a)) * 100).toFixed(2)}%`,
    top: `${((b - Math.floor(b)) * 100).toFixed(2)}%`,
    size: i % 4 === 0 ? 2 : 1,
    delay: `${(i % 7) * 0.7}s`,
    dur: `${3.4 + (i % 5) * 0.9}s`,
  };
});

const SECTORS = [
  "Retail & E-commerce", "Education", "Churches & Ministries", "NGOs & Non-Profits",
  "Hospitality", "Real Estate", "Healthcare", "Professional Services",
  "Logistics", "SMEs & Startups",
];

// ─── Primitives ───────────────────────────────────────────────────────────────

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return (
    <Reveal className="text-center">
      <span className="inline-flex items-center gap-2.5 rounded-full border border-[#4F8DFD]/25 bg-[#4F8DFD]/[0.08] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8FB7FF]">
        <span className="size-1.5 rounded-full bg-gradient-to-r from-[#4F8DFD] to-[#2FD8F5]" />
        {eyebrow}
      </span>
      <h2 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">{title}</h2>
      {sub ? <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-400 sm:text-base">{sub}</p> : null}
    </Reveal>
  );
}

// ─── Count-up (requestAnimationFrame, ease-out cubic) ─────────────────────────

function parseStatValue(v: string): { prefix: string; num: number; suffix: string; decimals: number } {
  const m = /^([<>]?)(\d+(?:\.\d+)?)(.*)$/.exec(v);
  if (!m) return { prefix: "", num: 0, suffix: v, decimals: 0 };
  return { prefix: m[1], num: parseFloat(m[2]), suffix: m[3], decimals: m[2].includes(".") ? 1 : 0 };
}

function useCountUp(target: number, active: boolean, duration = 1700) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      setValue(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target, duration]);
  return value;
}

function StatItem({ stat, index }: { stat: { value: string; label: string }; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const parsed = useMemo(() => parseStatValue(stat.value), [stat.value]);
  const n = useCountUp(parsed.num, inView);
  const cell =
    "border-white/[0.06] px-6 py-10 text-center sm:px-8" +
    (index < 2 ? " border-b md:border-b-0" : "") +
    (index === 1 ? " md:border-r" : index === 3 ? "" : " border-r");
  return (
    <Reveal delay={index * 0.07} className={cell}>
      <div ref={ref}>
        <p className="text-3xl font-bold tracking-tight sm:text-4xl">
          <span className={GRAD_TEXT}>
            {parsed.prefix}
            {n.toFixed(parsed.decimals)}
            {parsed.suffix}
          </span>
        </p>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">{stat.label}</p>
      </div>
    </Reveal>
  );
}

// ─── Buttons ──────────────────────────────────────────────────────────────────

function StartProjectButton({
  big, light, full, label = "Start your project", className,
}: { big?: boolean; light?: boolean; full?: boolean; label?: string; className?: string }) {
  const { openWizard } = useWizard();
  return (
    <button
      onClick={() => openWizard()}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-semibold transition-all duration-300 hover:-translate-y-0.5 ${
        big ? "px-8 py-4 text-sm" : "px-6 py-3 text-[13px]"
      } ${full ? "w-full" : ""} ${
        light
          ? "bg-white text-[#0A1228] shadow-[0_0_30px_-8px_rgba(255,255,255,0.5)] hover:shadow-[0_0_44px_-6px_rgba(255,255,255,0.65)]"
          : "bg-gradient-to-r from-[#4F8DFD] via-[#3FA0F9] to-[#2FD8F5] text-white shadow-[0_0_28px_-6px_rgba(79,141,253,0.65)] hover:shadow-[0_0_42px_-4px_rgba(47,216,245,0.55)]"
      } ${className ?? ""}`}
    >
      {/* hover sheen */}
      <span
        aria-hidden
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />
      <span className="relative">{label}</span>
      <ArrowRight size={15} className="relative transition-transform duration-300 group-hover:translate-x-1" />
    </button>
  );
}

function GhostButton({
  onClick, href, children, className,
}: { onClick?: () => void; href?: string; children: ReactNode; className?: string }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-[13px] font-semibold text-slate-200 backdrop-blur-xl transition-all duration-300 hover:border-[#2FD8F5]/50 hover:bg-white/[0.08] hover:text-white ${className ?? ""}`;
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

// ─── Design ───────────────────────────────────────────────────────────────────

export default function AuroraDesign() {
  const { offerings, plans } = useCatalog();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
      className={`${sora.variable} ${inter.variable} d2-aq flex min-h-screen flex-col bg-[#050B1E] text-slate-100 antialiased`}
    >
      {/* scoped typography + aurora keyframes */}
      <style>{`
        .d2-aq { font-family: var(--f-inter), ui-sans-serif, system-ui, sans-serif; }
        .d2-aq h1, .d2-aq h2, .d2-aq h3, .d2-aq .aq-display {
          font-family: var(--f-sora), var(--f-inter), ui-sans-serif, sans-serif;
        }
        .d2-aq ::selection { background: rgba(79, 141, 253, 0.35); }

        @keyframes aq-drift-a { 0%, 100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(70px, 46px, 0) scale(1.18); } }
        @keyframes aq-drift-b { 0%, 100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(-84px, 34px, 0) scale(0.9); } }
        @keyframes aq-drift-c { 0%, 100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(46px, -56px, 0) scale(1.14); } }
        .aq-blob-a { animation: aq-drift-a 26s ease-in-out infinite; will-change: transform; }
        .aq-blob-b { animation: aq-drift-b 32s ease-in-out infinite; will-change: transform; }
        .aq-blob-c { animation: aq-drift-c 38s ease-in-out infinite; will-change: transform; }

        @keyframes aq-twinkle { 0%, 100% { opacity: 0.1; } 50% { opacity: 0.85; } }
        .aq-star { animation: aq-twinkle 4s ease-in-out infinite; }

        @keyframes aq-marq { from { transform: translate3d(0,0,0); } to { transform: translate3d(-25%,0,0); } }
        @keyframes aq-marq-rev { from { transform: translate3d(-25%,0,0); } to { transform: translate3d(0,0,0); } }
        .aq-marq { animation: aq-marq 48s linear infinite; will-change: transform; }
        .aq-marq-rev { animation: aq-marq-rev 58s linear infinite; will-change: transform; }
        .aq-marq:hover, .aq-marq-rev:hover { animation-play-state: paused; }

        @keyframes aq-pulse { 0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(61,220,151,0.55); } 50% { opacity: 0.65; box-shadow: 0 0 0 5px rgba(61,220,151,0); } }
        .aq-pulse-dot { animation: aq-pulse 2.2s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .aq-blob-a, .aq-blob-b, .aq-blob-c, .aq-marq, .aq-marq-rev, .aq-star, .aq-pulse-dot { animation: none; }
        }
      `}</style>

      {/* ─── Header ──────────────────────────────────────────────────────────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-white/[0.07] bg-[#050B1E]/80 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <a href="#/" aria-label="Bazion Web home" className="shrink-0">
            <BazionLogo height={scrolled ? 40 : 46} tone="dark" className="transition-all duration-500" />
          </a>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
            {navItems.map((n) => (
              <button
                key={n.id}
                onClick={() => scrollToId(n.id)}
                className={`group relative py-2 text-[13px] font-semibold tracking-wide transition-colors ${
                  active === n.id ? "text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {n.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-gradient-to-r from-[#4F8DFD] to-[#2FD8F5] transition-transform duration-300 ${
                    active === n.id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[12px] font-semibold text-slate-300 transition-all hover:border-[#3DDC97]/40 hover:text-white md:inline-flex"
            >
              <MessageCircle size={14} className="text-[#3DDC97]" /> WhatsApp
            </a>
            <StartProjectButton label="Start Project" className="hidden sm:inline-flex" />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5 text-slate-200 transition-colors hover:bg-white/[0.08] lg:hidden"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden border-b border-white/[0.07] bg-[#050B1E]/95 backdrop-blur-xl lg:hidden"
            >
              <div className="flex flex-col gap-1 px-6 py-5">
                {navItems.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      scrollToId(n.id);
                      setMobileOpen(false);
                    }}
                    className={`rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                      active === n.id ? "bg-white/[0.06] text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {n.label}
                  </button>
                ))}
                <div className="mt-3 flex flex-col gap-2.5 border-t border-white/[0.07] pt-4">
                  <StartProjectButton full label="Start Project" />
                  <GhostButton href={WHATSAPP_URL} className="py-3">
                    <MessageCircle size={15} className="text-[#3DDC97]" /> Chat on WhatsApp
                  </GhostButton>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        {/* ─── Hero ────────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden px-4 pb-16 pt-32 sm:px-6 md:pt-40 lg:pb-24">
          {/* aurora backdrop */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div
              className="aq-blob-a absolute -left-40 -top-44 size-[580px] rounded-full opacity-40 blur-[110px]"
              style={{ background: "radial-gradient(circle at 32% 32%, #4F8DFD, transparent 66%)" }}
            />
            <div
              className="aq-blob-b absolute -right-44 top-1/4 size-[540px] rounded-full opacity-30 blur-[120px]"
              style={{ background: "radial-gradient(circle at 60% 40%, #7C5CFF, transparent 66%)" }}
            />
            <div
              className="aq-blob-c absolute -bottom-56 left-1/3 size-[560px] rounded-full opacity-[0.22] blur-[130px]"
              style={{ background: "radial-gradient(circle at 50% 50%, #2FD8F5, transparent 66%)" }}
            />
            {/* fine grid */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)",
                backgroundSize: "56px 56px",
                maskImage: "radial-gradient(ellipse 90% 72% at 50% 28%, black, transparent 78%)",
                WebkitMaskImage: "radial-gradient(ellipse 90% 72% at 50% 28%, black, transparent 78%)",
              }}
            />
            {/* stars */}
            {STARS.map((s, i) => (
              <span
                key={i}
                className="aq-star absolute rounded-full bg-slate-200"
                style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.dur }}
              />
            ))}
          </div>

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            {/* left — copy */}
            <div className="max-w-2xl">
              <Reveal>
                <span className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-2 pr-4 backdrop-blur-xl">
                  <span className="flex items-center gap-1.5 rounded-full bg-[#3DDC97]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#3DDC97]">
                    <span className="aq-pulse-dot size-1.5 rounded-full bg-[#3DDC97]" /> Live
                  </span>
                  <span className="text-xs font-medium text-slate-300">Web development · Hosting · Maintenance — Kenya</span>
                </span>
              </Reveal>

              <Reveal delay={0.08}>
                <h1 className="mt-7 text-[2.55rem] font-bold leading-[1.05] tracking-[-0.02em] text-white sm:text-6xl xl:text-[4.5rem]">
                  Premium websites,
                  <br />
                  built to{" "}
                  <span className="relative whitespace-nowrap">
                    <span className="bg-gradient-to-r from-[#4F8DFD] via-[#2FD8F5] to-[#7C5CFF] bg-clip-text text-transparent [filter:drop-shadow(0_0_22px_rgba(79,141,253,0.35))]">
                      outshine
                    </span>
                  </span>
                  <br />
                  the competition.
                </h1>
              </Reveal>

              <Reveal delay={0.16}>
                <p className="mt-7 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
                  Bazion Web designs, builds, hosts and maintains websites, online stores and custom
                  systems for Kenyan businesses — honest prices, M-Pesa-friendly, supported by people
                  who actually answer.
                </p>
              </Reveal>

              <Reveal delay={0.24} className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <StartProjectButton big />
                <GhostButton onClick={() => scrollToId("pricing")} className="py-4">
                  View packages &amp; prices
                  <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5" />
                </GhostButton>
              </Reveal>

              <Reveal delay={0.3}>
                <p className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                  <Sparkles size={15} className="shrink-0 text-[#2FD8F5]" />
                  <span>
                    Websites from <span className="font-semibold text-slate-200">{formatKes(29500)}</span> one-time
                  </span>
                  <span className="text-white/20">·</span>
                  <span>
                    Care plans from <span className="font-semibold text-slate-200">{formatKes(4500)}</span>/mo
                  </span>
                </p>
              </Reveal>

              <Reveal delay={0.36}>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Smartphone size={13} className="text-[#3DDC97]" /> M-Pesa accepted
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Activity size={13} className="text-[#2FD8F5]" /> 99.9% uptime SLA
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={13} className="text-[#8FB7FF]" /> Reply within 24h
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-[#3DDC97]" /> 14-day money-back
                  </span>
                </div>
              </Reveal>
            </div>

            {/* right — glass dashboard */}
            <Reveal delay={0.3} className="lg:pl-4">
              <HeroDashboard />
            </Reveal>
          </div>
        </section>

        {/* ─── Trust stats (count-up) ────────────────────────────────────────── */}
        <section className="border-y border-white/[0.06] bg-white/[0.02]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 md:grid-cols-4">
            {TRUST_STATS.map((s, i) => (
              <StatItem key={s.label} stat={s} index={i} />
            ))}
          </div>
        </section>

        {/* ─── Sectors marquee ───────────────────────────────────────────────── */}
        <section className="border-b border-white/[0.06] py-8">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
            Powering businesses across Kenya
          </p>
          <div className="relative mt-6 overflow-hidden">
            <div className="aq-marq flex w-max" style={{ animationDuration: "36s" }}>
              {[0, 1, 2, 3].map((copy) => (
                <div key={copy} aria-hidden={copy > 0} className="flex shrink-0 gap-3 pr-3">
                  {SECTORS.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-400"
                    >
                      <span className="size-1 rounded-full bg-[#2FD8F5]/70" />
                      {s}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Services overview ─────────────────────────────────────────────── */}
        <section id="services" className="scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="What we do"
              title={
                <>
                  Six crafts, one <span className={GRAD_TEXT}>orbit</span>
                </>
              }
              sub="Everything a business needs to win online — designed, built, hosted and cared for by one accountable team."
            />
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICE_FAMILIES.map((f, i) => (
                <Reveal key={f.id} delay={(i % 3) * 0.07} className="h-full">
                  <div className="group relative h-full overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] p-7 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-[#4F8DFD]/40 hover:bg-white/[0.05] hover:shadow-[0_24px_60px_-28px_rgba(79,141,253,0.45)]">
                    <div
                      aria-hidden
                      className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[#4F8DFD]/[0.12] opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <span className="relative grid size-12 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-[#4F8DFD]/20 to-[#2FD8F5]/[0.06] text-[#8FB7FF]">
                      <f.icon size={20} strokeWidth={1.7} />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-white">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.blurb}</p>
                    <p className="mt-4 text-sm font-semibold text-[#2FD8F5]">{f.fromLabel(offerings, plans)}</p>
                    <button
                      onClick={() => scrollToId("pricing")}
                      className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-500 transition-colors hover:text-[#8FB7FF]"
                    >
                      See packages <ChevronRight size={13} />
                    </button>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Pricing (single source of truth) ──────────────────────────────── */}
        <PricingSection offerings={offerings} plans={plans} />

        {/* ─── About: history, mission & vision ───────────────────────────────── */}
        <section id="about" className="relative scroll-mt-24 overflow-hidden px-4 py-24 sm:px-6 md:py-32">
          <div
            aria-hidden
            className="aq-blob-b pointer-events-none absolute -right-48 top-24 size-[460px] rounded-full opacity-[0.16] blur-[130px]"
            style={{ background: "radial-gradient(circle at 50% 50%, #7C5CFF, transparent 66%)" }}
          />
          <div className="relative mx-auto max-w-7xl">
            <SectionHead
              eyebrow={`Since ${STORY.founded} — Nairobi, Kenya`}
              title={
                <>
                  Our History, Mission <span className="bg-gradient-to-r from-[#2FD8F5] to-[#7C5CFF] bg-clip-text text-transparent">&amp;</span> Vision
                </>
              }
              sub={STORY.history}
            />
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              <Reveal delay={0.05} className="h-full">
                <div className="group h-full rounded-2xl border border-white/[0.08] bg-white/[0.03] p-9 backdrop-blur-xl transition-all duration-300 hover:border-[#4F8DFD]/40">
                  <div className="flex items-center gap-4">
                    <span className="grid size-11 place-items-center rounded-xl border border-[#4F8DFD]/30 bg-[#4F8DFD]/10 text-[#8FB7FF]">
                      <Target size={19} strokeWidth={1.8} />
                    </span>
                    <h3 className="text-2xl font-semibold tracking-tight text-white">Mission</h3>
                  </div>
                  <span className="mt-5 block h-px w-12 bg-gradient-to-r from-[#4F8DFD] to-transparent" />
                  <p className="mt-4 leading-relaxed text-slate-400">{STORY.mission}</p>
                </div>
              </Reveal>
              <Reveal delay={0.12} className="h-full">
                <div className="group h-full rounded-2xl border border-white/[0.08] bg-white/[0.03] p-9 backdrop-blur-xl transition-all duration-300 hover:border-[#7C5CFF]/40">
                  <div className="flex items-center gap-4">
                    <span className="grid size-11 place-items-center rounded-xl border border-[#7C5CFF]/30 bg-[#7C5CFF]/10 text-[#B9A5FF]">
                      <Eye size={19} strokeWidth={1.8} />
                    </span>
                    <h3 className="text-2xl font-semibold tracking-tight text-white">Vision</h3>
                  </div>
                  <span className="mt-5 block h-px w-12 bg-gradient-to-r from-[#7C5CFF] to-transparent" />
                  <p className="mt-4 leading-relaxed text-slate-400">{STORY.vision}</p>
                </div>
              </Reveal>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STORY.values.map((v, i) => (
                <Reveal key={v.title} delay={i * 0.06} className="h-full">
                  <div className="group h-full rounded-2xl border border-white/[0.08] bg-white/[0.03] p-7 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#2FD8F5]/35 hover:bg-white/[0.05]">
                    <p className="bg-gradient-to-r from-[#4F8DFD] to-[#2FD8F5] bg-clip-text text-2xl font-bold text-transparent">
                      0{i + 1}
                    </p>
                    <h4 className="mt-3 text-[15px] font-semibold tracking-tight text-white">{v.title}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{v.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Process ───────────────────────────────────────────────────────── */}
        <section className="px-4 py-24 sm:px-6 md:py-28">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="How it works"
              title={
                <>
                  From first click to <span className={GRAD_TEXT}>launch day</span>
                </>
              }
              sub="A calm, transparent process — you always know what happens next and what it costs."
            />
            <div className="relative mt-16">
              <div
                aria-hidden
                className="absolute bottom-8 left-6 top-2 w-px bg-gradient-to-b from-[#4F8DFD]/60 via-[#7C5CFF]/40 to-transparent lg:hidden"
              />
              <div
                aria-hidden
                className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px bg-gradient-to-r from-[#4F8DFD]/10 via-[#4F8DFD]/70 to-[#7C5CFF]/25 lg:block"
              />
              <div className="grid gap-12 sm:gap-10 lg:grid-cols-4">
                {PROCESS_STEPS.map((s, i) => (
                  <Reveal key={s.n} delay={i * 0.09} className="relative flex gap-5 lg:flex-col lg:items-center lg:text-center">
                    <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full border border-[#4F8DFD]/40 bg-[#0E1730] text-sm font-bold text-[#8FB7FF] shadow-[0_0_28px_-4px_rgba(79,141,253,0.55)]">
                      {s.n}
                    </span>
                    <div className="lg:mt-1">
                      <span className="inline-flex items-center rounded-full border border-[#2FD8F5]/20 bg-[#2FD8F5]/[0.07] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2FD8F5]">
                        {s.duration}
                      </span>
                      <h3 className="mt-3 text-lg font-semibold tracking-tight text-white">{s.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal className="mt-14 text-center">
              <StartProjectButton label="Start step 1 now" />
            </Reveal>
          </div>
        </section>

        {/* ─── Work ──────────────────────────────────────────────────────────── */}
        <section id="work" className="scroll-mt-24 border-y border-white/[0.06] bg-[#0A1228]/60 px-4 py-24 sm:px-6 md:py-32">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="Selected work"
              title={
                <>
                  Results our clients can <span className={GRAD_TEXT}>measure</span>
                </>
              }
              sub="Real sectors, real problems, real numbers — a sample of what we ship and what it changed."
            />
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              {WORK_CASES.map((w, i) => (
                <Reveal key={w.client} delay={(i % 2) * 0.08} className="h-full">
                  <article className="group flex h-full flex-col rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-[#4F8DFD]/40 hover:shadow-[0_24px_60px_-28px_rgba(79,141,253,0.45)]">
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                          <span className="size-1 rounded-full bg-[#2FD8F5]/80" />
                          {w.sector} · {w.service}
                        </p>
                        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">{w.client}</h3>
                      </div>
                      <div className="shrink-0 rounded-xl border border-[#4F8DFD]/25 bg-gradient-to-b from-[#4F8DFD]/[0.1] to-transparent px-4 py-2.5 text-center">
                        <p className="bg-gradient-to-r from-[#8FB7FF] via-[#2FD8F5] to-[#4F8DFD] bg-clip-text text-2xl font-bold text-transparent">
                          {w.metric}
                        </p>
                        <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide text-slate-500">{w.metricLabel}</p>
                      </div>
                    </div>
                    <p className="mt-6 text-sm italic leading-relaxed text-slate-500">“{w.problem}”</p>
                    <p className="mt-3 flex items-start gap-2.5 text-sm leading-relaxed text-slate-200">
                      <Check size={15} className="mt-0.5 shrink-0 text-[#3DDC97]" /> {w.result}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Testimonials (dual marquee) ────────────────────────────────────── */}
        <section className="relative overflow-hidden px-4 py-24 sm:px-6 md:py-32">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="Kind words"
              title={
                <>
                  Clients who <span className={GRAD_TEXT}>stayed</span>
                </>
              }
              sub="Churches, universities, retailers and NGOs — the pattern is the same: honest quotes, fast builds, support that answers."
            />
            <div className="relative mt-14 space-y-6">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#050B1E] to-transparent sm:w-28"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#050B1E] to-transparent sm:w-28"
              />
              <TestimonialRow items={TESTIMONIALS.slice(0, 3)} />
              <TestimonialRow items={TESTIMONIALS.slice(3, 6)} reverse />
            </div>
          </div>
        </section>

        {/* ─── FAQ ───────────────────────────────────────────────────────────── */}
        <section id="faq" className="scroll-mt-24 px-4 py-24 sm:px-6 md:py-28">
          <div className="mx-auto max-w-3xl">
            <SectionHead
              eyebrow="Good questions"
              title={
                <>
                  Frequently <span className={GRAD_TEXT}>asked</span>
                </>
              }
            />
            <Reveal delay={0.1} className="mt-10">
              <Accordion
                type="single"
                collapsible
                className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] px-6 backdrop-blur-xl sm:px-8"
              >
                {FAQS.map((f, i) => (
                  <AccordionItem key={i} value={`aq-faq-${i}`} className="border-b border-white/[0.07] last:border-b-0">
                    <AccordionTrigger className="py-5 text-left text-[15px] font-semibold text-slate-100 transition-colors hover:text-[#8FB7FF] hover:no-underline data-[state=open]:text-[#2FD8F5]">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-relaxed text-slate-400">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          </div>
        </section>

        {/* ─── CTA band ─────────────────────────────────────────────────────── */}
        <section className="px-4 py-24 sm:px-6">
          <Reveal className="mx-auto max-w-6xl">
            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#0A1228] px-6 py-16 text-center sm:px-12 md:py-24">
              <div aria-hidden className="pointer-events-none absolute inset-0">
                <div
                  className="aq-blob-a absolute -left-24 -top-28 size-[380px] rounded-full opacity-35 blur-[100px]"
                  style={{ background: "radial-gradient(circle at 40% 40%, #4F8DFD, transparent 66%)" }}
                />
                <div
                  className="aq-blob-b absolute -bottom-32 -right-20 size-[380px] rounded-full opacity-30 blur-[100px]"
                  style={{ background: "radial-gradient(circle at 60% 40%, #7C5CFF, transparent 66%)" }}
                />
                <div
                  className="aq-blob-c absolute -bottom-24 left-1/4 size-[300px] rounded-full opacity-25 blur-[110px]"
                  style={{ background: "radial-gradient(circle at 50% 50%, #2FD8F5, transparent 66%)" }}
                />
              </div>
              <div className="relative">
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-400">Build · Host n Grow</p>
                <h2 className="mx-auto mt-5 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                  Ready to make your competitors{" "}
                  <span className="bg-gradient-to-r from-[#4F8DFD] via-[#2FD8F5] to-[#7C5CFF] bg-clip-text text-transparent">
                    nervous
                  </span>
                  ?
                </h2>
                <p className="mx-auto mt-5 max-w-xl leading-relaxed text-slate-400">
                  Configure your project in five minutes and see the full price before you talk to anyone.
                  Pay with M-Pesa, launch with confidence.
                </p>
                <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                  <StartProjectButton light big />
                  <GhostButton href={WHATSAPP_URL} className="py-4">
                    <MessageCircle size={16} className="text-[#3DDC97]" /> Chat on WhatsApp
                  </GhostButton>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ─── Contact ──────────────────────────────────────────────────────── */}
        <section id="contact" className="scroll-mt-24 px-4 py-24 sm:px-6 md:py-28">
          <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
            <Reveal className="h-full">
              <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8 backdrop-blur-xl">
                <h3 className="text-xl font-semibold tracking-tight text-white">Talk to a human</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  Prefer email or a quick call? We reply to every message within 24 hours — usually much faster.
                </p>
                <div className="mt-7 space-y-4">
                  <a href={`mailto:${BRAND.email}`} className="group flex items-center gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-[#4F8DFD] transition-colors group-hover:border-[#4F8DFD]/50">
                      <Mail size={16} />
                    </span>
                    <span className="text-sm text-slate-300 transition-colors group-hover:text-white">{BRAND.email}</span>
                  </a>
                  <a href={`tel:${BRAND.phone.replace(/\s/g, "")}`} className="group flex items-center gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-[#2FD8F5] transition-colors group-hover:border-[#2FD8F5]/50">
                      <Phone size={16} />
                    </span>
                    <span className="text-sm text-slate-300 transition-colors group-hover:text-white">{BRAND.phone}</span>
                  </a>
                  <div className="flex items-center gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-[#7C5CFF]">
                      <MapPin size={16} />
                    </span>
                    <span className="text-sm text-slate-300">{BRAND.location}</span>
                  </div>
                  <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="group flex items-center gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-[#3DDC97] transition-colors group-hover:border-[#3DDC97]/50">
                      <MessageCircle size={16} />
                    </span>
                    <span className="text-sm text-slate-300 transition-colors group-hover:text-white">Chat on WhatsApp</span>
                  </a>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="h-full lg:col-span-2">
              <div className="relative h-full overflow-hidden rounded-2xl border border-[#4F8DFD]/25 bg-gradient-to-br from-[#4F8DFD]/[0.08] via-white/[0.03] to-[#7C5CFF]/[0.06] p-8 backdrop-blur-xl sm:p-10">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[#4F8DFD]/[0.15] blur-3xl"
                />
                <div className="relative flex flex-wrap items-start justify-between gap-8">
                  <div className="max-w-md">
                    <h3 className="text-2xl font-semibold tracking-tight text-white">Start configuring right now</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      The project builder shows real prices as you go — most people finish in under five minutes.
                      No sales calls, no obligation.
                    </p>
                    <div className="mt-7">
                      <StartProjectButton />
                    </div>
                  </div>
                  <ul className="grid min-w-[240px] gap-2.5">
                    {TRUST_BADGES.map((b) => (
                      <li key={b} className="flex items-center gap-2.5 text-sm text-slate-300">
                        <BadgeCheck size={16} className="shrink-0 text-[#3DDC97]" /> {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ─── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="mt-auto border-t border-white/[0.06] bg-[#03060F] px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1.2fr]">
            <div>
              <BazionLogo height={52} tone="dark" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">
                Honest web development, hosting and maintenance for Kenyan businesses — since {STORY.founded}.
              </p>
              <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                <Lock size={12} /> Client portal ·{" "}
                <a href="#/login" className="underline-offset-2 transition-colors hover:text-white hover:underline">
                  Log in
                </a>
              </div>
            </div>
            <FooterCol
              title="Services"
              links={SERVICE_FAMILIES.slice(0, 5).map((f) => ({ label: f.title, onClick: () => scrollToId("pricing") }))}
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
            <FooterCol
              title="Contact"
              links={[
                { label: BRAND.email, href: `mailto:${BRAND.email}` },
                { label: BRAND.phone, href: `tel:${BRAND.phone.replace(/\s/g, "")}` },
                { label: BRAND.location },
                { label: "Chat on WhatsApp", href: WHATSAPP_URL },
              ]}
            />
          </div>
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-7 text-xs text-slate-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {BRAND.name}. {BRAND.motto}.
            </p>
            <p className="inline-flex items-center gap-1.5">
              <TrendingUp size={12} className="text-[#3DDC97]" /> Built in Nairobi, hosted in the cloud, paid with M-Pesa.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Pricing section (tabbed, single source of truth) ─────────────────────────

function PricingSection({ offerings, plans }: { offerings: CatalogOffering[]; plans: CatalogPlan[] }) {
  const { openWizard } = useWizard();
  const tabs = [
    { id: "websites", label: "Websites", family: "WEBSITE" },
    { id: "ecommerce", label: "E-commerce", family: "ECOMMERCE" },
    { id: "systems", label: "Custom Systems", family: "CUSTOM_SYSTEM" },
    { id: "hosting", label: "Hosting", family: "HOSTING" },
    { id: "care", label: "Care & Maintenance", family: "CARE" },
  ];
  const [tab, setTab] = useState(tabs[0].id);
  const current = tabs.find((t) => t.id === tab)!;
  const isPlans = current.family === "HOSTING" || current.family === "CARE";
  const list = useMemo(
    () => (isPlans ? plans.filter((p) => p.family === current.family) : offerings.filter((o) => o.family === current.family)),
    [isPlans, current.family, offerings, plans]
  );
  const cols =
    list.length === 3
      ? "md:grid-cols-3"
      : list.length >= 6
        ? "sm:grid-cols-2 lg:grid-cols-3"
        : "md:grid-cols-2 xl:grid-cols-4";

  return (
    <section id="pricing" className="scroll-mt-24 border-y border-white/[0.06] bg-[#0A1228]/60 px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          eyebrow="Real prices, no games"
          title={
            <>
              Packages &amp; <span className={GRAD_TEXT}>pricing</span>
            </>
          }
          sub="Every price below is final — the same numbers you will see in the project builder. One-time builds, monthly plans and KES throughout."
        />

        {/* glass tab bar */}
        <Reveal delay={0.08} className="mt-10">
          <div className="flex flex-wrap justify-center gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 backdrop-blur-xl">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-colors sm:px-5 ${
                  tab === t.id ? "text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab === t.id && (
                  <motion.span
                    layoutId="aq-pricing-tab"
                    transition={{ type: "spring", bounce: 0.22, duration: 0.55 }}
                    className="absolute inset-0 rounded-xl border border-[#4F8DFD]/50 bg-gradient-to-r from-[#4F8DFD]/25 to-[#2FD8F5]/10 shadow-[0_0_24px_-8px_rgba(79,141,253,0.6)]"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>
        </Reveal>

        {/* cards */}
        <div className={`mt-12 grid gap-6 ${cols}`}>
          {list.map((item, i) => (
            <Reveal key={item.name} delay={i * 0.06} className="h-full">
              <PriceCard item={item} isPlan={isPlans} />
            </Reveal>
          ))}
        </div>

        {/* add-on teaser */}
        <Reveal className="mt-12">
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] p-7 backdrop-blur-xl">
            <div
              aria-hidden
              className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full bg-[#7C5CFF]/[0.14] blur-3xl"
            />
            <div className="relative flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
              <div>
                <p className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-white">
                  <Sparkles size={15} className="text-[#2FD8F5]" /> Plus 40+ add-ons in the project builder
                </p>
                <p className="mt-1.5 text-sm text-slate-400">
                  Domains from {formatKes(1500)}/yr · SEO from {formatKes(4500)} · M-Pesa integration {formatKes(18500)} · Logo &amp; brand {formatKes(12000)}
                </p>
              </div>
              <GhostButton
                onClick={() => openWizard({ family: "ADDON" })}
                className="shrink-0 border-[#2FD8F5]/40 text-[#8FE3F8] hover:border-[#2FD8F5]/70"
              >
                Explore add-ons <ArrowRight size={14} />
              </GhostButton>
            </div>
          </div>
        </Reveal>

        {/* trust row */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs text-slate-500">
          {TRUST_BADGES.map((b) => (
            <span key={b} className="inline-flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-[#3DDC97]" /> {b}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Price card (offering or plan) ─────────────────────────────────────────────

function PriceCard({ item, isPlan }: { item: CatalogOffering | CatalogPlan; isPlan: boolean }) {
  const { openWizard } = useWizard();

  if (isPlan) {
    const p = item as CatalogPlan;
    const popular = p.tier === "GROWTH";
    const features = [
      `P1 response in ${p.p1ResponseMinutes} min`,
      `Backups kept ${p.maxBackupRetention} days`,
      p.hasMaintenance ? "Maintenance included" : "Self-managed",
      p.hasSecurityMgmt ? "Security management" : "Firewall & SSL",
      p.hasPerformanceOpt ? "Performance optimization" : null,
      p.hasUnlimitedUpdates ? "Unlimited content updates" : null,
    ].filter((x): x is string => Boolean(x));
    return (
      <div
        className={`relative flex h-full flex-col rounded-2xl border p-7 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 lg:p-8 ${
          popular
            ? "border-[#4F8DFD]/50 bg-gradient-to-b from-[#4F8DFD]/[0.1] to-white/[0.03] shadow-[0_0_60px_-18px_rgba(79,141,253,0.55)] lg:scale-[1.02]"
            : "border-white/[0.09] bg-white/[0.03] hover:border-[#4F8DFD]/40 hover:shadow-[0_24px_60px_-28px_rgba(79,141,253,0.45)]"
        }`}
      >
        {popular && <PopularBadge />}
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold tracking-tight text-white">{p.name}</h3>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#3DDC97]/25 bg-[#3DDC97]/[0.08] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#3DDC97]">
            <Activity size={11} /> {p.uptimeSla}
          </span>
        </div>
        <p className="mt-4">
          <span className={GRAD_TEXT + " text-3xl font-bold tracking-tight"}>{formatKes(p.priceMonthlyKes)}</span>
          <span className="text-sm text-slate-500">/month</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">
          or {formatKes(p.priceAnnualKes)}/year — <span className="font-semibold text-slate-300">2 months free</span>
        </p>
        <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-300">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2.5">
              <Check size={14} className="mt-1 shrink-0 text-[#3DDC97]" /> {f}
            </li>
          ))}
        </ul>
        <ChooseButton popular={popular} onClick={() => openWizard({ family: p.family, planName: p.name })} label={`Choose ${p.name}`} />
      </div>
    );
  }

  const o = item as CatalogOffering;
  const popular = Boolean(o.popular);
  return (
    <div
      className={`relative flex h-full flex-col rounded-2xl border p-7 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 lg:p-8 ${
        popular
          ? "border-[#4F8DFD]/50 bg-gradient-to-b from-[#4F8DFD]/[0.1] to-white/[0.03] shadow-[0_0_60px_-18px_rgba(79,141,253,0.55)] lg:scale-[1.02]"
          : "border-white/[0.09] bg-white/[0.03] hover:border-[#4F8DFD]/40 hover:shadow-[0_24px_60px_-28px_rgba(79,141,253,0.45)]"
      }`}
    >
      {popular && <PopularBadge />}
      <h3 className="text-lg font-semibold tracking-tight text-white">{o.name}</h3>
      <p className="mt-1 text-xs text-slate-500">{o.tagline}</p>
      <p className="mt-4">
        {o.billingPeriod === "quote" ? (
          <span className={GRAD_TEXT + " text-2xl font-bold tracking-tight"}>Custom quote</span>
        ) : (
          <>
            <span className={GRAD_TEXT + " text-3xl font-bold tracking-tight"}>
              {o.priceKes === 0 ? "Free" : formatKes(o.priceKes!)}
            </span>
            <span className="text-sm text-slate-500">{o.billingPeriod === "one-time" ? " one-time" : `/${o.billingPeriod}`}</span>
          </>
        )}
      </p>
      <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-300">
        {o.features.slice(0, 7).map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <Check size={14} className="mt-1 shrink-0 text-[#3DDC97]" /> {f}
          </li>
        ))}
      </ul>
      <ChooseButton
        popular={popular}
        onClick={() => openWizard({ family: o.family, code: o.code })}
        label={o.billingPeriod === "quote" ? "Request fixed quote" : `Choose ${o.name.split(" ")[0]}`}
      />
    </div>
  );
}

function PopularBadge() {
  return (
    <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#4F8DFD] to-[#2FD8F5] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_0_24px_-4px_rgba(79,141,253,0.8)]">
      <Sparkles size={11} /> Most popular
    </span>
  );
}

function ChooseButton({ popular, onClick, label }: { popular: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`group relative mt-7 inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.1em] transition-all duration-300 ${
        popular
          ? "bg-gradient-to-r from-[#4F8DFD] to-[#2FD8F5] text-white shadow-[0_0_26px_-8px_rgba(79,141,253,0.7)] hover:shadow-[0_0_36px_-6px_rgba(47,216,245,0.6)]"
          : "border border-white/15 bg-white/[0.04] text-slate-200 hover:border-[#4F8DFD]/50 hover:text-white"
      }`}
    >
      <span className="relative">{label}</span>
      <ArrowRight size={14} className="relative transition-transform duration-300 group-hover:translate-x-1" />
    </button>
  );
}

// ─── Hero glass dashboard mockup ──────────────────────────────────────────────

function HeroDashboard() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      {/* halo glow */}
      <div
        aria-hidden
        className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-[#4F8DFD]/20 via-[#7C5CFF]/10 to-[#2FD8F5]/20 blur-2xl"
      />
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A1228]/85 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.95)] backdrop-blur-xl"
      >
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.03] px-4 py-3">
          <span className="size-2.5 rounded-full bg-[#FF5F57]/80" />
          <span className="size-2.5 rounded-full bg-[#FEBC2E]/80" />
          <span className="size-2.5 rounded-full bg-[#28C840]/80" />
          <span className="ml-3 flex-1 rounded-md bg-[#050B1E]/80 px-3 py-1 text-[10px] text-slate-400">
            app.bazionweb.com
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3DDC97]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#3DDC97]">
            <span className="aq-pulse-dot size-1.5 rounded-full bg-[#3DDC97]" /> Live
          </span>
        </div>

        <div className="grid grid-cols-[48px_1fr] sm:grid-cols-[56px_1fr]">
          {/* mini sidebar */}
          <div className="flex flex-col items-center gap-3.5 border-r border-white/[0.06] py-4">
            <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-[#4F8DFD] to-[#7C5CFF] text-[13px] font-bold text-white">
              B
            </span>
            <span className="grid size-8 place-items-center rounded-lg border border-[#4F8DFD]/40 bg-[#4F8DFD]/10 text-[#8FB7FF] shadow-[0_0_18px_-6px_rgba(79,141,253,0.8)]">
              <Activity size={14} />
            </span>
            <span className="grid size-8 place-items-center rounded-lg text-slate-600">
              <TrendingUp size={14} />
            </span>
            <span className="grid size-8 place-items-center rounded-lg text-slate-600">
              <Smartphone size={14} />
            </span>
            <span className="grid size-8 place-items-center rounded-lg text-slate-600">
              <ShieldCheck size={14} />
            </span>
          </div>

          {/* main panel */}
          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-white">Overview</p>
              <p className="text-[10px] text-slate-500">Last 30 days</p>
            </div>
            {/* stat cards */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { label: "Revenue", value: "KES 1.24M", delta: "+18%" },
                { label: "Orders", value: "3,412", delta: "+12%" },
                { label: "Uptime", value: "99.99%", delta: "SLA" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5 sm:p-3">
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">{s.label}</p>
                  <p className="mt-1 text-[13px] font-bold text-white sm:text-sm">{s.value}</p>
                  <p className="mt-0.5 text-[9px] font-semibold text-[#3DDC97]">{s.delta}</p>
                </div>
              ))}
            </div>
            {/* chart card */}
            <div className="mt-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 sm:p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-slate-300">M-Pesa payments</p>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#2FD8F5]">
                  <Zap size={10} /> STK Push
                </span>
              </div>
              <svg viewBox="0 0 320 96" className="mt-2 h-24 w-full" preserveAspectRatio="none" aria-hidden>
                <defs>
                  <linearGradient id="aq-chart-line" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0%" stopColor="#4F8DFD" />
                    <stop offset="55%" stopColor="#2FD8F5" />
                    <stop offset="100%" stopColor="#7C5CFF" />
                  </linearGradient>
                  <linearGradient id="aq-chart-area" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#4F8DFD" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#4F8DFD" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[24, 48, 72].map((y) => (
                  <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
                ))}
                <motion.path
                  d="M0 78 C22 70 34 76 52 62 C72 46 90 70 110 58 C130 46 148 58 168 42 C188 26 206 50 228 36 C250 22 268 34 290 18 L318 10"
                  fill="none"
                  stroke="url(#aq-chart-line)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2.2, delay: 0.5, ease: "easeInOut" }}
                />
                <motion.path
                  d="M0 78 C22 70 34 76 52 62 C72 46 90 70 110 58 C130 46 148 58 168 42 C188 26 206 50 228 36 C250 22 268 34 290 18 L318 10 L318 96 L0 96 Z"
                  fill="url(#aq-chart-area)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.2, delay: 1.6 }}
                />
                <circle cx="318" cy="10" r="3.5" fill="#2FD8F5" />
                <circle cx="318" cy="10" r="7" fill="none" stroke="#2FD8F5" strokeOpacity="0.4" />
              </svg>
            </div>
          </div>
        </div>
      </motion.div>

      {/* floating glow chips */}
      <motion.div
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
        className="absolute -right-2 -top-6 hidden items-center gap-2.5 rounded-full border border-white/10 bg-[#0E1730]/90 py-2 pl-2.5 pr-4 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:flex"
      >
        <span className="grid size-8 place-items-center rounded-full bg-[#3DDC97]/15 text-[#3DDC97]">
          <Smartphone size={15} />
        </span>
        <span className="text-xs font-semibold text-white">M-Pesa STK checkout</span>
      </motion.div>
      <motion.div
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
        className="absolute -bottom-6 -left-3 hidden items-center gap-2.5 rounded-full border border-white/10 bg-[#0E1730]/90 py-2 pl-2.5 pr-4 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:flex"
      >
        <span className="grid size-8 place-items-center rounded-full bg-[#4F8DFD]/15 text-[#8FB7FF]">
          <Activity size={15} />
        </span>
        <span className="text-xs font-semibold text-white">99.9% uptime SLA</span>
      </motion.div>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
        className="absolute -bottom-4 right-6 hidden items-center gap-2 rounded-full border border-[#3DDC97]/25 bg-[#0E1730]/90 px-3.5 py-1.5 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl lg:flex"
      >
        <TrendingUp size={13} className="text-[#3DDC97]" />
        <span className="text-[11px] font-semibold text-slate-200">+68% orders in 90 days</span>
      </motion.div>
    </div>
  );
}

// ─── Testimonials (dual counter-scrolling marquee rows) ────────────────────────

type Testimonial = (typeof TESTIMONIALS)[number];

function TestimonialRow({ items, reverse }: { items: Testimonial[]; reverse?: boolean }) {
  return (
    <div className="overflow-hidden">
      <div className={`flex w-max ${reverse ? "aq-marq-rev" : "aq-marq"}`}>
        {[0, 1, 2, 3].map((copy) => (
          <div key={copy} aria-hidden={copy > 0} className="flex shrink-0 gap-6 pr-6">
            {items.map((t) => (
              <TestimonialCard key={t.name} t={t} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <figure className="flex h-full w-[300px] flex-col rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl transition-colors duration-300 hover:border-[#4F8DFD]/35 sm:w-[360px]">
      <div className="flex items-center justify-between">
        <Quote size={17} className="text-[#4F8DFD]/70" />
        <span className="flex gap-0.5" aria-label="5 out of 5 stars">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={10} className="text-[#2FD8F5]" fill="currentColor" />
          ))}
        </span>
      </div>
      <blockquote className="mt-4 flex-1 text-[13.5px] leading-relaxed text-slate-300">“{t.quote}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-white/[0.07] pt-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#4F8DFD] to-[#7C5CFF] text-[11px] font-bold text-white">
          {t.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-white">{t.name}</p>
          <p className="truncate text-[11px] text-slate-500">
            {t.role} · {t.org}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

// ─── Footer column ────────────────────────────────────────────────────────────

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; onClick?: () => void; href?: string; wizard?: WizardPreselect }[];
}) {
  const { openWizard } = useWizard();
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            {l.href ? (
              <a
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="text-sm text-slate-500 transition-colors hover:text-white"
              >
                {l.label}
              </a>
            ) : l.wizard ? (
              <button onClick={() => openWizard(l.wizard)} className="text-sm text-slate-500 transition-colors hover:text-white">
                {l.label}
              </button>
            ) : (
              <button onClick={l.onClick} className="text-left text-sm text-slate-500 transition-colors hover:text-white">
                {l.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
