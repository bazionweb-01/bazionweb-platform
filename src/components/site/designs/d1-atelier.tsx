"use client";

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN 1 — "ATELIER" · Editorial serif (Playfair Display — the font the owner
// picked from the reference screenshot). Ivory & white, hairline rules, royal
// blue accents, refined reveals. Classic hospitality-grade elegance.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, ChevronRight, Menu, X, Quote, Check, ShieldCheck,
  Smartphone, Clock, MessageCircle, Mail, Phone, MapPin, Lock, Sparkles, TrendingUp,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BazionLogo } from "@/components/shared/bits";
import { useCatalog } from "@/hooks/use-catalog";
import { useWizard } from "@/components/site/wizard-v2";
import { playfair, sourceSans } from "./fonts";
import {
  BRAND, WHATSAPP_URL, formatKes, priceLabel, familyFromPrice,
  SERVICE_FAMILIES, TRUST_STATS, TRUST_BADGES, PROCESS_STEPS, WORK_CASES,
  TESTIMONIALS, FAQS, STORY,
  type CatalogOffering, type CatalogPlan,
} from "./data";

const serif = "[font-family:var(--f-playfair)]";
const sans = "[font-family:var(--f-source)]";

const ROYAL = "#1B4FC4";
const RED = "#B23A2E";

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.75, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function DiamondRule({ className }: { className?: string }) {
  return (
    <span className={className ?? "flex items-center justify-center gap-3"} aria-hidden>
      <span className="h-px w-12 bg-[#DCD6C8]" />
      <span className="block size-1.5 rotate-45" style={{ background: ROYAL }} />
      <span className="h-px w-12 bg-[#DCD6C8]" />
    </span>
  );
}

// ─── Design ───────────────────────────────────────────────────────────────────

export default function AtelierDesign() {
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
      className={`${playfair.variable} ${sourceSans.variable} d1-serif flex min-h-screen flex-col bg-[#FDFCF9] text-[#1B1B28] antialiased`}
    >
      {/* scoped typography: serif display + humanist sans body */}
      <style>{`
        .d1-serif { font-family: var(--f-source), ui-sans-serif, system-ui, sans-serif; }
        .d1-serif h1, .d1-serif h2, .d1-serif h3, .d1-serif .serif {
          font-family: var(--f-playfair), Georgia, 'Times New Roman', serif;
        }
      `}</style>
      {/* ─── Header ──────────────────────────────────────────────────────────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-[#EAE5D9] bg-[#FDFCF9]/92 shadow-[0_10px_40px_-20px_rgba(27,31,40,0.25)] backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <a href="#/" aria-label="Bazion Web home" className="shrink-0">
            <BazionLogo height={scrolled ? 44 : 52} tone="light" className="transition-all duration-500" />
          </a>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
            {navItems.map((n) => (
              <button
                key={n.id}
                onClick={() => scrollToId(n.id)}
                className={`group relative py-2 text-[13px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  active === n.id ? "text-[#1B1B28]" : "text-[#8A8578] hover:text-[#1B1B28]"
                }`}
              >
                {n.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left transition-transform duration-300 ${
                    active === n.id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                  style={{ background: ROYAL }}
                />
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 text-[13px] font-semibold text-[#8A8578] transition-colors hover:text-[#1B1B28] md:inline-flex"
            >
              <MessageCircle size={15} className="text-emerald-600" /> WhatsApp
            </a>
            <WizardButton big className="hidden sm:inline-flex" />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
              className="rounded-md p-2 text-[#1B1B28] lg:hidden"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="border-t border-[#EAE5D9] bg-[#FDFCF9] px-6 py-5 lg:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((n) => (
                <button
                  key={n.id}
                  onClick={() => { scrollToId(n.id); setMobileOpen(false); }}
                  className="py-2.5 text-left text-sm font-semibold uppercase tracking-[0.14em] text-[#5C584E]"
                >
                  {n.label}
                </button>
              ))}
              <div className="mt-3 flex flex-col gap-2">
                <WizardButton full />
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-emerald-700">
                  <MessageCircle size={15} /> Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ─── Hero ────────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden px-4 pb-10 pt-36 sm:px-6 md:pt-44">
          {/* faint ornament */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 top-10 size-[480px] rounded-full bg-[#1B4FC4]/[0.05] blur-3xl" />
            <div className="absolute -right-40 top-40 size-[480px] rounded-full bg-[#B23A2E]/[0.04] blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-4xl text-center">
            <Reveal>
              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#8A8578]">
                Web development · hosting · maintenance — Kenya
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-5 text-[2.6rem] font-bold leading-[1.08] tracking-tight text-[#16161F] sm:text-6xl md:text-7xl">
                We build the web
                <br />
                your business{" "}
                <em className="relative whitespace-nowrap not-italic">
                  <span className="italic" style={{ color: ROYAL }}>grows</span>
                  <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none" aria-hidden>
                    <motion.path
                      d="M3 9C60 3 140 3 197 8"
                      stroke={RED}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.9, delay: 0.7, ease: "easeOut" }}
                    />
                  </svg>
                </em>{" "}
                on.
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-[#5C584E] sm:text-lg">
                Websites, online stores and custom systems — designed with care, priced
                honestly, hosted on fast infrastructure and supported by people who answer.
                From <span className="font-semibold text-[#1B1B28]">{formatKes(29500)}</span> one-time.
              </p>
            </Reveal>
            <Reveal delay={0.24} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <WizardButton big />
              <button
                onClick={() => scrollToId("pricing")}
                className="group inline-flex items-center gap-2 border-b-2 border-[#DCD6C8] pb-1.5 text-sm font-semibold uppercase tracking-[0.14em] text-[#1B1B28] transition-colors hover:border-[#1B4FC4] hover:text-[#1B4FC4]"
              >
                View packages & prices <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </Reveal>
            <Reveal delay={0.32}>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#8A8578]">
                <span className="inline-flex items-center gap-1.5"><Smartphone size={13} className="text-emerald-600" /> M-Pesa accepted</span>
                <span className="inline-flex items-center gap-1.5"><Clock size={13} /> Reply within 24h</span>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} /> 14-day money-back</span>
              </div>
            </Reveal>
          </div>

          {/* elegant browser mockup */}
          <Reveal delay={0.4} className="mx-auto mt-14 max-w-5xl">
            <HeroShowcase />
          </Reveal>
        </section>

        {/* ─── Trust stats ──────────────────────────────────────────────────── */}
        <section className="border-y border-[#EAE5D9] bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-[#EAE5D9] px-4 sm:px-6 md:grid-cols-4 md:divide-x">
            {TRUST_STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.07} className={`px-6 py-9 text-center ${i < 2 ? "border-b border-[#EAE5D9] md:border-b-0" : ""}`}>
                <p className="text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: i === 2 ? ROYAL : undefined }}>{s.value}</p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A8578]">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ─── Services overview ───────────────────────────────────────────── */}
        <section id="services" className="scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
          <div className="mx-auto max-w-7xl">
            <Reveal className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8A8578]">What we do</p>
              <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#16161F] sm:text-5xl">
                Six crafts, one studio
              </h2>
              <DiamondRule className="mt-6 flex items-center justify-center gap-3" />
            </Reveal>
            <div className="mt-14 grid gap-px overflow-hidden rounded-sm border border-[#EAE5D9] bg-[#EAE5D9] sm:grid-cols-2 lg:grid-cols-3">
              {SERVICE_FAMILIES.map((f, i) => (
                <Reveal key={f.id} delay={(i % 3) * 0.06} className="group bg-white p-8 transition-colors duration-300 hover:bg-[#FAF8F3]">
                  <span className="grid size-11 place-items-center rounded-full border border-[#EAE5D9] text-[#1B1B28] transition-all duration-300 group-hover:border-[#1B4FC4] group-hover:text-[#1B4FC4]">
                    <f.icon size={19} strokeWidth={1.7} />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C584E]">{f.blurb}</p>
                  <p className="mt-4 text-[13px] font-bold" style={{ color: ROYAL }}>
                    {f.fromLabel(offerings, plans)}
                  </p>
                  <button
                    onClick={() => scrollToId("pricing")}
                    className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#8A8578] transition-colors hover:text-[#1B4FC4]"
                  >
                    See packages <ChevronRight size={13} />
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Pricing (single source of truth) ─────────────────────────────── */}
        <PricingSection offerings={offerings} plans={plans} />

        {/* ─── History, mission & vision ───────────────────────────────────── */}
        <section id="about" className="scroll-mt-24 bg-white px-4 py-24 sm:px-6 md:py-32">
          <div className="mx-auto max-w-7xl">
            <Reveal className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8A8578]">
                Since {STORY.founded} — Nairobi, Kenya
              </p>
              <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[#16161F] sm:text-5xl">
                Our History, Mission <span className="italic" style={{ color: RED }}>&amp;</span> Vision
              </h2>
              <DiamondRule className="mt-6 flex items-center justify-center gap-3" />
              <p className="mx-auto mt-8 max-w-3xl text-base leading-relaxed text-[#5C584E] sm:text-lg">
                {STORY.history}
              </p>
            </Reveal>
            <div className="mt-14 grid gap-8 md:grid-cols-2">
              <Reveal delay={0.05} className="rounded-sm border border-[#EAE5D9] p-9">
                <h3 className="text-2xl font-semibold tracking-tight">Mission</h3>
                <span className="mt-3 block h-px w-10" style={{ background: ROYAL }} />
                <p className="mt-4 leading-relaxed text-[#5C584E]">{STORY.mission}</p>
              </Reveal>
              <Reveal delay={0.12} className="rounded-sm border border-[#EAE5D9] p-9">
                <h3 className="text-2xl font-semibold tracking-tight">Vision</h3>
                <span className="mt-3 block h-px w-10" style={{ background: RED }} />
                <p className="mt-4 leading-relaxed text-[#5C584E]">{STORY.vision}</p>
              </Reveal>
            </div>
            <div className="mt-8 grid gap-px overflow-hidden rounded-sm border border-[#EAE5D9] bg-[#EAE5D9] sm:grid-cols-2 lg:grid-cols-4">
              {STORY.values.map((v, i) => (
                <Reveal key={v.title} delay={i * 0.06} className="bg-white p-7">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A8578]">0{i + 1}</p>
                  <h4 className="mt-2 text-lg font-semibold tracking-tight">{v.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C584E]">{v.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Process ──────────────────────────────────────────────────────── */}
        <section className="px-4 py-24 sm:px-6 md:py-28">
          <div className="mx-auto max-w-7xl">
            <Reveal className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8A8578]">How it works</p>
              <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#16161F] sm:text-5xl">
                From idea to online
              </h2>
              <DiamondRule className="mt-6 flex items-center justify-center gap-3" />
            </Reveal>
            <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.08} className="relative">
                  <p className="text-5xl font-bold leading-none text-[#EAE5D9]">{s.n}</p>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">{s.title}</h3>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: ROYAL }}>{s.duration}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#5C584E]">{s.body}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-12 text-center">
              <WizardButton />
            </Reveal>
          </div>
        </section>

        {/* ─── Work ─────────────────────────────────────────────────────────── */}
        <section id="work" className="scroll-mt-24 bg-white px-4 py-24 sm:px-6 md:py-28">
          <div className="mx-auto max-w-7xl">
            <Reveal className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8A8578]">Selected work</p>
              <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#16161F] sm:text-5xl">
                Results our clients can measure
              </h2>
              <DiamondRule className="mt-6 flex items-center justify-center gap-3" />
            </Reveal>
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              {WORK_CASES.map((w, i) => (
                <Reveal key={w.client} delay={(i % 2) * 0.08} className="group border border-[#EAE5D9] p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(27,31,40,0.35)]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A8578]">{w.sector} · {w.service}</p>
                      <h3 className="mt-1.5 text-2xl font-semibold tracking-tight">{w.client}</h3>
                    </div>
                    <div className="shrink-0 rounded-sm border border-[#EAE5D9] px-4 py-2.5 text-center">
                      <p className="text-2xl font-bold" style={{ color: ROYAL }}>{w.metric}</p>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A8578]">{w.metricLabel}</p>
                    </div>
                  </div>
                  <p className="mt-5 text-sm italic leading-relaxed text-[#5C584E]">“{w.problem}”</p>
                  <p className="mt-2.5 flex items-start gap-2 text-sm leading-relaxed text-[#1B1B28]">
                    <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" /> {w.result}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Testimonials ─────────────────────────────────────────────────── */}
        <section className="px-4 py-24 sm:px-6 md:py-28">
          <div className="mx-auto max-w-7xl">
            <Reveal className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8A8578]">Kind words</p>
              <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#16161F] sm:text-5xl">
                Clients who stayed
              </h2>
              <DiamondRule className="mt-6 flex items-center justify-center gap-3" />
            </Reveal>
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {TESTIMONIALS.map((t, i) => (
                <Reveal key={t.name} delay={(i % 3) * 0.07} className="flex h-full flex-col border border-[#EAE5D9] bg-white p-8">
                  <Quote size={22} className="text-[#DCD6C8]" />
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed text-[#3D3A33]">“{t.quote}”</p>
                  <div className="mt-6 flex items-center gap-3 border-t border-[#EFEAE0] pt-5">
                    <span className="grid size-10 place-items-center rounded-full text-[13px] font-bold text-white" style={{ background: ROYAL }}>
                      {t.initials}
                    </span>
                    <div>
                      <p className="text-sm font-semibold tracking-tight">{t.name}</p>
                      <p className="text-xs text-[#8A8578]">{t.role} · {t.org}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── FAQ ──────────────────────────────────────────────────────────── */}
        <section id="faq" className="scroll-mt-24 bg-white px-4 py-24 sm:px-6 md:py-28">
          <div className="mx-auto max-w-3xl">
            <Reveal className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8A8578]">Good questions</p>
              <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#16161F] sm:text-5xl">
                Frequently asked
              </h2>
              <DiamondRule className="mt-6 flex items-center justify-center gap-3" />
            </Reveal>
            <Reveal delay={0.1} className="mt-10">
              <Accordion type="single" collapsible className="border-t border-[#EAE5D9]">
                {FAQS.map((f, i) => (
                  <AccordionItem key={i} value={`i-${i}`} className="border-b border-[#EAE5D9]">
                    <AccordionTrigger className="py-5 text-left text-[16px] font-semibold tracking-tight hover:no-underline [&[data-state=open]>svg]:text-[#1B4FC4]">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 leading-relaxed text-[#5C584E]">
                      {f.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          </div>
        </section>

        {/* ─── CTA band ─────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden px-4 py-24 sm:px-6" style={{ background: "linear-gradient(135deg,#12275E 0%,#1B4FC4 60%,#2E63E8 100%)" }}>
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-20">
            <div className="absolute -left-20 -top-20 size-96 rounded-full border border-white/30" />
            <div className="absolute -bottom-32 -right-10 size-96 rounded-full border border-white/20" />
          </div>
          <Reveal className="relative mx-auto max-w-3xl text-center text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/70">Build · Host n Grow</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Your website should be your best salesperson.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-white/80">
              Configure your project in five minutes and see the full price before you talk to anyone.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <WizardButton big invert />
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-white/40 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <MessageCircle size={16} /> Chat on WhatsApp
              </a>
            </div>
          </Reveal>
        </section>

        {/* ─── Contact strip ────────────────────────────────────────────────── */}
        <section id="contact" className="scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
            <Reveal>
              <h3 className="text-2xl font-semibold tracking-tight">Talk to a human</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5C584E]">
                Prefer email or a quick call? We reply to every message within 24 hours — usually much faster.
              </p>
              <div className="mt-5 space-y-3 text-sm">
                <a href={`mailto:${BRAND.email}`} className="flex items-center gap-3 text-[#3D3A33] transition-colors hover:text-[#1B4FC4]">
                  <Mail size={16} style={{ color: ROYAL }} /> {BRAND.email}
                </a>
                <a href={`tel:${BRAND.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 text-[#3D3A33] transition-colors hover:text-[#1B4FC4]">
                  <Phone size={16} style={{ color: ROYAL }} /> {BRAND.phone}
                </a>
                <p className="flex items-center gap-3 text-[#3D3A33]">
                  <MapPin size={16} style={{ color: ROYAL }} /> {BRAND.location}
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="md:col-span-2">
              <div className="border border-[#EAE5D9] bg-white p-8">
                <h3 className="text-xl font-semibold tracking-tight">Or start configuring right now</h3>
                <p className="mt-2 text-sm text-[#5C584E]">
                  The project builder shows real prices as you go — most people finish in under five minutes.
                </p>
                <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {TRUST_BADGES.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-sm text-[#3D3A33]">
                      <Check size={15} className="shrink-0 text-emerald-600" /> {b}
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <WizardButton />
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ─── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="mt-auto border-t border-[#EAE5D9] bg-[#16161F] px-4 py-14 text-white/75 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <BazionLogo height={56} tone="dark" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">
                Honest web development, hosting and maintenance for Kenyan businesses — since {STORY.founded}.
              </p>
              <div className="mt-5 flex items-center gap-2 text-xs text-white/45">
                <Lock size={12} /> Client portal · <a href="#/login" className="underline-offset-2 hover:text-white hover:underline">Log in</a>
              </div>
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
                { label: "WhatsApp us", href: WHATSAPP_URL },
              ]}
            />
          </div>
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-xs text-white/40 sm:flex-row">
            <p>© {new Date().getFullYear()} {BRAND.name}. {BRAND.motto}.</p>
            <p className="inline-flex items-center gap-1.5">
              <TrendingUp size={12} style={{ color: "#3DDC97" }} /> Built in Nairobi, hosted in the cloud, paid with M-Pesa.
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

  return (
    <section id="pricing" className="scroll-mt-24 bg-white px-4 py-24 sm:px-6 md:py-28">
      <div className="mx-auto max-w-7xl">
        <Reveal className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8A8578]">Real prices, no games</p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#16161F] sm:text-5xl">
            Packages & pricing
          </h2>
          <DiamondRule className="mt-6 flex items-center justify-center gap-3" />
          <p className="mx-auto mt-6 max-w-2xl text-[#5C584E]">
            Every price below is final — the same numbers you&apos;ll see in the project builder.
            One-time builds, monthly plans and KES throughout.
          </p>
        </Reveal>

        {/* tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`border px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.1em] transition-all ${
                tab === t.id
                  ? "border-[#1B4FC4] bg-[#1B4FC4] text-white"
                  : "border-[#EAE5D9] bg-transparent text-[#5C584E] hover:border-[#1B4FC4]/50 hover:text-[#1B4FC4]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* cards */}
        <div className={`mt-12 grid gap-6 ${list.length > 3 ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-2 lg:grid-cols-3"}`}>
          {list.map((item, i) => (
            <Reveal key={item.name} delay={i * 0.06} className="h-full">
              <PriceCard item={item} isPlan={isPlans} />
            </Reveal>
          ))}
        </div>

        {/* add-on teaser + trust */}
        <Reveal className="mt-12 border border-[#EAE5D9] bg-[#FDFCF9] p-7">
          <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-bold tracking-tight">
                <Sparkles size={15} style={{ color: ROYAL }} /> Plus 40+ add-ons in the project builder
              </p>
              <p className="mt-1.5 text-sm text-[#5C584E]">
                Domains from {formatKes(1500)}/yr · SEO from {formatKes(4500)} · M-Pesa integration {formatKes(18500)} · Logo & brand {formatKes(12000)}
              </p>
            </div>
            <button
              onClick={() => openWizard({ family: "ADDON" })}
              className="shrink-0 border border-[#1B4FC4] px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#1B4FC4] transition-colors hover:bg-[#1B4FC4] hover:text-white"
            >
              Explore add-ons
            </button>
          </div>
        </Reveal>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs text-[#8A8578]">
          {TRUST_BADGES.map((b) => (
            <span key={b} className="inline-flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-emerald-600" /> {b}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function PriceCard({ item, isPlan }: { item: CatalogOffering | CatalogPlan; isPlan: boolean }) {
  const { openWizard } = useWizard();
  if (isPlan) {
    const p = item as CatalogPlan;
    const popular = p.tier === "GROWTH";
    return (
      <div
        className={`relative flex h-full flex-col border bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(27,31,40,0.35)] ${
          popular ? "border-[#1B4FC4] shadow-[0_18px_45px_-28px_rgba(27,79,196,0.5)]" : "border-[#EAE5D9]"
        }`}
      >
        {popular && (
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1B4FC4] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
            Most popular
          </span>
        )}
        <h3 className="text-lg font-semibold tracking-tight">{p.name}</h3>
        <p className="mt-1 text-xs text-[#8A8578]">{p.uptimeSla} uptime SLA</p>
        <p className="mt-4">
          <span className="text-3xl font-bold tracking-tight">{formatKes(p.priceMonthlyKes)}</span>
          <span className="text-sm text-[#8A8578]">/month</span>
        </p>
        <p className="mt-0.5 text-xs text-[#8A8578]">or {formatKes(p.priceAnnualKes)}/year — 2 months free</p>
        <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[#3D3A33]">
          {[
            `P1 response in ${p.p1ResponseMinutes} min`,
            `Backups kept ${p.maxBackupRetention} days`,
            p.hasMaintenance ? "Maintenance included" : "Self-managed",
            p.hasSecurityMgmt ? "Security management" : "Firewall & SSL",
            p.hasPerformanceOpt ? "Performance optimization" : null,
            p.hasUnlimitedUpdates ? "Unlimited content updates" : null,
          ].filter(Boolean).map((f) => (
            <li key={f as string} className="flex items-start gap-2">
              <Check size={14} className="mt-1 shrink-0 text-emerald-600" /> {f}
            </li>
          ))}
        </ul>
        <button
          onClick={() => openWizard({ family: p.family, planName: p.name })}
          className={`mt-7 inline-flex items-center justify-center gap-2 px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors ${
            popular ? "bg-[#1B4FC4] text-white hover:bg-[#153E9E]" : "border border-[#1B1B28] text-[#1B1B28] hover:bg-[#1B1B28] hover:text-white"
          }`}
        >
          Choose {p.name} <ArrowRight size={14} />
        </button>
      </div>
    );
  }
  const o = item as CatalogOffering;
  return (
    <div
      className={`relative flex h-full flex-col border bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(27,31,40,0.35)] ${
        o.popular ? "border-[#1B4FC4] shadow-[0_18px_45px_-28px_rgba(27,79,196,0.5)]" : "border-[#EAE5D9]"
      }`}
    >
      {o.popular && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1B4FC4] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
          Most popular
        </span>
      )}
      <h3 className="text-lg font-semibold tracking-tight">{o.name}</h3>
      <p className="mt-1 text-xs text-[#8A8578]">{o.tagline}</p>
      <p className="mt-4">
        {o.billingPeriod === "quote" ? (
          <span className="text-2xl font-bold tracking-tight">Custom quote</span>
        ) : (
          <>
            <span className="text-3xl font-bold tracking-tight">{o.priceKes === 0 ? "Free" : formatKes(o.priceKes!)}</span>
            <span className="text-sm text-[#8A8578]">{o.billingPeriod === "one-time" ? " one-time" : `/${o.billingPeriod}`}</span>
          </>
        )}
      </p>
      <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[#3D3A33]">
        {o.features.slice(0, 7).map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check size={14} className="mt-1 shrink-0 text-emerald-600" /> {f}
          </li>
        ))}
      </ul>
      <button
        onClick={() => openWizard({ family: o.family, code: o.code })}
        className={`mt-7 inline-flex items-center justify-center gap-2 px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors ${
          o.popular ? "bg-[#1B4FC4] text-white hover:bg-[#153E9E]" : "border border-[#1B1B28] text-[#1B1B28] hover:bg-[#1B1B28] hover:text-white"
        }`}
      >
        {o.billingPeriod === "quote" ? "Request fixed quote" : `Choose ${o.name.split(" ")[0]}`} <ArrowRight size={14} />
      </button>
    </div>
  );
}

// ─── Hero showcase (pure CSS browser mockup) ──────────────────────────────────

function HeroShowcase() {
  return (
    <div className="relative">
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="overflow-hidden rounded-t-xl border border-[#EAE5D9] bg-white shadow-[0_40px_90px_-40px_rgba(22,22,31,0.45)]"
      >
        {/* browser chrome */}
        <div className="flex items-center gap-2 border-b border-[#EFEAE0] bg-[#FAF8F3] px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#E8927C]" />
          <span className="size-2.5 rounded-full bg-[#E9C46A]" />
          <span className="size-2.5 rounded-full bg-[#7FB584]" />
          <span className="ml-3 flex-1 rounded-full bg-white px-3 py-1 text-[10px] text-[#8A8578]">
            yourbusiness.co.ke
          </span>
        </div>
        {/* fake site */}
        <div className="relative grid gap-4 p-5 sm:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="flex items-center justify-between">
              <span className="h-2 w-14 rounded-full bg-[#DCD6C8]" />
              <div className="flex gap-1.5">
                <span className="h-1.5 w-6 rounded-full bg-[#EAE5D9]" />
                <span className="h-1.5 w-6 rounded-full bg-[#EAE5D9]" />
                <span className="h-1.5 w-6 rounded-full bg-[#1B4FC4]" />
              </div>
            </div>
            <div className="mt-6 space-y-2.5">
              <div className="h-4 w-4/5 rounded bg-[#16161F]/85" />
              <div className="h-4 w-3/5 rounded bg-[#16161F]/60" />
              <div className="h-2 w-full rounded bg-[#EAE5D9]" />
              <div className="h-2 w-11/12 rounded bg-[#EAE5D9]" />
            </div>
            <div className="mt-5 flex items-center gap-2">
              <span className="rounded bg-[#1B4FC4] px-4 py-2 text-[10px] font-bold text-white">SHOP NOW</span>
              <span className="rounded border border-[#DCD6C8] px-4 py-2 text-[10px] font-bold text-[#5C584E]">CONTACT</span>
            </div>
          </div>
          <div className="relative hidden overflow-hidden rounded-md sm:block" style={{ background: "linear-gradient(140deg,#E8EDFB 0%,#D5DEF8 45%,#BFD0F5 100%)" }}>
            <span className="absolute left-4 top-4 grid size-12 place-items-center rounded-lg bg-white/70 font-bold text-[#1B4FC4]">B</span>
            <span className="absolute bottom-3 right-3 grid size-8 place-items-center rounded-full bg-[#3DDC97]/80 text-white">
              <TrendingUp size={14} />
            </span>
          </div>
        </div>
      </motion.div>

      {/* floating chips */}
      <motion.div
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute -left-3 -top-6 hidden items-center gap-2.5 rounded-full border border-[#EAE5D9] bg-white py-2 pl-2.5 pr-4 shadow-lg sm:flex"
      >
        <span className="grid size-8 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <Smartphone size={15} />
        </span>
        <span className="text-xs font-semibold text-[#1B1B28]">M-Pesa STK checkout</span>
      </motion.div>
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
        className="absolute -bottom-6 -right-2 hidden items-center gap-2.5 rounded-full border border-[#EAE5D9] bg-white py-2 pl-2.5 pr-4 shadow-lg sm:flex"
      >
        <span className="grid size-8 place-items-center rounded-full bg-[#1B4FC4]/10 text-[#1B4FC4]">
          <TrendingUp size={15} />
        </span>
        <span className="text-xs font-semibold text-[#1B1B28]">+68% orders in 90 days</span>
      </motion.div>
    </div>
  );
}

// ─── Small shared pieces ─────────────────────────────────────────────────────

function WizardButton({ big, invert, full, className }: { big?: boolean; invert?: boolean; full?: boolean; className?: string }) {
  const { openWizard } = useWizard();
  return (
    <button
      onClick={() => openWizard()}
      className={`group inline-flex items-center justify-center gap-2 tracking-[0.1em] transition-all ${
        big ? "px-8 py-4 text-sm font-semibold uppercase" : "px-6 py-3 text-[13px] font-semibold uppercase"
      } ${full ? "w-full" : ""} ${
        invert
          ? "bg-white text-[#12275E] hover:bg-[#F2F6FF]"
          : "bg-[#1B4FC4] text-white hover:bg-[#153E9E]"
      } ${className ?? ""}`}
    >
      Start your project
      <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
    </button>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; onClick?: () => void; href?: string; wizard?: Record<string, unknown> }[] }) {
  const { openWizard } = useWizard();
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            {l.href ? (
              <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="text-sm text-white/65 transition-colors hover:text-white">
                {l.label}
              </a>
            ) : l.wizard ? (
              <button onClick={() => openWizard(l.wizard as { family?: string })} className="text-sm text-white/65 transition-colors hover:text-white">
                {l.label}
              </button>
            ) : (
              <button onClick={l.onClick} className="text-sm text-white/65 transition-colors hover:text-white">
                {l.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
