"use client";

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN 5 — "TERMINAL" · Dark ops-console meets premium infra branding.
// Near-black surfaces, JetBrains Mono readouts, cyan/green status dots, terminal
// window panels, typewriter deploy log, spec-sheet pricing, log-entry social
// proof. Vercel-grade marketing polish with a developer-console accent.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  ArrowRight, Check, ChevronRight, Mail, MapPin, Menu, MessageCircle, Phone, X,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BazionLogo } from "@/components/shared/bits";
import { useCatalog } from "@/hooks/use-catalog";
import { useWizard } from "@/components/site/wizard-v2";
import { grotesk, jetMono, inter } from "./fonts";
import {
  BRAND, WHATSAPP_URL, formatKes, priceLabel, familyFromPrice,
  SERVICE_FAMILIES, TRUST_STATS, TRUST_BADGES, PROCESS_STEPS, WORK_CASES,
  TESTIMONIALS, FAQS, STORY,
  type CatalogOffering, type CatalogPlan,
} from "./data";

// ─── Palette (arbitrary values used throughout) ──────────────────────────────
// base #0A0E12 · panels #0C1219 / #101822 · edges #1C2733
// cyan #2FD8F5 (primary) · green #3DDC97 (operational) · amber #F5B83D · red #FF6B6B

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ─── Motion primitives ───────────────────────────────────────────────────────

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Atoms: cursor, dots, labels, badges ──────────────────────────────────────

/** Blinking block cursor (pure CSS keyframes). */
function Cursor({ color = "#2FD8F5", className = "" }: { color?: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`d5-blink inline-block h-[1.05em] w-[0.55em] translate-y-[0.16em] ${className}`}
      style={{ background: color }}
    />
  );
}

/** Pulsing status dot — green = operational. */
function StatusDot({ color = "#3DDC97", className = "" }: { color?: string; className?: string }) {
  return (
    <span className={`relative inline-flex size-2 shrink-0 ${className}`} aria-hidden>
      <span className="absolute inset-0 animate-ping rounded-full opacity-50" style={{ background: color }} />
      <span className="relative inline-flex size-2 rounded-full" style={{ background: color }} />
    </span>
  );
}

/** Mono uppercase status badge, e.g. "● ONLINE". */
function StatusBadge({
  children, color = "#3DDC97", className = "",
}: { children: React.ReactNode; color?: string; className?: string }) {
  return (
    <span
      className={`mono inline-flex items-center gap-2 rounded border border-[#1C2733] bg-[#101822] px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-slate-300 ${className}`}
    >
      <StatusDot color={color} />
      {children}
    </span>
  );
}

/** Section micro-label with brackets, e.g. "[ SERVICES ]". */
function SysLabel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`mono text-[11px] uppercase tracking-[0.3em] text-[#2FD8F5] ${className}`}>
      <span className="text-slate-600">[</span> {children} <span className="text-slate-600">]</span>
    </p>
  );
}

/** Terminal window panel — title bar with three dots + mono path title. */
function TerminalPanel({
  title, children, className = "", bodyClassName = "", glow = false, titleRight, footer,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  glow?: boolean;
  titleRight?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div
      className={`relative flex h-full flex-col overflow-hidden rounded-lg border bg-[#0C1219] transition-colors duration-300 ${
        glow
          ? "border-[#2FD8F5]/35 shadow-[0_0_60px_-20px_rgba(47,216,245,0.45)]"
          : "border-[#1C2733] hover:border-[#24313F]"
      } ${className}`}
    >
      <div className="flex items-center gap-2.5 border-b border-[#1C2733] bg-[#101822] px-4 py-2.5">
        <span className="flex shrink-0 items-center gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#FF6B6B]/70" />
          <span className="size-2.5 rounded-full bg-[#F5B83D]/70" />
          <span className="size-2.5 rounded-full bg-[#3DDC97]/70" />
        </span>
        <span className="mono min-w-0 flex-1 truncate text-[11px] tracking-wide text-slate-500">{title}</span>
        {titleRight}
      </div>
      <div className={`relative flex-1 ${bodyClassName}`}>{children}</div>
      {footer}
    </div>
  );
}

// ─── Count-up + sparkline (stats) ─────────────────────────────────────────────

function parseStatValue(v: string): { pre: string; num: number; suf: string } {
  const m = /^([^\d.]*)([\d.]+)(.*)$/.exec(v);
  if (!m) return { pre: "", num: NaN, suf: v };
  return { pre: m[1], num: parseFloat(m[2]), suf: m[3] };
}

function useCountUp(target: number, active: boolean, duration = 1300): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active || !Number.isFinite(target)) return;
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      if (reduce) {
        setVal(target);
        return;
      }
      const p = Math.min(1, (t - t0) / duration);
      setVal(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target, duration]);
  return val;
}

const SPARKS: number[][] = [
  [38, 60, 44, 70, 52, 80, 64],
  [46, 40, 58, 50, 68, 60, 84],
  [30, 50, 42, 56, 46, 54, 50],
  [58, 52, 66, 60, 74, 66, 82],
];

/** Tiny CSS sparkline bars — transform-only entrance. */
function SparkBars({ seed, color = "#2FD8F5" }: { seed: number; color?: string }) {
  const bars = SPARKS[seed % SPARKS.length];
  return (
    <div className="flex h-8 items-end gap-1" aria-hidden>
      {bars.map((h, i) => (
        <motion.span
          key={i}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: i * 0.06, ease: "easeOut" }}
          className="w-1.5 origin-bottom rounded-sm"
          style={{ height: `${h}%`, background: color, opacity: 0.3 + (h / 100) * 0.7 }}
        />
      ))}
    </div>
  );
}

function StatPanel({ stat, index }: { stat: { value: string; label: string }; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const { pre, num, suf } = parseStatValue(stat.value);
  const v = useCountUp(num, inView);
  const shown = Number.isFinite(num)
    ? `${pre}${num % 1 !== 0 ? v.toFixed(1) : Math.round(v).toLocaleString("en-US")}${suf}`
    : stat.value;
  const key = stat.label.toLowerCase().replace(/[^a-z]+/g, "_");
  return (
    <div ref={ref} className="bg-[#0B1016] p-6 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <span className="mono truncate text-[10px] uppercase tracking-[0.2em] text-slate-500">{key}</span>
        <StatusDot />
      </div>
      <p className="mono mt-4 text-3xl font-medium tracking-tight text-[#2FD8F5] sm:text-4xl">{shown}</p>
      <div className="mt-5 flex items-end justify-between gap-3">
        <p className="max-w-[11rem] text-[12px] leading-snug text-slate-400">{stat.label}</p>
        <SparkBars seed={index} />
      </div>
    </div>
  );
}

// ─── Hero deploy log (typewriter) ─────────────────────────────────────────────

interface LogLine {
  kind: "cmd" | "sys" | "ok" | "done";
  text: string;
}

const DEPLOY_LOG: LogLine[] = [
  { kind: "cmd", text: "bazion deploy amani-interiors --region nbo" },
  { kind: "sys", text: "compiling design tokens... 412 modules" },
  { kind: "ok", text: "SSL certificate issued" },
  { kind: "ok", text: "M-Pesa STK endpoint live" },
  { kind: "ok", text: "Lighthouse 98/100 · TTI 0.9s" },
  { kind: "ok", text: "daily backups scheduled" },
  { kind: "done", text: "deployment operational" },
];

/** Pseudo-timestamps for the testimonial log entries (deterministic). */
const LOG_MONTHS = ["2026/04", "2026/03", "2026/01", "2025/12", "2026/02", "2025/11"];

function LogPrefix({ kind, dim = false }: { kind: LogLine["kind"]; dim?: boolean }) {
  const op = dim ? "opacity-40" : "";
  if (kind === "cmd") return <span className={`mono shrink-0 text-[#3DDC97] ${op}`} aria-hidden>$</span>;
  if (kind === "ok")
    return <Check size={13} strokeWidth={2.5} className={`mt-[3px] shrink-0 text-[#3DDC97] ${op}`} aria-hidden />;
  if (kind === "sys") return <span className={`mono shrink-0 text-[#F5B83D] ${op}`} aria-hidden>*</span>;
  return (
    <span className={`mt-[5px] shrink-0 ${op}`} aria-hidden>
      <StatusDot />
    </span>
  );
}

function LogRow({ line }: { line: LogLine }) {
  const tone =
    line.kind === "cmd"
      ? "text-slate-200"
      : line.kind === "ok"
        ? "text-slate-400"
        : line.kind === "sys"
          ? "text-slate-500"
          : "text-[#3DDC97]";
  return (
    <div className="flex items-start gap-2.5">
      <LogPrefix kind={line.kind} />
      <span className={`mono text-[12.5px] leading-5 ${tone}`}>{line.text}</span>
    </div>
  );
}

function DeployTerminal() {
  const [doneCount, setDoneCount] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<"typing" | "hold">("typing");
  const [showStatic, setShowStatic] = useState(false);

  useEffect(() => {
    // prefers-reduced-motion: dump the finished log statically (async to satisfy
    // the set-state-in-effect lint rule — one frame of typing UI at most)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setShowStatic(true), 0);
      return () => clearTimeout(t);
    }
    let li = 0;
    let ch = 0;
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    const step = () => {
      if (cancelled) return;
      const line = DEPLOY_LOG[li];
      if (!line) {
        setPhase("hold");
        timer = setTimeout(() => {
          if (cancelled) return;
          li = 0;
          ch = 0;
          setDoneCount(0);
          setTyped("");
          setPhase("typing");
          step();
        }, 6500);
        return;
      }
      ch += 1;
      setTyped(line.text.slice(0, ch));
      if (ch < line.text.length) {
        timer = setTimeout(step, 22 + Math.random() * 30);
      } else {
        timer = setTimeout(() => {
          if (cancelled) return;
          setDoneCount(li + 1);
          setTyped("");
          li += 1;
          ch = 0;
          step();
        }, line.kind === "cmd" ? 650 : 320);
      }
    };
    step();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const current = phase === "typing" ? DEPLOY_LOG[doneCount] : undefined;

  return (
    <TerminalPanel
      title="bazion@web:~/deploy"
      glow
      footer={
        <div className="flex items-center justify-between border-t border-[#1C2733] bg-[#101822] px-4 py-2">
          <span className="mono inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-slate-500">
            <StatusDot /> nbo-1 · edge · online
          </span>
          <span className="mono text-[10px] text-slate-600">42ms</span>
        </div>
      }
    >
      <div className="d5-scan flex min-h-[268px] flex-col gap-3 p-5 sm:p-6">
        {showStatic ? (
          <>
            {DEPLOY_LOG.map((l, i) => (
              <LogRow key={i} line={l} />
            ))}
            <div className="flex items-center gap-2.5 pt-1">
              <span className="mono text-[#3DDC97]" aria-hidden>$</span>
              <Cursor />
            </div>
          </>
        ) : (
          <>
            {DEPLOY_LOG.slice(0, doneCount).map((l, i) => (
              <LogRow key={i} line={l} />
            ))}
            {current && (
              <div className="flex items-start gap-2.5">
                <LogPrefix kind={current.kind} dim />
                <span className="mono text-[12.5px] leading-5 text-slate-200">
                  {typed}
                  <Cursor className="ml-0.5" />
                </span>
              </div>
            )}
            {phase === "hold" && (
              <div className="flex items-center gap-2.5 pt-1">
                <span className="mono text-[#3DDC97]" aria-hidden>$</span>
                <Cursor />
              </div>
            )}
          </>
        )}
      </div>
    </TerminalPanel>
  );
}

// ─── Command CTA button ───────────────────────────────────────────────────────

function CommandButton({
  label, onClick, variant = "primary", full, className = "",
}: {
  label: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  full?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`mono group inline-flex items-center justify-center gap-2.5 rounded-md px-6 py-3.5 text-[12.5px] uppercase tracking-[0.1em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2FD8F5]/60 ${
        variant === "primary"
          ? "border border-[#2FD8F5] bg-[#2FD8F5]/10 text-[#2FD8F5] shadow-[0_0_26px_-8px_rgba(47,216,245,0.55)] hover:bg-[#2FD8F5] hover:text-[#052430] hover:shadow-[0_0_40px_-8px_rgba(47,216,245,0.75)]"
          : "border border-[#1C2733] bg-transparent text-slate-300 hover:border-[#3DDC97]/50 hover:text-[#3DDC97]"
      } ${full ? "w-full" : ""} ${className}`}
    >
      {label}
      <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
    </button>
  );
}

// ─── Section shells ───────────────────────────────────────────────────────────

function Section({ id, className = "", children }: { id?: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-24 px-4 py-20 sm:px-6 md:py-28 ${className}`}>
      <div className="mx-auto max-w-7xl">{children}</div>
    </section>
  );
}

function SectionHeader({ label, title, sub }: { label: string; title: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <Reveal className="max-w-2xl">
      <SysLabel>{label}</SysLabel>
      <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">{title}</h2>
      {sub ? <p className="mt-4 text-[15px] leading-relaxed text-slate-400">{sub}</p> : null}
    </Reveal>
  );
}

// ─── Design ───────────────────────────────────────────────────────────────────

export default function TerminalDesign() {
  const { offerings, plans } = useCatalog();
  const { openWizard } = useWizard();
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
    { id: "services", label: "services" },
    { id: "pricing", label: "pricing" },
    { id: "about", label: "about" },
    { id: "work", label: "work" },
    { id: "faq", label: "faq" },
    { id: "contact", label: "contact" },
  ];

  // dynamic price teaser for the hero
  const heroTeaser = useMemo(() => {
    const parts: string[] = [];
    const w = familyFromPrice("WEBSITE", offerings, plans);
    if (w) parts.push(`websites from ${formatKes(w.price)}${w.period === "one-time" ? " one-time" : "/mo"}`);
    const h = familyFromPrice("HOSTING", offerings, plans);
    if (h) parts.push(`hosting from ${formatKes(h.price)}/mo`);
    const c = familyFromPrice("CARE", offerings, plans);
    if (c) parts.push(`care from ${formatKes(c.price)}/mo`);
    return parts.join("   ·   ");
  }, [offerings, plans]);

  return (
    <div
      className={`${grotesk.variable} ${jetMono.variable} ${inter.variable} d5-root flex min-h-screen flex-col bg-[#0A0E12] text-slate-300 antialiased selection:bg-[#2FD8F5]/25 selection:text-slate-50`}
    >
      {/* scoped typography: grotesk display + inter body + jet mono readouts */}
      <style>{`
        .d5-root { font-family: var(--f-inter), ui-sans-serif, system-ui, sans-serif; }
        .d5-root h1, .d5-root h2, .d5-root h3 {
          font-family: var(--f-grotesk), var(--f-inter), ui-sans-serif, system-ui, sans-serif;
        }
        .d5-root .mono {
          font-family: var(--f-jet), ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        }
        @keyframes d5-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
        .d5-blink { animation: d5-blink 1.06s step-end infinite; }
        .d5-dots {
          background-image: radial-gradient(circle, rgba(47,216,245,0.13) 1px, transparent 1.4px);
          background-size: 26px 26px;
        }
        .d5-scan {
          background-image: repeating-linear-gradient(0deg, rgba(148,163,184,0.028) 0px, rgba(148,163,184,0.028) 1px, transparent 1px, transparent 3px);
        }
        .d5-root ::-webkit-scrollbar { width: 8px; height: 8px; }
        .d5-root ::-webkit-scrollbar-track { background: #0A0E12; }
        .d5-root ::-webkit-scrollbar-thumb { background: #1C2733; border-radius: 4px; }
        .d5-root ::-webkit-scrollbar-thumb:hover { background: rgba(47,216,245,0.4); }
      `}</style>

      {/* ─── Header ──────────────────────────────────────────────────────────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled
            ? "border-[#1C2733] bg-[#0A0E12]/92 backdrop-blur-md"
            : "border-transparent bg-[#0A0E12]/55 backdrop-blur-sm"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#/" aria-label="Bazion Web home" className="shrink-0">
            <BazionLogo height={34} tone="dark" />
          </a>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {navItems.map((n) => (
              <button
                key={n.id}
                onClick={() => scrollToId(n.id)}
                className={`mono py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                  active === n.id ? "text-[#2FD8F5]" : "text-slate-500 hover:text-slate-200"
                }`}
              >
                <span className={active === n.id ? "" : "invisible"} aria-hidden>[ </span>
                {n.label}
                <span className={active === n.id ? "" : "invisible"} aria-hidden> ]</span>
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="mono hidden items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-slate-500 transition-colors hover:text-[#3DDC97] md:inline-flex"
            >
              <MessageCircle size={14} className="text-[#3DDC97]" aria-hidden /> whatsapp
            </a>
            <button
              onClick={() => openWizard()}
              className="mono hidden items-center gap-2 rounded-md border border-[#2FD8F5]/60 bg-[#2FD8F5]/10 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#2FD8F5] shadow-[0_0_20px_-4px_rgba(47,216,245,0.4)] transition-all hover:bg-[#2FD8F5] hover:text-[#052430] sm:inline-flex"
            >
              <span aria-hidden>$</span> start_project
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="rounded-md border border-[#1C2733] p-2 text-slate-300 transition-colors hover:border-[#2FD8F5]/50 hover:text-[#2FD8F5] lg:hidden"
            >
              {mobileOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#1C2733] bg-[#0A0E12] px-4 py-5 sm:px-6 lg:hidden">
            <div className="flex flex-col gap-0.5">
              {navItems.map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    scrollToId(n.id);
                    setMobileOpen(false);
                  }}
                  className="mono flex items-center gap-2.5 py-2.5 text-left text-[12px] uppercase tracking-[0.16em] text-slate-400 transition-colors hover:text-[#2FD8F5]"
                >
                  <span className="text-slate-600" aria-hidden>$</span> {n.label}
                </button>
              ))}
              <div className="mt-4 flex flex-col gap-2.5">
                <CommandButton
                  full
                  label="> start_project"
                  onClick={() => {
                    setMobileOpen(false);
                    openWizard();
                  }}
                />
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mono inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#1C2733] px-6 py-3.5 text-[12.5px] uppercase tracking-[0.1em] text-slate-300 transition-colors hover:border-[#3DDC97]/50 hover:text-[#3DDC97]"
                >
                  <MessageCircle size={15} aria-hidden /> whatsapp --chat
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ─── Hero ──────────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden px-4 pb-20 pt-28 sm:px-6 md:pt-36">
          {/* backdrop: dot grid + cyan bloom */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="d5-dots absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_80%_65%_at_50%_0%,black,transparent)]" />
            <div className="absolute -top-44 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-[#2FD8F5]/[0.07] blur-3xl" />
            <div className="absolute -right-40 top-64 size-[420px] rounded-full bg-[#3DDC97]/[0.04] blur-3xl" />
          </div>

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-16">
            <div>
              <Reveal>
                <p className="mono text-[12px] text-slate-500 sm:text-[13px]">
                  <span className="text-[#3DDC97]">bazion@web:~$</span> ./launch --business
                </p>
              </Reveal>
              <Reveal delay={0.08}>
                <h1 className="mt-5 max-w-xl text-[2.6rem] font-bold leading-[1.06] tracking-tight text-slate-100 sm:text-6xl xl:text-[4.35rem]">
                  Your website, <span className="text-[#2FD8F5]">deployed</span> like software.
                </h1>
              </Reveal>
              <Reveal delay={0.16}>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
                  Websites, online stores and custom systems — engineered to a spec, priced honestly
                  up front, hosted on fast infrastructure and supported by humans who answer.
                  From <span className="mono text-slate-200">{formatKes(29500)}</span> one-time.
                </p>
              </Reveal>
              <Reveal delay={0.24} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <CommandButton label="> initiate_project" onClick={() => openWizard()} />
                <CommandButton variant="ghost" label="cat packages.md --prices" onClick={() => scrollToId("pricing")} />
              </Reveal>
              <Reveal delay={0.3}>
                <p className="mono mt-7 text-[11.5px] leading-relaxed text-slate-500">{heroTeaser}</p>
              </Reveal>
              <Reveal delay={0.36} className="mt-5 flex flex-wrap gap-2.5">
                <StatusBadge>M-Pesa accepted</StatusBadge>
                <StatusBadge>reply &lt; 24h</StatusBadge>
                <StatusBadge color="#2FD8F5">99.9% uptime</StatusBadge>
              </Reveal>
            </div>

            <Reveal delay={0.2} className="relative">
              <DeployTerminal />
              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-5 -left-3 z-10 hidden md:block"
                aria-hidden
              >
                <div className="mono flex items-center gap-2.5 rounded-lg border border-[#1C2733] bg-[#101822] px-4 py-2.5 text-[11px] text-slate-300 shadow-[0_18px_44px_-16px_rgba(0,0,0,0.85)]">
                  <StatusDot /> uptime nbo-1 — 99.99%
                </div>
              </motion.div>
            </Reveal>
          </div>
        </section>

        {/* ─── Trust stats ──────────────────────────────────────────────────── */}
        <section className="border-y border-[#1C2733] bg-[#0B1016]">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-2 gap-px bg-[#1C2733] md:grid-cols-4">
              {TRUST_STATS.map((s, i) => (
                <StatPanel key={s.label} stat={s} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* ─── Services ────────────────────────────────────────────────────── */}
        <Section id="services">
          <SectionHeader
            label="services"
            title="Everything your business runs on"
            sub="Six service lines, one console — build, host and grow without juggling vendors or losing the receipts."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_FAMILIES.map((f, i) => (
              <Reveal key={f.id} delay={(i % 3) * 0.07} className="h-full">
                <TerminalPanel title={`~/${f.id}`}>
                  <div className="flex h-full flex-col p-5 sm:p-6">
                    <div className="flex items-start justify-between">
                      <span className="grid size-10 place-items-center rounded border border-[#1C2733] bg-[#101822] text-[#2FD8F5]">
                        <f.icon size={18} strokeWidth={1.8} aria-hidden />
                      </span>
                      <StatusDot />
                    </div>
                    <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-slate-100">{f.title}</h3>
                    <p className="mt-2 flex-1 text-[13px] leading-relaxed text-slate-400">{f.blurb}</p>
                    <p className="mono mt-4 text-[12px] text-[#2FD8F5]">{f.fromLabel(offerings, plans)}</p>
                    <button
                      onClick={() => scrollToId("pricing")}
                      className="mono group mt-4 inline-flex items-center gap-1.5 self-start text-[11px] uppercase tracking-[0.14em] text-slate-500 transition-colors hover:text-[#2FD8F5]"
                    >
                      <span aria-hidden>$</span> open --packages
                      <ChevronRight size={12} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </button>
                  </div>
                </TerminalPanel>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* ─── Pricing ─────────────────────────────────────────────────────── */}
        <PricingSection offerings={offerings} plans={plans} />

        {/* ─── About: history, mission & vision ───────────────────────────── */}
        <Section id="about">
          <SectionHeader
            label="company"
            title="Our History, Mission & Vision"
          />
          <Reveal delay={0.1} className="mt-10">
            <TerminalPanel title="bazion@web:~/company" glow>
              <div className="p-6 sm:p-9 lg:p-11">
                <p className="mono text-[13px] text-slate-500">
                  <span className="text-[#3DDC97]" aria-hidden>$</span> cat history.txt
                </p>
                <p className="mt-5 max-w-3xl text-[16px] leading-relaxed text-slate-300 sm:text-lg">
                  {STORY.history}
                </p>

                <div className="mt-10 grid gap-5 md:grid-cols-2">
                  <div className="rounded-lg border border-[#1C2733] bg-[#101822] p-6 sm:p-7">
                    <p className="mono text-[12px] text-slate-500">
                      <span className="text-[#3DDC97]" aria-hidden>$</span> cat mission.md
                    </p>
                    <h3 className="mt-3 text-xl font-semibold tracking-tight text-slate-100">Mission</h3>
                    <span className="mt-3 block h-px w-10 bg-[#3DDC97]" aria-hidden />
                    <p className="mt-4 text-[14px] leading-relaxed text-slate-400">{STORY.mission}</p>
                  </div>
                  <div className="rounded-lg border border-[#1C2733] bg-[#101822] p-6 sm:p-7">
                    <p className="mono text-[12px] text-slate-500">
                      <span className="text-[#3DDC97]" aria-hidden>$</span> cat vision.md
                    </p>
                    <h3 className="mt-3 text-xl font-semibold tracking-tight text-slate-100">Vision</h3>
                    <span className="mt-3 block h-px w-10 bg-[#2FD8F5]" aria-hidden />
                    <p className="mt-4 text-[14px] leading-relaxed text-slate-400">{STORY.vision}</p>
                  </div>
                </div>

                <p className="mono mt-10 text-[13px] text-slate-500">
                  <span className="text-[#3DDC97]" aria-hidden>$</span> cat values.txt
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {STORY.values.map((v, i) => (
                    <div key={v.title} className="rounded-lg border border-[#1C2733] bg-[#0C1219] p-5">
                      <p className="mono text-[11px] text-[#2FD8F5]">0{i + 1}</p>
                      <h4 className="mt-2 text-[15px] font-semibold tracking-tight text-slate-100">{v.title}</h4>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">{v.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </TerminalPanel>
          </Reveal>
        </Section>

        {/* ─── Process pipeline ────────────────────────────────────────────── */}
        <Section>
          <SectionHeader
            label="pipeline"
            title="From idea to online"
            sub="A four-stage deploy pipeline with sign-offs built in — nothing goes live without your approval."
          />
          <div className="relative mt-12">
            {/* connectors: horizontal on desktop, vertical on mobile */}
            <div aria-hidden className="absolute inset-x-5 top-5 hidden border-t border-dashed border-[#2FD8F5]/25 md:block" />
            <div aria-hidden className="absolute bottom-5 left-5 top-5 w-px bg-[#1C2733] md:hidden" />
            <div className="grid gap-10 md:grid-cols-4 md:gap-8">
              {PROCESS_STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.08} className="relative flex gap-5 md:block">
                  <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-[#1C2733] bg-[#0C1219] shadow-[0_0_18px_-6px_rgba(47,216,245,0.4)]">
                    <StatusDot />
                  </span>
                  <div className="md:mt-5">
                    <p className="mono text-[10px] uppercase tracking-[0.22em] text-[#2FD8F5]">stage {s.n}</p>
                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-slate-100">{s.title}</h3>
                    <p className="mono mt-1.5 text-[11px] uppercase tracking-[0.1em] text-[#F5B83D]">{s.duration}</p>
                    <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-slate-400">{s.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal className="mt-12">
            <CommandButton label="> initiate_project" onClick={() => openWizard()} />
          </Reveal>
        </Section>

        {/* ─── Work: incident reports ──────────────────────────────────────── */}
        <Section id="work" className="border-y border-[#1C2733] bg-[#0B1016]">
          <SectionHeader
            label="case files"
            title="Results our clients can measure"
            sub="Four incident reports from the field — the problem, the fix, and the number that moved."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {WORK_CASES.map((w, i) => {
              const slug = w.client.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
              return (
                <Reveal key={w.client} delay={(i % 2) * 0.08} className="h-full">
                  <TerminalPanel title={`~/incidents/${slug}`}>
                    <div className="flex h-full flex-col p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-3">
                        <StatusBadge>resolved</StatusBadge>
                        <span className="mono text-[10px] uppercase tracking-[0.16em] text-slate-500">{w.sector}</span>
                      </div>
                      <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-100">{w.client}</h3>
                      <p className="mono mt-1 text-[10px] uppercase tracking-[0.16em] text-slate-500">{w.service}</p>
                      <p className="mt-4 text-[13px] leading-relaxed text-slate-400">
                        <span className="mono text-[#F5B83D]">report:</span> {w.problem}
                      </p>
                      <p className="mt-2.5 flex items-start gap-2 text-[13px] leading-relaxed text-slate-300">
                        <Check size={14} strokeWidth={2.5} className="mt-[3px] shrink-0 text-[#3DDC97]" aria-hidden />
                        <span>
                          <span className="mono text-[#3DDC97]">fix:</span> {w.result}
                        </span>
                      </p>
                      <div className="mt-5 flex items-end justify-between gap-4 border-t border-[#1C2733] pt-4">
                        <p className="mono text-3xl font-medium tracking-tight text-[#2FD8F5] sm:text-4xl">{w.metric}</p>
                        <p className="mono max-w-[10rem] text-right text-[10px] uppercase leading-snug tracking-[0.12em] text-slate-500">
                          {w.metricLabel}
                        </p>
                      </div>
                    </div>
                  </TerminalPanel>
                </Reveal>
              );
            })}
          </div>
        </Section>

        {/* ─── Testimonials: client logs ────────────────────────────────────── */}
        <Section>
          <SectionHeader
            label="client logs"
            title="What the logs say"
            sub="Six verified entries from clients who shipped with us — and stayed on a care plan."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={(i % 3) * 0.07} className="h-full">
                <div className="flex h-full flex-col rounded-lg border border-[#1C2733] bg-[#0C1219] p-6 transition-colors hover:border-[#24313F]">
                  <div className="flex items-center justify-between gap-3 border-b border-[#1C2733] pb-3.5">
                    <span className="mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                      log/{LOG_MONTHS[i % LOG_MONTHS.length]} — verified
                    </span>
                    <StatusDot />
                  </div>
                  <p className="mt-4 flex-1 text-[14px] leading-relaxed text-slate-300">&ldquo;{t.quote}&rdquo;</p>
                  <div className="mt-5 flex items-center gap-3 border-t border-[#1C2733] pt-4">
                    <span className="mono grid size-9 shrink-0 place-items-center rounded border border-[#2FD8F5]/30 bg-[#2FD8F5]/10 text-[11px] text-[#2FD8F5]">
                      {t.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-slate-200">{t.name}</p>
                      <p className="mono truncate text-[10px] uppercase tracking-[0.12em] text-slate-500">
                        {t.role} · {t.org}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* ─── FAQ: manual pages ───────────────────────────────────────────── */}
        <Section id="faq" className="border-y border-[#1C2733] bg-[#0B1016]">
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <SysLabel>[ manual ]</SysLabel>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
                Frequently asked
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
                The manual pages for doing business with us — payments, ownership, timelines and guarantees.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-9">
              <TerminalPanel title="bazion@web:~/faq">
                <div className="p-4 sm:p-6">
                  <Accordion type="single" collapsible className="border-t border-[#1C2733]">
                    {FAQS.map((f, i) => (
                      <AccordionItem key={i} value={`q-${i}`} className="border-b border-[#1C2733]">
                        <AccordionTrigger className="py-5 text-left hover:no-underline [&>svg]:text-slate-500 [&[data-state=open]>svg]:text-[#2FD8F5]">
                          <span className="flex items-baseline gap-3 text-left">
                            <span className="mono shrink-0 text-[13px] text-[#2FD8F5]" aria-hidden>
                              &gt;
                            </span>
                            <span className="text-[15px] font-medium leading-snug text-slate-200">{f.q}</span>
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="pb-5 pl-6 text-[13.5px] leading-relaxed text-slate-400">
                          {f.a}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </TerminalPanel>
            </Reveal>
          </div>
        </Section>

        {/* ─── CTA ─────────────────────────────────────────────────────────── */}
        <section className="px-4 py-20 sm:px-6 md:py-24">
          <Reveal className="mx-auto max-w-5xl">
            <div className="relative overflow-hidden rounded-xl border border-[#2FD8F5]/25 bg-[#0C1219] shadow-[0_0_90px_-35px_rgba(47,216,245,0.4)]">
              <div aria-hidden className="d5-dots absolute inset-0 opacity-50" />
              <div aria-hidden className="absolute -top-24 left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-[#2FD8F5]/[0.08] blur-3xl" />
              <div className="relative flex flex-col items-center px-6 py-14 text-center sm:px-12 sm:py-16">
                <p className="mono text-[12px] text-slate-500">
                  <span className="text-[#3DDC97]" aria-hidden>$</span> bazion start --your-business
                </p>
                <h2 className="mt-5 max-w-2xl text-3xl font-bold tracking-tight text-slate-100 sm:text-5xl">
                  Ready when you are<span className="text-[#2FD8F5]">.</span>
                </h2>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400">
                  Configure your project in five minutes and see the full price before you talk to
                  anyone — or ping us on WhatsApp and we will take it from there.
                </p>
                <div className="mt-9 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
                  <CommandButton label="> initiate_project" onClick={() => openWizard()} />
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="mono inline-flex items-center justify-center gap-2 rounded-md border border-[#1C2733] px-6 py-3.5 text-[12.5px] uppercase tracking-[0.1em] text-slate-300 transition-colors hover:border-[#3DDC97]/50 hover:text-[#3DDC97]"
                  >
                    <MessageCircle size={15} aria-hidden /> whatsapp --chat
                  </a>
                </div>
                <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
                  <StatusBadge>reply &lt; 24h</StatusBadge>
                  <StatusBadge color="#2FD8F5">m-pesa accepted</StatusBadge>
                  <StatusBadge color="#F5B83D">14-day money-back</StatusBadge>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ─── Contact ─────────────────────────────────────────────────────── */}
        <Section id="contact" className="border-t border-[#1C2733]">
          <SectionHeader
            label="contact"
            title="Open a channel"
            sub="Prefer email, a quick call or WhatsApp? We reply to every message within 24 hours — usually much faster."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
            <Reveal className="h-full">
              <TerminalPanel title="bazion@web:~/contact">
                <div className="p-5 sm:p-7">
                  <h3 className="text-xl font-semibold tracking-tight text-slate-100">Talk to a human</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-slate-400">
                    Nairobi-based, working your hours. Pick whichever channel suits you.
                  </p>
                  <div className="mt-5 space-y-1">
                    <ContactRow icon={<Mail size={15} aria-hidden />} k="mail" v={BRAND.email} href={`mailto:${BRAND.email}`} />
                    <ContactRow icon={<Phone size={15} aria-hidden />} k="tel" v={BRAND.phone} href={`tel:${BRAND.phone.replace(/\s/g, "")}`} />
                    <ContactRow icon={<MapPin size={15} aria-hidden />} k="geo" v={`${BRAND.location} — EAT (UTC+3)`} />
                    <ContactRow icon={<MessageCircle size={15} aria-hidden />} k="wa" v="WhatsApp — online now" href={WHATSAPP_URL} />
                  </div>
                </div>
              </TerminalPanel>
            </Reveal>
            <Reveal delay={0.08} className="h-full">
              <div className="flex h-full flex-col rounded-lg border border-[#1C2733] bg-[#0C1219] p-7 sm:p-8">
                <p className="mono text-[12px] text-slate-500">
                  <span className="text-[#3DDC97]" aria-hidden>$</span> bazion init --your-project
                </p>
                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-slate-100">
                  Start configuring right now
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-slate-400">
                  The project builder shows real prices as you go — most people finish in under five
                  minutes, and nothing is charged until you approve the quote.
                </p>
                <ul className="mt-6 grid flex-1 content-start gap-2.5 sm:grid-cols-2">
                  {TRUST_BADGES.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-[13px] text-slate-300">
                      <Check size={14} strokeWidth={2.5} className="mt-[3px] shrink-0 text-[#3DDC97]" aria-hidden />
                      {b}
                    </li>
                  ))}
                </ul>
                <div className="mt-7">
                  <CommandButton full label="> run wizard" onClick={() => openWizard()} />
                </div>
              </div>
            </Reveal>
          </div>
        </Section>
      </main>

      {/* ─── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="mt-auto border-t border-[#1C2733] bg-[#070A0D] px-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-14 sm:px-6">
        <div className="mx-auto max-w-7xl">
          {/* brand block */}
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-sm">
              <BazionLogo height={52} tone="dark" />
              <p className="mt-5 text-[13px] leading-relaxed text-slate-500">
                Honest web development, hosting and maintenance for Kenyan businesses — since{" "}
                {STORY.founded}. Your domain, your code, your data.
              </p>
            </div>
            <div className="mono inline-flex items-center gap-2.5 self-start rounded border border-[#1C2733] bg-[#0C1219] px-3.5 py-2.5 text-[10px] uppercase tracking-[0.16em] text-slate-400">
              <StatusDot /> all systems operational
            </div>
          </div>

          {/* link columns */}
          <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
            <FooterCol
              title="Services"
              links={SERVICE_FAMILIES.map((f) => ({ label: f.title, onClick: () => scrollToId("pricing") }))}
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
                { label: "Browse add-ons", wizard: { family: "ADDON" } },
              ]}
            />
            <div>
              <p className="mono text-[10px] uppercase tracking-[0.24em] text-slate-500">Contact</p>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a href={`mailto:${BRAND.email}`} className="mono text-[12px] text-slate-400 transition-colors hover:text-[#2FD8F5]">
                    {BRAND.email}
                  </a>
                </li>
                <li>
                  <a href={`tel:${BRAND.phone.replace(/\s/g, "")}`} className="mono text-[12px] text-slate-400 transition-colors hover:text-[#2FD8F5]">
                    {BRAND.phone}
                  </a>
                </li>
                <li className="mono text-[12px] text-slate-400">{BRAND.location}</li>
                <li>
                  <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="mono text-[12px] text-slate-400 transition-colors hover:text-[#3DDC97]">
                    whatsapp --chat
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* bottom row */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#141C26] pt-6 sm:flex-row sm:items-center">
            <p className="mono text-[11px] text-slate-600">
              © {new Date().getFullYear()} {BRAND.name} — {BRAND.motto}
            </p>
            <p className="mono flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-2">
                <StatusDot /> all systems operational
              </span>
              <span aria-hidden>·</span>
              <span>client portal</span>
              <span aria-hidden>·</span>
              <a href="#/login" className="text-[#2FD8F5]/80 underline-offset-4 transition-colors hover:text-[#2FD8F5] hover:underline">
                log in →
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Contact row (ssh-style entry) ────────────────────────────────────────────

function ContactRow({ icon, k, v, href }: { icon: React.ReactNode; k: string; v: string; href?: string }) {
  const inner = (
    <>
      <span className="mono w-12 shrink-0 pt-0.5 text-[12px] text-slate-500" aria-hidden>
        $ {k}
      </span>
      <span className="flex min-w-0 items-center gap-2.5 text-[13.5px] text-slate-300">
        <span className="shrink-0 text-[#3DDC97]">{icon}</span>
        <span className="truncate">{v}</span>
      </span>
    </>
  );
  const cls =
    "flex items-center gap-3 rounded-md px-3 py-3 transition-colors hover:bg-[#101822] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2FD8F5]/60";
  return href ? (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

// ─── Footer column ────────────────────────────────────────────────────────────

interface FooterLink {
  label: string;
  onClick?: () => void;
  href?: string;
  wizard?: { family?: string };
}

function FooterCol({ title, links }: { title: string; links: FooterLink[] }) {
  const { openWizard } = useWizard();
  return (
    <div>
      <p className="mono text-[10px] uppercase tracking-[0.24em] text-slate-500">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            {l.href ? (
              <a
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="text-[13px] text-slate-400 transition-colors hover:text-[#2FD8F5]"
              >
                {l.label}
              </a>
            ) : l.wizard ? (
              <button
                onClick={() => openWizard(l.wizard)}
                className="text-[13px] text-slate-400 transition-colors hover:text-[#2FD8F5]"
              >
                {l.label}
              </button>
            ) : (
              <button onClick={l.onClick} className="text-[13px] text-slate-400 transition-colors hover:text-[#2FD8F5]">
                {l.label}
              </button>
            )}
          </li>
        ))}
      </ul>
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
  const webFrom = familyFromPrice("WEBSITE", offerings, plans);

  return (
    <section id="pricing" className="scroll-mt-24 border-y border-[#1C2733] bg-[#0B1016] px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-7xl">
        <Reveal className="max-w-2xl">
          <SysLabel>packages</SysLabel>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl md:text-[2.75rem]">
            Packages &amp; pricing, on the record
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
            Every price below is final — the same numbers the project builder shows. One-time builds,
            monthly plans, KES throughout. Websites from{" "}
            <span className="mono text-slate-200">
              {webFrom ? priceLabel(webFrom.price, webFrom.period) : priceLabel(29500, "one-time")}
            </span>
            .
          </p>
        </Reveal>

        {/* prompt line */}
        <Reveal delay={0.06} className="mt-10">
          <p className="mono text-[12px] text-slate-500">
            <span className="text-[#3DDC97]">bazion@web:~$</span> ls ./packages --family={current.id}
            <Cursor className="ml-1.5" />
          </p>
        </Reveal>

        {/* terminal tab bar */}
        <div className="mono mt-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#1C2733] bg-[#0C1219] p-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-pressed={tab === t.id}
              className={`rounded border px-3.5 py-2 text-[11.5px] tracking-[0.02em] transition-all ${
                tab === t.id
                  ? "border-[#2FD8F5]/40 bg-[#2FD8F5]/10 text-[#2FD8F5]"
                  : "border-transparent text-slate-500 hover:bg-[#101822] hover:text-slate-200"
              }`}
            >
              <span className="text-slate-600" aria-hidden>
                ./
              </span>
              {t.id}
            </button>
          ))}
        </div>
        <p className="mono mt-3 text-[11px] text-slate-600" aria-live="polite">
          → {list.length} {isPlans ? "plans · SLA-backed" : "packages · prices final · KES only"}
        </p>

        {/* spec-sheet cards */}
        <div
          className={`mt-8 grid gap-5 ${
            list.length > 3 ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {list.map((item, i) => (
            <Reveal key={item.name} delay={i * 0.05} className="h-full">
              {isPlans ? <PlanCard p={item as CatalogPlan} /> : <OfferingCard o={item as CatalogOffering} />}
            </Reveal>
          ))}
        </div>

        {/* add-on teaser */}
        <Reveal className="mt-10">
          <div className="flex flex-col items-start justify-between gap-5 rounded-lg border border-[#1C2733] bg-[#0C1219] p-6 sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="mono text-[13px] text-slate-200">
                +40 ADD-ONS AVAILABLE <span className="text-slate-500">— $ addons --list</span>
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-500">
                Domains from {formatKes(1500)}/yr · SEO from {formatKes(4500)} · M-Pesa integration{" "}
                {formatKes(18500)} · Logo &amp; brand {formatKes(12000)}
              </p>
            </div>
            <button
              onClick={() => openWizard({ family: "ADDON" })}
              className="mono inline-flex shrink-0 items-center gap-2 rounded-md border border-[#2FD8F5]/60 bg-[#2FD8F5]/10 px-5 py-3 text-[11.5px] uppercase tracking-[0.1em] text-[#2FD8F5] transition-all hover:bg-[#2FD8F5] hover:text-[#052430]"
            >
              <span aria-hidden>$</span> browse_addons
            </button>
          </div>
        </Reveal>

        {/* trust row */}
        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          {TRUST_BADGES.map((b) => (
            <StatusBadge key={b}>{b}</StatusBadge>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Spec-sheet cards ─────────────────────────────────────────────────────────

function PopularBadge() {
  return (
    <span className="mono absolute -top-2.5 left-5 inline-flex items-center gap-1.5 rounded border border-[#2FD8F5]/50 bg-[#0A0E12] px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-[#2FD8F5]">
      <StatusDot color="#2FD8F5" /> most popular
    </span>
  );
}

function OfferingCard({ o }: { o: CatalogOffering }) {
  const { openWizard } = useWizard();
  const popular = !!o.popular;
  const quote = o.billingPeriod === "quote";
  const free = o.priceKes === 0;
  return (
    <div
      className={`relative flex h-full flex-col rounded-lg border bg-[#0C1219] p-6 transition-all duration-300 hover:-translate-y-1 ${
        popular
          ? "border-[#2FD8F5]/60 shadow-[0_0_36px_-14px_rgba(47,216,245,0.4)]"
          : "border-[#1C2733] hover:border-[#2FD8F5]/35 hover:shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)]"
      }`}
    >
      {popular && <PopularBadge />}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold leading-tight tracking-tight text-slate-100">{o.name}</h3>
          <p className="mt-1 text-[12px] text-slate-500">{o.tagline}</p>
        </div>
        <span className="mono shrink-0 text-[10px] text-slate-600">#{o.code}</span>
      </div>

      <div className="mt-5 border-y border-[#1C2733] py-4">
        {quote ? (
          <>
            <p className="mono text-2xl font-medium tracking-tight text-[#2FD8F5]">QUOTE</p>
            <p className="mono mt-1.5 text-[11px] text-slate-500">on request — scoped &amp; fixed</p>
          </>
        ) : (
          <>
            <p className="mono text-[26px] font-medium leading-none tracking-tight text-[#2FD8F5]">
              {free ? "FREE" : formatKes(o.priceKes!)}
            </p>
            <p className="mono mt-1.5 text-[11px] text-slate-500">
              {o.billingPeriod === "one-time" ? "one-time · no renewals" : `per ${o.billingPeriod}`}
            </p>
          </>
        )}
      </div>

      <ul className="mt-4 flex-1 space-y-2">
        {o.features.slice(0, 7).map((f) => (
          <li key={f} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-300">
            <Check size={13} strokeWidth={2.5} className="mt-[3px] shrink-0 text-[#3DDC97]" aria-hidden />
            {f}
          </li>
        ))}
      </ul>

      <button
        onClick={() => openWizard({ family: o.family, code: o.code })}
        className={`mono mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-[11px] uppercase tracking-[0.1em] transition-all ${
          popular
            ? "border border-[#2FD8F5] bg-[#2FD8F5]/10 text-[#2FD8F5] hover:bg-[#2FD8F5] hover:text-[#052430]"
            : "border border-[#1C2733] text-slate-200 hover:border-[#2FD8F5]/50 hover:text-[#2FD8F5]"
        }`}
      >
        {quote ? "> request_quote" : `> select ${o.code}`}
      </button>
    </div>
  );
}

function PlanCard({ p }: { p: CatalogPlan }) {
  const { openWizard } = useWizard();
  const popular = p.tier === "GROWTH";
  const slug = p.name.toLowerCase().replace(/\s+/g, "-");
  const feats = [
    `P1 response in ${p.p1ResponseMinutes} min · P2 in ${p.p2ResponseMinutes}`,
    `Backups retained ${p.maxBackupRetention} days`,
    p.hasMaintenance ? "Full maintenance included" : "Self-managed",
    p.hasSecurityMgmt ? "Security management" : "Firewall & SSL",
    p.hasPerformanceOpt ? "Performance optimization" : null,
    p.hasUnlimitedUpdates ? "Unlimited content updates" : null,
    p.hasDedicatedAM ? "Dedicated account manager" : null,
  ].filter(Boolean) as string[];
  return (
    <div
      className={`relative flex h-full flex-col rounded-lg border bg-[#0C1219] p-6 transition-all duration-300 hover:-translate-y-1 ${
        popular
          ? "border-[#2FD8F5]/60 shadow-[0_0_36px_-14px_rgba(47,216,245,0.4)]"
          : "border-[#1C2733] hover:border-[#2FD8F5]/35 hover:shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)]"
      }`}
    >
      {popular && <PopularBadge />}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold leading-tight tracking-tight text-slate-100">{p.name}</h3>
          <p className="mono mt-1 text-[10px] uppercase tracking-[0.16em] text-slate-500">
            tier: {p.tier.toLowerCase()}
          </p>
        </div>
        <span className="mono inline-flex shrink-0 items-center gap-1.5 rounded border border-[#3DDC97]/30 bg-[#3DDC97]/5 px-2 py-1 text-[9.5px] uppercase tracking-[0.12em] text-[#3DDC97]">
          <StatusDot /> {p.uptimeSla}
        </span>
      </div>

      <div className="mt-5 border-y border-[#1C2733] py-4">
        <p className="mono text-[26px] font-medium leading-none tracking-tight text-[#2FD8F5]">
          {formatKes(p.priceMonthlyKes)}
          <span className="text-sm text-slate-500">/mo</span>
        </p>
        <p className="mono mt-1.5 text-[11px] text-slate-500">
          annual: {formatKes(p.priceAnnualKes)}/yr (2mo free)
        </p>
      </div>

      <ul className="mt-4 flex-1 space-y-2">
        {feats.map((f) => (
          <li key={f} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-300">
            <Check size={13} strokeWidth={2.5} className="mt-[3px] shrink-0 text-[#3DDC97]" aria-hidden />
            {f}
          </li>
        ))}
      </ul>

      <button
        onClick={() => openWizard({ family: p.family, planName: p.name })}
        className={`mono mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-[11px] uppercase tracking-[0.1em] transition-all ${
          popular
            ? "border border-[#2FD8F5] bg-[#2FD8F5]/10 text-[#2FD8F5] hover:bg-[#2FD8F5] hover:text-[#052430]"
            : "border border-[#1C2733] text-slate-200 hover:border-[#2FD8F5]/50 hover:text-[#2FD8F5]"
        }`}
      >
        {"> select "}
        {slug}
      </button>
    </div>
  );
}
