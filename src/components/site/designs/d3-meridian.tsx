"use client";

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN 3 — "MERIDIAN" · Swiss editorial light. Paper #FAF9F6, ink #14110E and
// ONE accent — vermilion #C8371E. Fraunces display, Inter body, IBM Plex Mono
// for every number, label, eyebrow and price. Strict grid with 1px hairlines,
// left-aligned throughout, generous asymmetric whitespace, enormous editorial
// type. Typography does the heavy lifting; everything else stays out of the way.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Menu,
  Minus,
  Plus,
  X,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BazionLogo } from "@/components/shared/bits";
import { useCatalog } from "@/hooks/use-catalog";
import { useWizard } from "@/components/site/wizard-v2";
import { fraunces, inter, plexMono } from "./fonts";
import {
  BRAND,
  WHATSAPP_URL,
  formatKes,
  familyFromPrice,
  SERVICE_FAMILIES,
  TRUST_STATS,
  TRUST_BADGES,
  PROCESS_STEPS,
  WORK_CASES,
  TESTIMONIALS,
  FAQS,
  STORY,
  type CatalogOffering,
  type CatalogPlan,
} from "./data";

// ─── Constants & small utilities ─────────────────────────────────────────────

// Shared section container: strict 12-col-width frame with continuous 1px rails.
const RAIL =
  "mx-auto w-full max-w-7xl border-x border-[#E8E4DC] px-5 sm:px-8 lg:px-12";

const pad = (n: number): string => String(n).padStart(2, "0");

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Subtle scroll reveal — Swiss restraint: fade + small translate, once.
function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Editorial section header: "01 / SERVICES" mono index line over a hairline,
// optional right-hand annotation, then a large Fraunces display headline.
function SectionHead({
  index,
  label,
  note,
  title,
  size = "md",
}: {
  index: string;
  label: string;
  note?: string;
  title: ReactNode;
  size?: "md" | "lg";
}) {
  return (
    <Reveal>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-b border-[#E8E4DC] pb-4">
        <p className="mono text-[11px] uppercase tracking-[0.28em] text-[#14110E]">
          <span className="text-[#C8371E]">{index}</span>
          <span className="mx-2 text-[#8A8578]">/</span>
          {label}
        </p>
        {note ? (
          <p className="mono text-[10px] uppercase tracking-[0.2em] text-[#8A8578]">{note}</p>
        ) : null}
      </div>
      <h2
        className={`mt-8 max-w-4xl font-medium leading-[1.04] tracking-[-0.015em] text-[#14110E] ${
          size === "lg"
            ? "text-[clamp(2.5rem,5.5vw,5rem)]"
            : "text-[clamp(2.1rem,4.5vw,3.5rem)]"
        }`}
      >
        {title}
      </h2>
    </Reveal>
  );
}

// Filled ink button (vermilion on hover) — opens the project wizard.
function StartButton({
  big,
  full,
  label = "Start your project",
  className,
}: {
  big?: boolean;
  full?: boolean;
  label?: string;
  className?: string;
}) {
  const { openWizard } = useWizard();
  return (
    <button
      type="button"
      onClick={() => openWizard()}
      className={`mono group inline-flex items-center justify-center gap-2.5 border border-[#14110E] bg-[#14110E] uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors duration-300 hover:border-[#C8371E] hover:bg-[#C8371E] ${
        big ? "px-8 py-4 text-xs" : "px-6 py-3 text-[10px]"
      } ${full ? "w-full" : ""} ${className ?? ""}`}
    >
      {label}
      <ArrowRight
        size={14}
        className="transition-transform duration-300 group-hover:translate-x-1"
      />
    </button>
  );
}

// Underline-style editorial link with a sliding arrow.
function ArrowLink({
  href,
  onClick,
  external,
  children,
}: {
  href?: string;
  onClick?: () => void;
  external?: boolean;
  children: ReactNode;
}) {
  const cls =
    "mono group inline-flex items-center gap-2 border-b border-[#14110E] pb-1 text-[11px] uppercase tracking-[0.18em] text-[#14110E] transition-colors hover:border-[#C8371E] hover:text-[#C8371E]";
  const icon = (
    <ArrowUpRight
      size={13}
      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
    />
  );
  if (href) {
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel="noreferrer"
        className={cls}
      >
        {children}
        {icon}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
      {icon}
    </button>
  );
}

// ─── Design ───────────────────────────────────────────────────────────────────

export default function MeridianDesign() {
  const { offerings, plans, live } = useCatalog();
  const [active, setActive] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Scroll-spy over the six anchor sections.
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

  // Honest price teaser — computed from the live catalog, mirrors the builder.
  const webFrom = familyFromPrice("WEBSITE", offerings, plans);
  const shopFrom = familyFromPrice("ECOMMERCE", offerings, plans);
  const hostFrom = familyFromPrice("HOSTING", offerings, plans);
  const teaser = [
    webFrom ? `Websites from ${formatKes(webFrom.price)}${webFrom.period === "month" ? "/mo" : ""}` : null,
    shopFrom ? `Stores from ${formatKes(shopFrom.price)}` : null,
    hostFrom ? `Hosting from ${formatKes(hostFrom.price)}${hostFrom.period === "month" ? "/mo" : ""}` : null,
  ]
    .filter(Boolean)
    .join(" — ");

  return (
    <div
      className={`d3-meridian ${fraunces.variable} ${inter.variable} ${plexMono.variable} flex min-h-screen flex-col bg-[#FAF9F6] text-[#14110E] antialiased`}
    >
      {/* scoped typography: Fraunces display + Inter body + Plex Mono numerals */}
      <style>{`
        .d3-meridian { font-family: var(--f-inter), ui-sans-serif, system-ui, sans-serif; }
        .d3-meridian h1, .d3-meridian h2, .d3-meridian h3, .d3-meridian .serif {
          font-family: var(--f-fraunces), Georgia, 'Times New Roman', serif;
        }
        .d3-meridian .mono {
          font-family: var(--f-plex), ui-monospace, 'SFMono-Regular', Menlo, monospace;
        }
        .d3-meridian :focus-visible { outline: 2px solid #C8371E; outline-offset: 2px; }
        .d3-meridian ::selection { background: #C8371E; color: #FAF9F6; }
      `}</style>

      {/* ─── Header — sticky, paper, hairline bottom ─────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-[#E8E4DC] bg-[#FAF9F6]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="#/" aria-label="Bazion Web — home" className="shrink-0">
            <BazionLogo height={38} tone="light" />
          </a>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {navItems.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => scrollToId(n.id)}
                className={`mono flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                  active === n.id ? "text-[#14110E]" : "text-[#8A8578] hover:text-[#14110E]"
                }`}
              >
                <span
                  aria-hidden
                  className={`size-1.5 transition-colors ${
                    active === n.id ? "bg-[#C8371E]" : "bg-transparent"
                  }`}
                />
                {n.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <StartButton label="Start project" />
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="grid size-10 place-items-center border border-[#E8E4DC] text-[#14110E] transition-colors hover:border-[#14110E] lg:hidden"
            >
              {mobileOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {/* mobile menu */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              key="mobile-nav"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden border-t border-[#E8E4DC] bg-[#FAF9F6] lg:hidden"
            >
              <div className="px-5 py-6 sm:px-8">
                <div className="grid gap-1">
                  {navItems.map((n, i) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        scrollToId(n.id);
                        setMobileOpen(false);
                      }}
                      className="mono flex items-baseline gap-4 py-2.5 text-left text-xs uppercase tracking-[0.2em] text-[#14110E]"
                    >
                      <span className="text-[10px] text-[#C8371E]">{pad(i + 1)}</span>
                      {n.label}
                    </button>
                  ))}
                </div>
                <div className="mt-6 flex flex-col items-start gap-4">
                  <StartButton full label="Start your project" />
                  <ArrowLink href={WHATSAPP_URL} external>
                    Chat on WhatsApp
                  </ArrowLink>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        {/* ─── Hero — full-viewport editorial statement ──────────────────────── */}
        <section className="border-b border-[#E8E4DC] bg-[#FAF9F6]">
          <div className={`${RAIL} flex min-h-[calc(100svh-4rem)] flex-col`}>
            <div className="flex-1 pb-14 pt-12 sm:pt-16 md:pb-20">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
                className="flex items-center gap-5"
              >
                <p className="mono text-[10px] uppercase tracking-[0.3em] text-[#14110E] sm:text-[11px]">
                  <span aria-hidden className="mr-3 inline-block size-1.5 bg-[#C8371E] align-middle" />
                  Bazion Web — Nairobi, Kenya — Est. 2019
                </p>
                <span aria-hidden className="hidden h-px flex-1 bg-[#E8E4DC] sm:block" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.08, ease: [0.21, 0.47, 0.32, 0.98] }}
                className="mt-10 max-w-6xl text-[clamp(3rem,8vw,6.5rem)] font-medium leading-[0.98] tracking-[-0.025em] text-[#14110E]"
              >
                Websites that carry
                <br className="hidden sm:block" /> their <em className="italic text-[#C8371E]">weight</em>.
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.18, ease: [0.21, 0.47, 0.32, 0.98] }}
                className="mt-10 md:mt-12"
              >
                <p className="max-w-md text-base leading-relaxed text-[#6E675C]">
                  Websites, online stores and custom systems for Kenyan businesses —
                  designed with restraint, priced without games, hosted fast and
                  cared for by people who answer.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <StartButton big />
                  <ArrowLink onClick={() => scrollToId("pricing")}>
                    View packages &amp; prices
                  </ArrowLink>
                </div>
                {teaser && (
                  <p className="mono mt-10 max-w-xl border-t border-[#E8E4DC] pt-4 text-[10px] uppercase leading-relaxed tracking-[0.18em] text-[#8A8578]">
                    {teaser}
                  </p>
                )}
              </motion.div>
            </div>

            {/* bottom index / ticker line */}
            <div className="border-t border-[#E8E4DC]">
              <div className="flex items-center justify-between py-4">
                <p className="mono flex items-center gap-3 text-[10px] uppercase tracking-[0.24em] text-[#8A8578]">
                  <motion.span
                    aria-hidden
                    animate={{ y: [0, 4, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <ArrowDown size={12} className="text-[#C8371E]" />
                  </motion.span>
                  Scroll — 01 / 08
                </p>
                <p className="mono hidden text-[10px] uppercase tracking-[0.24em] text-[#8A8578] sm:block">
                  1.2921° S — 36.8219° E
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Trust stats — mono numbers, hairline cells ────────────────────── */}
        <section className="border-b border-[#E8E4DC] bg-white">
          <div className={RAIL}>
            <div className="grid grid-cols-2 md:grid-cols-4">
              {TRUST_STATS.map((s, i) => (
                <Reveal
                  key={s.label}
                  delay={i * 0.06}
                  className={`border-[#E8E4DC] px-5 py-10 sm:px-8 ${
                    ["", "border-l", "border-t md:border-l md:border-t-0", "border-l border-t md:border-t-0"][i]
                  }`}
                >
                  <p className="mono text-3xl font-medium tracking-tight text-[#14110E] md:text-4xl">
                    {s.value}
                  </p>
                  <p className="mono mt-3 text-[10px] uppercase tracking-[0.2em] text-[#8A8578]">
                    {s.label}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Services — the numbered editorial index (signature) ──────────── */}
        <section id="services" className="scroll-mt-24 border-b border-[#E8E4DC] bg-[#FAF9F6]">
          <div className={`${RAIL} py-20 md:py-28`}>
            <SectionHead
              index="01"
              label="Services"
              note="06 disciplines"
              title={
                <>
                  Six disciplines,
                  <br />
                  one standard.
                </>
              }
            />
            <div className="mt-12 md:mt-16">
              {SERVICE_FAMILIES.map((f, i) => {
                const from = f.fromLabel(offerings, plans);
                return (
                  <Reveal key={f.id} delay={i * 0.04}>
                    <button
                      type="button"
                      onClick={() => scrollToId("pricing")}
                      className="group grid w-full grid-cols-[2.25rem_minmax(0,1fr)_2.5rem] items-center gap-x-4 border-t border-[#E8E4DC] py-6 text-left transition-colors duration-300 hover:bg-white sm:grid-cols-[3.25rem_minmax(0,1fr)_auto_2.75rem] sm:gap-x-6 sm:py-8"
                    >
                      <span className="mono text-xs tracking-[0.1em] text-[#8A8578] transition-colors duration-300 group-hover:text-[#C8371E]">
                        {pad(i + 1)}
                      </span>
                      <div>
                        <h3 className="text-[1.6rem] font-medium leading-tight tracking-[-0.01em] transition-transform duration-300 group-hover:translate-x-1 sm:text-[2rem]">
                          {f.title}
                        </h3>
                        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#6E675C]">
                          {f.blurb}
                        </p>
                        {from && (
                          <p className="mono mt-2.5 text-[10px] uppercase tracking-[0.18em] text-[#C8371E] sm:hidden">
                            {from}
                          </p>
                        )}
                      </div>
                      {from && (
                        <p className="mono hidden whitespace-nowrap text-right text-[10px] uppercase tracking-[0.18em] text-[#8A8578] transition-colors duration-300 group-hover:text-[#C8371E] sm:block">
                          {from}
                        </p>
                      )}
                      <span className="grid size-10 place-items-center justify-self-end border border-[#E8E4DC] text-[#14110E] transition-all duration-300 group-hover:border-[#14110E] group-hover:bg-[#14110E] group-hover:text-[#FAF9F6]">
                        <ArrowUpRight size={15} />
                      </span>
                    </button>
                  </Reveal>
                );
              })}
              <div className="border-t border-[#E8E4DC]" />
            </div>
          </div>
        </section>

        {/* ─── Pricing — tabbed, single source of truth ──────────────────────── */}
        <PricingSection offerings={offerings} plans={plans} live={live} />

        {/* ─── About — History, Mission & Vision (flagship) ──────────────────── */}
        <section id="about" className="scroll-mt-24 border-b border-[#E8E4DC] bg-[#FAF9F6]">
          <div className={`${RAIL} py-20 md:py-28`}>
            <SectionHead
              index="03"
              label="About"
              note={`Nairobi — Est. ${STORY.founded}`}
              size="lg"
              title={
                <>
                  Our History,
                  <br />
                  Mission <em className="italic text-[#C8371E]">&amp;</em> Vision
                </>
              }
            />
            <Reveal delay={0.08}>
              <p className="mt-10 max-w-3xl text-lg leading-relaxed text-[#3E3830] md:text-xl md:leading-relaxed">
                {STORY.history}
              </p>
            </Reveal>

            {/* mission / vision — hairline split */}
            <Reveal delay={0.12} className="mt-14">
              <div className="grid border border-[#E8E4DC] bg-white md:grid-cols-2 md:divide-x md:divide-[#E8E4DC]">
                <div className="p-8 md:p-10">
                  <p className="mono text-[10px] uppercase tracking-[0.24em] text-[#14110E]">
                    <span aria-hidden className="mr-2.5 inline-block size-1.5 bg-[#C8371E] align-middle" />
                    Mission
                  </p>
                  <p className="mt-4 text-[15px] leading-relaxed text-[#6E675C]">
                    {STORY.mission}
                  </p>
                </div>
                <div className="border-t border-[#E8E4DC] p-8 md:border-t-0 md:p-10">
                  <p className="mono text-[10px] uppercase tracking-[0.24em] text-[#14110E]">
                    <span aria-hidden className="mr-2.5 inline-block size-1.5 bg-[#C8371E] align-middle" />
                    Vision
                  </p>
                  <p className="mt-4 text-[15px] leading-relaxed text-[#6E675C]">
                    {STORY.vision}
                  </p>
                </div>
              </div>
            </Reveal>

            {/* values — numbered mono index list */}
            <Reveal delay={0.16} className="mt-14">
              <div className="border-t border-[#E8E4DC]">
                {STORY.values.map((v, i) => (
                  <div
                    key={v.title}
                    className="grid grid-cols-[2.25rem_1fr] gap-x-4 border-b border-[#E8E4DC] py-5 sm:grid-cols-[3rem_14rem_1fr] sm:gap-x-6"
                  >
                    <span className="mono pt-0.5 text-xs text-[#C8371E]">{pad(i + 1)}</span>
                    <h4 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#14110E]">
                      {v.title}
                    </h4>
                    <p className="col-span-2 mt-1.5 text-sm leading-relaxed text-[#6E675C] sm:col-span-1 sm:mt-0">
                      {v.body}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ─── Process — giant mono numbers on a strict grid ────────────────── */}
        <section className="border-b border-[#E8E4DC] bg-white">
          <div className={`${RAIL} py-20 md:py-28`}>
            <SectionHead
              index="04"
              label="Process"
              note="Day 0 — live"
              title={
                <>
                  Four steps,
                  <br />
                  no surprises.
                </>
              }
            />
            <div className="mt-12 grid border-t border-[#E8E4DC] md:mt-16 md:grid-cols-4">
              {PROCESS_STEPS.map((s, i) => (
                <Reveal
                  key={s.n}
                  delay={i * 0.07}
                  className={`border-[#E8E4DC] py-8 md:py-10 ${
                    i === 0
                      ? "md:pr-7"
                      : i === PROCESS_STEPS.length - 1
                        ? "border-t md:border-l md:border-t-0 md:pl-7"
                        : "border-t md:border-l md:border-t-0 md:px-7"
                  }`}
                >
                  <p className="mono text-6xl font-medium leading-none tracking-tight text-[#DCD5C6] md:text-7xl">
                    {s.n}
                  </p>
                  <h3 className="mt-5 text-xl font-medium tracking-tight text-[#14110E]">
                    {s.title}
                  </h3>
                  <p className="mono mt-2 text-[10px] uppercase tracking-[0.2em] text-[#C8371E]">
                    {s.duration}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#6E675C]">{s.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Work — 2×2 hairline grid, metrics in huge Fraunces ───────────── */}
        <section id="work" className="scroll-mt-24 border-b border-[#E8E4DC] bg-[#FAF9F6]">
          <div className={`${RAIL} py-20 md:py-28`}>
            <SectionHead
              index="05"
              label="Selected Work"
              note="04 case studies"
              title={
                <>
                  Proof,
                  <br />
                  not promises.
                </>
              }
            />
            <div className="mt-12 grid gap-px border border-[#E8E4DC] bg-[#E8E4DC] md:mt-16 md:grid-cols-2">
              {WORK_CASES.map((w, i) => (
                <Reveal key={w.client} delay={(i % 2) * 0.07} className="h-full">
                  <article className="h-full bg-[#FAF9F6] p-7 transition-colors duration-300 hover:bg-white sm:p-9 md:p-10">
                    <p className="mono text-[10px] uppercase tracking-[0.22em] text-[#8A8578]">
                      {w.sector} · {w.service}
                    </p>
                    <h3 className="mt-3 text-2xl font-medium tracking-tight text-[#14110E] sm:text-3xl">
                      {w.client}
                    </h3>
                    <div className="mt-9 flex flex-wrap items-end justify-between gap-4 border-t border-[#E8E4DC] pt-6">
                      <p className="text-5xl font-medium leading-none tracking-tight text-[#C8371E] sm:text-6xl">
                        {w.metric}
                      </p>
                      <p className="mono max-w-[11rem] text-right text-[10px] uppercase leading-relaxed tracking-[0.18em] text-[#8A8578]">
                        {w.metricLabel}
                      </p>
                    </div>
                    <p className="mt-7 text-sm leading-relaxed text-[#6E675C]">{w.problem}</p>
                    <p className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-[#14110E]">
                      <ArrowRight size={15} className="mt-0.5 shrink-0 text-[#C8371E]" />
                      {w.result}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Testimonials — one large rotating quote ──────────────────────── */}
        <section className="border-b border-[#E8E4DC] bg-white">
          <div className={`${RAIL} py-20 md:py-28`}>
            <SectionHead
              index="06"
              label="Testimonials"
              note="06 on record"
              title={<>On the record.</>}
            />
            <TestimonialRotator />
          </div>
        </section>

        {/* ─── FAQ — numbered mono list ─────────────────────────────────────── */}
        <section id="faq" className="scroll-mt-24 border-b border-[#E8E4DC] bg-[#FAF9F6]">
          <div className={`${RAIL} py-20 md:py-28`}>
            <SectionHead
              index="07"
              label="FAQ"
              note="08 answers"
              title={<>Asked, answered.</>}
            />
            <Reveal className="mt-12 md:mt-16">
              <FaqList />
            </Reveal>
          </div>
        </section>

        {/* ─── CTA — giant editorial statement ──────────────────────────────── */}
        <section className="border-b border-[#E8E4DC] bg-white">
          <div className={`${RAIL} py-24 md:py-36`}>
            <Reveal>
              <p className="mono text-[11px] uppercase tracking-[0.3em] text-[#8A8578]">
                Ready when you are — reply within 24h
              </p>
              <h2 className="mt-6 text-[clamp(3.5rem,10vw,8.5rem)] font-medium leading-[0.95] tracking-[-0.03em] text-[#14110E]">
                Let&rsquo;s <em className="italic text-[#C8371E]">build</em>.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6">
                <StartButton big />
                <ArrowLink href={WHATSAPP_URL} external>
                  Chat on WhatsApp
                </ArrowLink>
              </div>
              <p className="mono mt-10 border-t border-[#E8E4DC] pt-5 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-[#8A8578]">
                Configure in five minutes — see the full price before you talk to
                anyone — M-Pesa accepted.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ─── Contact — 3-col mono grid + start-configuring panel ─────────── */}
        <section id="contact" className="scroll-mt-24 border-b border-[#E8E4DC] bg-[#FAF9F6]">
          <div className={`${RAIL} py-20 md:py-28`}>
            <SectionHead
              index="08"
              label="Contact"
              note="Reply within 24h"
              title={<>Talk to a human.</>}
            />

            {/* email / phone / location — mono 3-col grid */}
            <Reveal className="mt-12 md:mt-16">
              <div className="grid border border-[#E8E4DC] bg-white sm:grid-cols-3">
                <a
                  href={`mailto:${BRAND.email}`}
                  className="group border-[#E8E4DC] p-7 transition-colors hover:bg-[#FAF9F6] sm:border-r md:p-9"
                >
                  <p className="mono text-[10px] uppercase tracking-[0.24em] text-[#8A8578]">Email</p>
                  <p className="mt-3 text-base font-medium text-[#14110E] transition-colors group-hover:text-[#C8371E]">
                    {BRAND.email}
                  </p>
                </a>
                <a
                  href={`tel:${BRAND.phone.replace(/\s/g, "")}`}
                  className="group border-t border-[#E8E4DC] p-7 transition-colors hover:bg-[#FAF9F6] sm:border-r sm:border-t-0 md:p-9"
                >
                  <p className="mono text-[10px] uppercase tracking-[0.24em] text-[#8A8578]">Phone</p>
                  <p className="mt-3 text-base font-medium text-[#14110E] transition-colors group-hover:text-[#C8371E]">
                    {BRAND.phone}
                  </p>
                </a>
                <div className="border-t border-[#E8E4DC] p-7 sm:border-t-0 md:p-9">
                  <p className="mono text-[10px] uppercase tracking-[0.24em] text-[#8A8578]">Location</p>
                  <p className="mt-3 text-base font-medium text-[#14110E]">{BRAND.location}</p>
                </div>
              </div>
            </Reveal>

            {/* start-configuring panel */}
            <Reveal delay={0.08} className="mt-8">
              <div className="grid items-center gap-8 border border-[#E8E4DC] bg-white p-7 md:p-10 lg:grid-cols-[1fr_auto]">
                <div>
                  <h3 className="text-2xl font-medium tracking-tight text-[#14110E] sm:text-3xl">
                    Start configuring right now.
                  </h3>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#6E675C]">
                    The project builder shows real prices as you go — most people
                    finish in under five minutes. No calls, no forms, no pressure.
                  </p>
                  <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {TRUST_BADGES.map((b) => (
                      <li
                        key={b}
                        className="mono flex items-center gap-2.5 text-[10px] uppercase tracking-[0.16em] text-[#6E675C]"
                      >
                        <span aria-hidden className="size-1.5 shrink-0 bg-[#C8371E]" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <StartButton big />
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ─── Footer — inverted: ink background, paper text ──────────────────── */}
      <footer className="mt-auto bg-[#14110E] text-[#FAF9F6]">
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 md:py-20 lg:px-12">
          <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div>
              <BazionLogo height={52} tone="dark" />
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
                Websites, stores and systems — built and cared for in Nairobi
                since {STORY.founded}.
              </p>
              <p className="mono mt-5 text-[10px] uppercase tracking-[0.2em] text-white/40">
                Client portal —{" "}
                <a
                  href="#/login"
                  className="text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  Log in
                </a>
              </p>
            </div>
            <FooterCol
              title="Services"
              links={SERVICE_FAMILIES.slice(0, 4).map((f) => ({
                label: f.title,
                onClick: () => scrollToId("pricing"),
              }))}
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
          <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-7 sm:flex-row">
            <p className="mono text-[10px] uppercase tracking-[0.2em] text-white/40">
              © {new Date().getFullYear()} {BRAND.name} — {BRAND.motto}
            </p>
            <p className="mono text-[10px] uppercase tracking-[0.2em] text-white/40">
              Built in Nairobi — hosted in the cloud — paid with M-Pesa
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Pricing — tabbed editorial catalogue ─────────────────────────────────────

function PricingSection({
  offerings,
  plans,
  live,
}: {
  offerings: CatalogOffering[];
  plans: CatalogPlan[];
  live: boolean;
}) {
  const { openWizard } = useWizard();
  const tabs = [
    { id: "WEBSITE", label: "Websites" },
    { id: "ECOMMERCE", label: "E-commerce" },
    { id: "CUSTOM_SYSTEM", label: "Custom Systems" },
    { id: "HOSTING", label: "Hosting" },
    { id: "CARE", label: "Care & Maintenance" },
  ];
  const [tab, setTab] = useState("WEBSITE");
  const current = tabs.find((t) => t.id === tab) ?? tabs[0];
  const hostingPlans = plans.filter((p) => p.family === "HOSTING");
  const carePlans = plans.filter((p) => p.family === "CARE");
  const list = offerings.filter((o) => o.family === current.id);

  return (
    <section id="pricing" className="scroll-mt-24 border-b border-[#E8E4DC] bg-white">
      <div className={`${RAIL} py-20 md:py-28`}>
        <SectionHead
          index="02"
          label="Pricing"
          note={live ? "Live catalog — synced" : "All prices in KES"}
          title={
            <>
              The price
              <br />
              is the price.
            </>
          }
        />
        <Reveal delay={0.06}>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-[#6E675C]">
            Every figure below is final — the same numbers you&apos;ll see in the
            project builder. One-time builds, monthly plans, KES throughout.
          </p>
        </Reveal>

        {/* tabs */}
        <Reveal delay={0.1} className="mt-12">
          <div className="flex flex-wrap gap-x-8 gap-y-3 border-b border-[#E8E4DC]">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-pressed={tab === t.id}
                className={`mono -mb-px border-b-2 pb-3 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  tab === t.id
                    ? "border-[#C8371E] text-[#14110E]"
                    : "border-transparent text-[#8A8578] hover:text-[#14110E]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </Reveal>

        {/* tab content */}
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="mt-10"
        >
          {current.id === "HOSTING" ? (
            <HostingTable plans={hostingPlans} />
          ) : current.id === "CARE" ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {carePlans.map((p) => (
                <PlanCard key={p.name} p={p} />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {list.map((o) => (
                <OfferingCard key={o.code} o={o} />
              ))}
            </div>
          )}
        </motion.div>

        {/* add-on teaser + trust row */}
        <Reveal className="mt-16 border-t border-[#E8E4DC] pt-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="mono text-[10px] uppercase tracking-[0.24em] text-[#C8371E]">
                Add-ons — 40+ in the builder
              </p>
              <p className="mono mt-3 max-w-2xl text-xs leading-loose tracking-[0.06em] text-[#6E675C]">
                Domains from {formatKes(1500)}/yr · SEO from {formatKes(4500)} ·
                M-Pesa {formatKes(18500)} · Logo &amp; brand {formatKes(12000)}
              </p>
            </div>
            <ArrowLink onClick={() => openWizard({ family: "ADDON" })}>
              Explore add-ons
            </ArrowLink>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-[#E8E4DC] pt-6">
            {TRUST_BADGES.map((b) => (
              <span
                key={b}
                className="mono inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.18em] text-[#8A8578]"
              >
                <span aria-hidden className="size-1.5 bg-[#C8371E]" />
                {b}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Offering card — editorial price with mono period, hairline feature grid ──

function OfferingCard({ o }: { o: CatalogOffering }) {
  const { openWizard } = useWizard();
  const quote = o.billingPeriod === "quote";
  const price = quote ? "Custom quote" : o.priceKes === 0 ? "Free" : formatKes(o.priceKes ?? 0);
  const period = quote
    ? ""
    : o.billingPeriod === "month"
      ? "/mo"
      : o.billingPeriod === "year"
        ? "/yr"
        : "one-time";
  const features = o.features.slice(0, 8);

  return (
    <article
      className={`relative flex h-full flex-col border bg-white p-7 transition-colors duration-300 hover:border-[#14110E] ${
        o.popular ? "border-[#14110E]" : "border-[#E8E4DC]"
      }`}
    >
      {o.popular && (
        <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-[#C8371E]" />
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[1.35rem] font-medium leading-tight tracking-tight text-[#14110E]">
            {o.name}
          </h3>
          <p className="mt-1.5 text-xs text-[#8A8578]">{o.tagline}</p>
        </div>
        {o.popular && (
          <span className="mono shrink-0 border border-[#C8371E] px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-[#C8371E]">
            Most popular
          </span>
        )}
      </div>

      <p className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span
          className={`font-medium tracking-tight text-[#14110E] ${
            quote ? "text-[1.75rem]" : "text-4xl"
          }`}
        >
          {price}
        </span>
        {period && (
          <span className="mono text-[10px] uppercase tracking-[0.16em] text-[#8A8578]">
            {period}
          </span>
        )}
      </p>

      <ul className="mt-7 grid grid-cols-1 gap-x-6 border-t border-[#E8E4DC] sm:grid-cols-2">
        {features.map((f) => (
          <li
            key={f}
            className="border-b border-[#E8E4DC] py-2 text-xs leading-snug text-[#4A443B]"
          >
            {f}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-7">
        <button
          type="button"
          onClick={() => openWizard({ family: o.family, code: o.code })}
          className={`mono group inline-flex w-full items-center justify-center gap-2 border px-5 py-3 text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ${
            o.popular
              ? "border-[#14110E] bg-[#14110E] text-[#FAF9F6] hover:border-[#C8371E] hover:bg-[#C8371E]"
              : "border-[#14110E] bg-transparent text-[#14110E] hover:bg-[#14110E] hover:text-[#FAF9F6]"
          }`}
        >
          {quote ? "Request fixed quote" : "Configure"}
          <ArrowRight
            size={13}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </button>
      </div>
    </article>
  );
}

// ─── Care plan card — same editorial grammar, monthly billing ─────────────────

function PlanCard({ p }: { p: CatalogPlan }) {
  const { openWizard } = useWizard();
  const popular = p.tier === "GROWTH";
  const features = [
    `P1 response in ${p.p1ResponseMinutes} min`,
    `Backups kept ${p.maxBackupRetention} days`,
    p.hasMaintenance ? "Maintenance included" : "Self-managed",
    p.hasSecurityMgmt ? "Security management" : null,
    p.hasPerformanceOpt ? "Performance optimization" : null,
    p.hasUnlimitedUpdates ? "Unlimited content updates" : null,
  ].filter((f): f is string => Boolean(f));

  return (
    <article
      className={`relative flex h-full flex-col border bg-white p-7 transition-colors duration-300 hover:border-[#14110E] ${
        popular ? "border-[#14110E]" : "border-[#E8E4DC]"
      }`}
    >
      {popular && (
        <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-[#C8371E]" />
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[1.35rem] font-medium leading-tight tracking-tight text-[#14110E]">
            {p.name}
          </h3>
          <p className="mt-1.5 text-xs text-[#8A8578]">{p.uptimeSla} uptime SLA</p>
        </div>
        {popular && (
          <span className="mono shrink-0 border border-[#C8371E] px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-[#C8371E]">
            Most popular
          </span>
        )}
      </div>

      <p className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-4xl font-medium tracking-tight text-[#14110E]">
          {formatKes(p.priceMonthlyKes)}
        </span>
        <span className="mono text-[10px] uppercase tracking-[0.16em] text-[#8A8578]">/mo</span>
      </p>
      <p className="mono mt-2 text-[10px] uppercase tracking-[0.14em] text-[#8A8578]">
        Or {formatKes(p.priceAnnualKes)}/yr — 2 months free
      </p>

      <ul className="mt-7 grid grid-cols-1 gap-x-6 border-t border-[#E8E4DC] sm:grid-cols-2">
        {features.map((f) => (
          <li
            key={f}
            className="border-b border-[#E8E4DC] py-2 text-xs leading-snug text-[#4A443B]"
          >
            {f}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-7">
        <button
          type="button"
          onClick={() => openWizard({ family: p.family, planName: p.name })}
          className={`mono group inline-flex w-full items-center justify-center gap-2 border px-5 py-3 text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ${
            popular
              ? "border-[#14110E] bg-[#14110E] text-[#FAF9F6] hover:border-[#C8371E] hover:bg-[#C8371E]"
              : "border-[#14110E] bg-transparent text-[#14110E] hover:bg-[#14110E] hover:text-[#FAF9F6]"
          }`}
        >
          Configure
          <ArrowRight
            size={13}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </button>
      </div>
    </article>
  );
}

// ─── Hosting comparison table — rows = features, columns = plans ──────────────

function HostingTable({ plans }: { plans: CatalogPlan[] }) {
  const { openWizard } = useWizard();
  const cols = plans;
  if (!cols.length) return null;

  const bestMin = (get: (p: CatalogPlan) => number) => {
    const arr = cols.map(get);
    return arr.indexOf(Math.min(...arr));
  };
  const bestMax = (get: (p: CatalogPlan) => number) => {
    const arr = cols.map(get);
    return arr.indexOf(Math.max(...arr));
  };
  const firstTrue = (get: (p: CatalogPlan) => boolean) => cols.findIndex(get);

  const rows: { label: string; cells: string[]; best: number }[] = [
    {
      label: "Monthly price",
      cells: cols.map((p) => formatKes(p.priceMonthlyKes)),
      best: bestMin((p) => p.priceMonthlyKes),
    },
    {
      label: "Annual price",
      cells: cols.map((p) => formatKes(p.priceAnnualKes)),
      best: bestMin((p) => p.priceAnnualKes),
    },
    {
      label: "Uptime SLA",
      cells: cols.map((p) => p.uptimeSla),
      best: bestMax((p) => parseFloat(p.uptimeSla)),
    },
    {
      label: "P1 response",
      cells: cols.map((p) => `${p.p1ResponseMinutes} min`),
      best: bestMin((p) => p.p1ResponseMinutes),
    },
    {
      label: "Backups retention",
      cells: cols.map((p) => `${p.maxBackupRetention} days`),
      best: bestMax((p) => p.maxBackupRetention),
    },
    {
      label: "Maintenance",
      cells: cols.map((p) => (p.hasMaintenance ? "Included" : "—")),
      best: firstTrue((p) => p.hasMaintenance),
    },
    {
      label: "Security mgmt",
      cells: cols.map((p) => (p.hasSecurityMgmt ? "Included" : "—")),
      best: firstTrue((p) => p.hasSecurityMgmt),
    },
    {
      label: "Performance opt",
      cells: cols.map((p) => (p.hasPerformanceOpt ? "Included" : "—")),
      best: firstTrue((p) => p.hasPerformanceOpt),
    },
    {
      label: "Unlimited updates",
      cells: cols.map((p) => (p.hasUnlimitedUpdates ? "Included" : "—")),
      best: firstTrue((p) => p.hasUnlimitedUpdates),
    },
  ];

  return (
    <div>
      <div className="border border-[#E8E4DC] bg-white">
        <Table className="min-w-[780px]">
          <TableHeader>
            <TableRow className="border-[#E8E4DC] hover:bg-transparent">
              <TableHead className="mono h-auto w-44 px-4 py-5 text-[10px] uppercase tracking-[0.2em] text-[#8A8578]">
                Feature
              </TableHead>
              {cols.map((p) => (
                <TableHead
                  key={p.name}
                  className="h-auto border-l border-[#E8E4DC] px-4 py-5 align-bottom"
                >
                  {p.tier === "GROWTH" && (
                    <p className="mono mb-1.5 text-[9px] uppercase tracking-[0.22em] text-[#C8371E]">
                      Most popular
                    </p>
                  )}
                  <p className="text-base font-semibold text-[#14110E]">{p.name}</p>
                  <p className="mono mt-1 text-[10px] uppercase tracking-[0.14em] text-[#8A8578]">
                    {formatKes(p.priceMonthlyKes)}/mo
                  </p>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.label} className="border-[#E8E4DC] hover:bg-[#FAF9F6]">
                <TableCell className="mono px-4 py-3.5 text-[10px] uppercase tracking-[0.16em] text-[#8A8578]">
                  {r.label}
                </TableCell>
                {r.cells.map((c, j) => (
                  <TableCell
                    key={`${r.label}-${j}`}
                    className={`mono border-l border-[#E8E4DC] px-4 py-3.5 text-xs ${
                      r.best === j ? "font-semibold text-[#C8371E]" : "text-[#4A443B]"
                    }`}
                  >
                    {r.best === j && (
                      <span aria-hidden className="mr-2 inline-block size-1.5 bg-[#C8371E] align-middle" />
                    )}
                    {c}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter className="border-t border-[#E8E4DC] bg-transparent">
            <TableRow className="border-[#E8E4DC] hover:bg-transparent">
              <TableCell className="mono px-4 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A8578]">
                Get started
              </TableCell>
              {cols.map((p) => (
                <TableCell key={`btn-${p.name}`} className="border-l border-[#E8E4DC] px-4 py-4">
                  <button
                    type="button"
                    onClick={() => openWizard({ family: "HOSTING", planName: p.name })}
                    className={`mono w-full border px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                      p.tier === "GROWTH"
                        ? "border-[#14110E] bg-[#14110E] text-[#FAF9F6] hover:border-[#C8371E] hover:bg-[#C8371E]"
                        : "border-[#14110E] bg-transparent text-[#14110E] hover:bg-[#14110E] hover:text-[#FAF9F6]"
                    }`}
                  >
                    Configure
                  </button>
                </TableCell>
              ))}
            </TableRow>
          </TableFooter>
        </Table>
      </div>
      <p className="mono mt-4 flex flex-wrap items-center gap-x-7 gap-y-2 text-[10px] uppercase tracking-[0.18em] text-[#8A8578]">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="size-1.5 bg-[#C8371E]" />
          Best value per row
        </span>
        <span>Annual billing = 2 months free</span>
        <span>14-day money-back guarantee</span>
      </p>
    </div>
  );
}

// ─── Testimonials — one large quote, auto-cycling every 6s ────────────────────

function TestimonialRotator() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = TESTIMONIALS.length;
  const t = TESTIMONIALS[i];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setI((v) => (v + 1) % total), 6000);
    return () => window.clearInterval(timer);
  }, [paused, total]);

  const go = (d: number) => setI((v) => (v + d + total) % total);

  return (
    <div
      className="mt-12 md:mt-16"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div className="border-y border-[#E8E4DC] py-12 md:py-16" aria-live="polite">
        <span aria-hidden className="mb-9 block size-2 bg-[#C8371E]" />
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={i}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }}
          >
            <p className="serif max-w-4xl text-2xl italic leading-[1.3] tracking-[-0.01em] text-[#14110E] md:text-[2.1rem]">
              &ldquo;{t.quote}&rdquo;
            </p>
            <footer className="mt-9">
              <p className="mono text-[11px] uppercase tracking-[0.22em] text-[#14110E]">
                {t.name}
              </p>
              <p className="mono mt-1.5 text-[10px] uppercase tracking-[0.18em] text-[#8A8578]">
                {t.role} — {t.org}
              </p>
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <p className="mono text-[11px] tracking-[0.22em] text-[#8A8578]">
          <span className="text-[#14110E]">{pad(i + 1)}</span> / {pad(total)}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous testimonial"
            className="grid size-11 place-items-center border border-[#E8E4DC] text-[#14110E] transition-colors duration-300 hover:border-[#14110E] hover:bg-[#14110E] hover:text-[#FAF9F6]"
          >
            <ArrowLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next testimonial"
            className="grid size-11 place-items-center border border-[#E8E4DC] text-[#14110E] transition-colors duration-300 hover:border-[#14110E] hover:bg-[#14110E] hover:text-[#FAF9F6]"
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* all six testimonials remain available to screen readers */}
      <ul className="sr-only">
        {TESTIMONIALS.map((s) => (
          <li key={s.name}>
            {s.quote} — {s.name}, {s.role} at {s.org}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── FAQ — numbered mono list with hairline accordion ─────────────────────────

function FaqList() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="border-b border-[#E8E4DC]">
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="border-t border-[#E8E4DC]">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="group grid w-full grid-cols-[2.25rem_minmax(0,1fr)_2.25rem] items-center gap-x-4 py-5 text-left sm:py-6"
            >
              <span className="mono text-xs tracking-[0.1em] text-[#C8371E]">{pad(i + 1)}</span>
              <span className="text-base font-semibold leading-snug tracking-tight text-[#14110E] sm:text-lg">
                {f.q}
              </span>
              <span
                className={`grid size-8 place-items-center justify-self-end border transition-colors duration-300 ${
                  isOpen
                    ? "border-[#C8371E] bg-[#C8371E] text-[#FAF9F6]"
                    : "border-[#E8E4DC] text-[#14110E] group-hover:border-[#14110E]"
                }`}
              >
                {isOpen ? <Minus size={13} /> : <Plus size={13} />}
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="answer"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pb-6 pl-[3.25rem] text-[15px] leading-relaxed text-[#6E675C]">
                    {f.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

// ─── Footer column ────────────────────────────────────────────────────────────

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; onClick?: () => void; href?: string; wizard?: { family?: string } }[];
}) {
  const { openWizard } = useWizard();
  return (
    <div>
      <p className="mono text-[10px] uppercase tracking-[0.24em] text-white/35">{title}</p>
      <ul className="mt-5 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            {l.href ? (
              <a
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="text-sm text-white/60 transition-colors hover:text-white"
              >
                {l.label}
              </a>
            ) : l.wizard ? (
              <button
                type="button"
                onClick={() => openWizard(l.wizard)}
                className="text-sm text-white/60 transition-colors hover:text-white"
              >
                {l.label}
              </button>
            ) : (
              <button
                type="button"
                onClick={l.onClick}
                className="text-sm text-white/60 transition-colors hover:text-white"
              >
                {l.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
