"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Project Builder — the 5-step customer flow wizard (best practice).
//  1. Service        — one decision per step
//  2. Package        — real prices, popular tier highlighted
//  3. Add-ons        — grouped checkbox cards, skippable
//  4. Your details   — ≤6 fields, inline validation, order bumps
//  5. Review         — itemized summary + trust → submit → success screen
// Extras: labeled clickable progress, sticky running summary (desktop rail /
// mobile bar), localStorage persistence, M-Pesa & WhatsApp trust, <24h promise.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";
import { create } from "zustand";
import { AnimatePresence, motion } from "framer-motion";
import {
  Globe, ShoppingBag, Boxes, Server, ShieldCheck, Sparkles, HelpCircle,
  Check, ChevronLeft, ChevronRight, X, ShieldCheck as TrustShield, MessageCircle,
  Smartphone, Clock, BadgeCheck, PartyPopper, Loader2,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useCatalog } from "@/hooks/use-catalog";
import { BazionMark } from "@/components/shared/bits";
import {
  BRAND, WHATSAPP_URL, formatKes, priceLabel,
  ADDON_GROUPS, WIZARD_BUMP_CODES,
  type CatalogOffering, type CatalogPlan,
} from "@/components/site/designs/data";

// ─── Store ───────────────────────────────────────────────────────────────────

export type WizardPreselect = { family?: string; code?: string; planName?: string };

interface WizardStore {
  open: boolean;
  pre: WizardPreselect;
  openWizard: (pre?: WizardPreselect) => void;
  closeWizard: () => void;
}

export const useWizard = create<WizardStore>((set) => ({
  open: false,
  pre: {},
  openWizard: (pre = {}) => set({ open: true, pre }),
  closeWizard: () => set({ open: false }),
}));

// ─── Per-design theme presets (wizard rides along with the active design) ────

const THEMES: Record<number, { accent: string; accentFg: string; surface: "light" | "dark" }> = {
  1: { accent: "#1B4FC4", accentFg: "#ffffff", surface: "light" },
  2: { accent: "#2FD8F5", accentFg: "#03253a", surface: "dark" },
  3: { accent: "#C8371E", accentFg: "#ffffff", surface: "light" },
  4: { accent: "#1B4FC4", accentFg: "#ffffff", surface: "light" },
  5: { accent: "#3DDC97", accentFg: "#03210f", surface: "dark" },
  6: { accent: "#2563EB", accentFg: "#ffffff", surface: "light" },
};

// Design id store (owned by the switcher module, re-exported here for theming)
import { useDesignId } from "@/components/site/design-switcher";

// ─── Wizard state (persisted) ────────────────────────────────────────────────

interface Contact { name: string; phone: string; email: string; company: string; message: string }

interface BuilderState {
  step: number;
  family: string | null;
  offeringCode: string | null;
  planName: string | null;
  billing: "MONTHLY" | "ANNUAL";
  addonCodes: string[];
  contact: Contact;
  reference: string | null;
  patch: (p: Partial<Omit<BuilderState, "patch" | "reset">>) => void;
  reset: () => void;
}

const EMPTY_CONTACT: Contact = { name: "", phone: "", email: "", company: "", message: "" };

const useBuilder = create<BuilderState>((set) => ({
  step: 1,
  family: null,
  offeringCode: null,
  planName: null,
  billing: "MONTHLY",
  addonCodes: [],
  contact: EMPTY_CONTACT,
  reference: null,
  patch: (p) => set(p),
  reset: () =>
    set({ step: 1, family: null, offeringCode: null, planName: null, billing: "MONTHLY", addonCodes: [], contact: EMPTY_CONTACT, reference: null }),
}));

const LS_KEY = "bz-builder-v2";

function persist(s: BuilderState) {
  try {
    localStorage.setItem(
      LS_KEY,
      JSON.stringify({
        step: s.step, family: s.family, offeringCode: s.offeringCode, planName: s.planName,
        billing: s.billing, addonCodes: s.addonCodes, contact: s.contact,
      })
    );
  } catch { /* private mode */ }
}

function restore(s: BuilderState) {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (typeof d.step === "number" && d.step >= 1 && d.step <= 5) {
      useBuilder.setState({
        step: d.step, family: d.family ?? null, offeringCode: d.offeringCode ?? null,
        planName: d.planName ?? null, billing: d.billing === "ANNUAL" ? "ANNUAL" : "MONTHLY",
        addonCodes: Array.isArray(d.addonCodes) ? d.addonCodes : [],
        contact: { ...EMPTY_CONTACT, ...(d.contact ?? {}) },
      });
    }
  } catch { /* corrupted */ }
}

// ─── Derived selection helpers ──────────────────────────────────────────────

const OFFER_FAMILIES = ["WEBSITE", "ECOMMERCE", "CUSTOM_SYSTEM"];

function selectedPackage(
  family: string | null,
  code: string | null,
  planName: string | null,
  offerings: CatalogOffering[],
  plans: CatalogPlan[],
  billing: "MONTHLY" | "ANNUAL"
): { kind: "offering" | "plan" | null; offering?: CatalogOffering; plan?: CatalogPlan } {
  if (family && OFFER_FAMILIES.includes(family)) {
    const offering = offerings.find((o) => o.code === code && o.family === family);
    return offering ? { kind: "offering", offering } : { kind: null };
  }
  if (family === "HOSTING" || family === "CARE") {
    const plan = plans.find((p) => p.name === planName && p.family === family);
    return plan ? { kind: "plan", plan } : { kind: null };
  }
  return { kind: null };
}

export interface Totals {
  oneTime: number;   // KES, first payment
  monthly: number;   // KES / month (recurring)
  yearly: number;    // KES / year (recurring)
  hasQuote: boolean; // any quote-based line item
}

function computeTotals(
  family: string | null, code: string | null, planName: string | null,
  billing: "MONTHLY" | "ANNUAL",
  addonCodes: string[],
  offerings: CatalogOffering[], plans: CatalogPlan[]
): Totals {
  let oneTime = 0, monthly = 0, yearly = 0, hasQuote = false;
  const pkg = selectedPackage(family, code, planName, offerings, plans, billing);
  if (pkg.kind === "offering" && pkg.offering) {
    const o = pkg.offering;
    if (o.billingPeriod === "quote" || o.priceKes === null) hasQuote = true;
    else if (o.billingPeriod === "one-time") oneTime += o.priceKes;
    else if (o.billingPeriod === "month") monthly += o.priceKes;
    else if (o.billingPeriod === "year") yearly += o.priceKes;
  } else if (pkg.kind === "plan" && pkg.plan) {
    const p = pkg.plan;
    if (billing === "ANNUAL") yearly += p.priceAnnualKes;
    else monthly += p.priceMonthlyKes;
  }
  for (const c of addonCodes) {
    const a = offerings.find((o) => o.code === c);
    if (!a) continue;
    if (a.billingPeriod === "quote" || a.priceKes === null) { hasQuote = true; continue; }
    if (a.billingPeriod === "one-time") oneTime += a.priceKes;
    else if (a.billingPeriod === "month") monthly += a.priceKes;
    else if (a.billingPeriod === "year") yearly += a.priceKes;
  }
  return { oneTime, monthly, yearly, hasQuote };
}

// ─── The dialog ───────────────────────────────────────────────────────────────

const STEPS = ["Service", "Package", "Add-ons", "Details", "Review"];

const SERVICE_TILES: { family: string; title: string; blurb: string; icon: typeof Globe }[] = [
  { family: "WEBSITE", title: "Website", blurb: "Marketing & CMS sites", icon: Globe },
  { family: "ECOMMERCE", title: "Online Store", blurb: "M-Pesa checkout & inventory", icon: ShoppingBag },
  { family: "CUSTOM_SYSTEM", title: "Custom System", blurb: "Portals, school & church systems", icon: Boxes },
  { family: "HOSTING", title: "Hosting", blurb: "Managed, fast, 99.9% uptime", icon: Server },
  { family: "CARE", title: "Care Plan", blurb: "Updates, security, support", icon: ShieldCheck },
  { family: "ADDON", title: "Add-ons Only", blurb: "SEO, branding, integrations", icon: Sparkles },
];

export function WizardHost() {
  const { open, pre, closeWizard } = useWizard();
  const designId = useDesignId();
  const theme = THEMES[designId] ?? THEMES[1];
  const catalog = useCatalog();
  const builder = useBuilder();
  const { offerings, plans } = catalog;

  const hydrated = useRef(false);
  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      restore(useBuilder.getState());
    }
  }, []);

  // Apply preselect whenever the wizard is opened
  useEffect(() => {
    if (!open) return;
    const s = useBuilder.getState();
    if (pre.family) {
      const next: Partial<BuilderState> = { family: pre.family };
      if (pre.code) { next.offeringCode = pre.code; next.planName = null; }
      if (pre.planName) { next.planName = pre.planName; next.offeringCode = null; }
      next.step = pre.code || pre.planName ? (pre.family === "ADDON" ? 3 : 2) : 2;
      useBuilder.setState(next);
    }
    if (s.reference) useBuilder.setState({ reference: null, step: s.step > 5 ? 2 : s.step });
  }, [open, pre]);

  useEffect(() => {
    if (open) persist(useBuilder.getState());
  }, [open, builder.step, builder.family, builder.offeringCode, builder.planName, builder.billing, builder.addonCodes, builder.contact]);

  const totals = useMemo(
    () => computeTotals(builder.family, builder.offeringCode, builder.planName, builder.billing, builder.addonCodes, offerings, plans),
    [builder.family, builder.offeringCode, builder.planName, builder.billing, builder.addonCodes, offerings, plans]
  );

  const canContinue = (() => {
    if (builder.step === 1) return !!builder.family;
    if (builder.step === 2) return builder.family === "ADDON" ? true : !!(builder.offeringCode || builder.planName);
    if (builder.step === 3) return true;
    if (builder.step === 4) return !!errorsFor(builder.contact).ok;
    return true;
  })();

  const [submitting, setSubmitting] = useState(false);
  async function submitLead() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const s = useBuilder.getState();
      await submitLeadImpl(s.family, s.offeringCode, s.planName, s.billing, s.addonCodes, s.contact, offerings, plans);
    } catch {
      import("sonner").then(({ toast }) => toast.error("Something went wrong — please try again or WhatsApp us."));
    } finally {
      setSubmitting(false);
    }
  }

  function goNext() {
    const s = useBuilder.getState();
    if (s.step === 1 && s.family === "ADDON") { s.patch({ step: 3 }); return; }
    s.patch({ step: Math.min(5, s.step + 1) });
  }
  function goBack() {
    const s = useBuilder.getState();
    if (s.step === 3 && s.family === "ADDON") { s.patch({ step: 1 }); return; }
    s.patch({ step: Math.max(1, s.step - 1) });
  }

  const isDark = theme.surface === "dark";
  void builder;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) closeWizard(); }}>
      <DialogContent
        className="wz-root grid h-[min(92dvh,900px)] max-h-[92dvh] w-[calc(100%-1rem)] grid-cols-1 gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[1152px] sm:rounded-3xl lg:grid-cols-[1fr_320px]"
        style={{
          // @ts-expect-error css var
          "--wz-accent": theme.accent,
          "--wz-accent-fg": theme.accentFg,
        }}
        data-surface={theme.surface}
      >
        {/* main column */}
        <div className={cn("flex min-w-0 flex-col", isDark ? "bg-[#0B1322] text-slate-100" : "bg-white text-slate-900")}>
          <header className={cn("flex items-center gap-3 border-b px-5 py-4 sm:px-7", isDark ? "border-white/10" : "border-slate-200/80")}>
            <BazionMark size={30} tone={isDark ? "dark" : "light"} />
            <div className="min-w-0">
              <DialogTitle className="truncate text-sm font-semibold leading-normal tracking-tight">Project Builder</DialogTitle>
              <DialogDescription className={cn("truncate text-xs leading-normal", isDark ? "text-slate-400" : "text-slate-500")}>
                Real prices as you go — no obligation
              </DialogDescription>
            </div>
            <button
              onClick={closeWizard}
              aria-label="Close builder"
              className={cn(
                "ml-auto rounded-full p-2 transition-colors",
                isDark ? "text-slate-400 hover:bg-white/10 hover:text-white" : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              )}
            >
              <X size={18} />
            </button>
          </header>

          {/* progress */}
          <div className={cn("border-b px-5 py-3 sm:px-7", isDark ? "border-white/10" : "border-slate-200/80")}>
            <div className="flex items-center gap-1 sm:gap-2" role="tablist" aria-label="Builder steps">
              {STEPS.map((label, i) => {
                const n = i + 1;
                const done = n < builder.step || (!!builder.reference && n <= 5);
                const active = n === builder.step && !builder.reference;
                const clickable = n < builder.step && !builder.reference;
                return (
                  <button
                    key={label}
                    role="tab"
                    aria-selected={active}
                    disabled={!clickable}
                    onClick={() => clickable && builder.patch({ step: n })}
                    className={cn(
                      "group flex flex-1 items-center justify-center gap-1.5 rounded-lg px-1 py-1.5 text-[11px] font-medium transition-colors sm:gap-2 sm:px-2 sm:text-xs",
                      active && "text-[color:var(--wz-accent)]",
                      !active && clickable && (isDark ? "text-slate-400 hover:text-white" : "text-slate-400 hover:text-slate-700"),
                      !active && !clickable && (isDark ? "text-slate-600" : "text-slate-300")
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-full border text-[10px] font-semibold",
                        active && "border-[color:var(--wz-accent)] bg-[color:var(--wz-accent)] text-[color:var(--wz-accent-fg)]",
                        done && "border-[color:var(--wz-accent)] bg-[color:var(--wz-accent)] text-[color:var(--wz-accent-fg)]",
                        !active && !done && (isDark ? "border-slate-700 text-slate-500" : "border-slate-300 text-slate-400")
                      )}
                    >
                      {done && !active ? <Check size={11} strokeWidth={3} /> : n}
                    </span>
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* body */}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={builder.reference ? "success" : builder.step}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                {builder.reference ? (
                  <SuccessView
                    reference={builder.reference}
                    isDark={isDark}
                    onDone={() => { builder.reset(); closeWizard(); }}
                  />
                ) : builder.step === 1 ? (
                  <StepService isDark={isDark} />
                ) : builder.step === 2 ? (
                  <StepPackage isDark={isDark} />
                ) : builder.step === 3 ? (
                  <StepAddons isDark={isDark} />
                ) : builder.step === 4 ? (
                  <StepDetails isDark={isDark} />
                ) : (
                  <StepReview isDark={isDark} totals={totals} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* footer */}
          {!builder.reference && (
            <footer className={cn("flex items-center gap-2 border-t px-5 py-3.5 sm:px-7", isDark ? "border-white/10" : "border-slate-200/80")}>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  "hidden items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium sm:inline-flex",
                  isDark ? "text-slate-300 hover:bg-white/10" : "text-slate-500 hover:bg-slate-100"
                )}
              >
                <MessageCircle size={14} className="text-emerald-500" /> Not sure? Chat on WhatsApp
              </a>
              <div className="ml-auto flex items-center gap-2">
                {builder.step > 1 && (
                  <button
                    onClick={goBack}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                      isDark ? "text-slate-300 hover:bg-white/10" : "text-slate-600 hover:bg-slate-100"
                    )}
                  >
                    <ChevronLeft size={15} /> Back
                  </button>
                )}
                <button
                  onClick={() => { if (builder.step === 5) void submitLead(); else goNext(); }}
                  disabled={!canContinue || submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--wz-accent)] px-4 py-2 text-sm font-semibold text-[color:var(--wz-accent-fg)] shadow-sm transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : null}
                  {builder.step === 5 ? "Submit request" : builder.step === 1 ? "Choose package" : "Continue"}
                  {builder.step !== 5 && <ChevronRight size={15} />}
                </button>
              </div>
            </footer>
          )}

          {/* mobile running total bar */}
          {!builder.reference && builder.step >= 2 && (
            <div
              className={cn(
                "flex items-center justify-between gap-2 border-t px-5 py-2.5 text-xs sm:px-7 lg:hidden",
                isDark ? "border-white/10 bg-white/[0.03] text-slate-300" : "border-slate-200/80 bg-slate-50 text-slate-600"
              )}
            >
              <SummaryTotals totals={totals} compact />
            </div>
          )}
        </div>

        {/* desktop summary rail */}
        <aside
          className={cn(
            "hidden flex-col border-l lg:flex",
            isDark ? "border-white/10 bg-[#0E1730]" : "border-slate-200/80 bg-slate-50"
          )}
        >
          <SummaryRail isDark={isDark} totals={totals} />
        </aside>
      </DialogContent>
    </Dialog>
  );

  // ── nested step views (close over builder state) ──

  function StepService({ isDark }: { isDark: boolean }) {
    return (
      <div>
        <StepHeading isDark={isDark} title="What do you need?" sub="One decision at a time — start with the service." />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {SERVICE_TILES.map((t) => {
            const active = builder.family === t.family;
            const from = familyMin(t.family, offerings, plans);
            return (
              <button
                key={t.family}
                onClick={() => builder.patch({ family: t.family, offeringCode: null, planName: null })}
                className={cn(
                  "flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all",
                  active
                    ? "border-[color:var(--wz-accent)] bg-[color:var(--wz-accent)]/[0.06] ring-1 ring-[color:var(--wz-accent)]"
                    : isDark
                      ? "border-white/10 hover:border-white/25 hover:bg-white/5"
                      : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
                )}
              >
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-lg",
                    active ? "bg-[color:var(--wz-accent)] text-[color:var(--wz-accent-fg)]" : isDark ? "bg-white/8 text-slate-300" : "bg-slate-100 text-slate-600"
                  )}
                >
                  <t.icon size={19} strokeWidth={1.9} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{t.title}</span>
                  <span className={cn("block truncate text-xs", isDark ? "text-slate-400" : "text-slate-500")}>
                    {from ? `${t.blurb} · ${from}` : t.blurb}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <button
          onClick={() => builder.patch({ family: "ADVICE", offeringCode: null, planName: null, step: 4 })}
          className={cn(
            "mt-3 flex w-full items-center gap-3 rounded-xl border border-dashed p-3.5 text-left transition-colors",
            isDark ? "border-white/15 hover:bg-white/5" : "border-slate-300 hover:bg-slate-50"
          )}
        >
          <HelpCircle size={19} className={isDark ? "text-slate-400" : "text-slate-500"} />
          <span className="text-sm">
            <span className="font-semibold">Not sure? Advise me — free consultation.</span>{" "}
            <span className={isDark ? "text-slate-400" : "text-slate-500"}>Skip straight to details; we&apos;ll recommend the right package.</span>
          </span>
        </button>
      </div>
    );
  }

  function StepPackage({ isDark }: { isDark: boolean }) {
    if (builder.family === "ADDON") {
      return (
        <div className={cn("rounded-xl border p-6 text-center", isDark ? "border-white/10" : "border-slate-200")}>
          <p className="text-sm font-medium">Add-ons only — head to the next step</p>
          <p className={cn("mt-1 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>
            Pick from 40+ add-ons, then leave your details for an itemized quote.
          </p>
        </div>
      );
    }
    const isPlanFamily = builder.family === "HOSTING" || builder.family === "CARE";
    const offerList = offerings.filter((o) => o.family === builder.family);
    const planList = plans.filter((p) => p.family === builder.family);

    return (
      <div>
        <StepHeading
          isDark={isDark}
          title={isPlanFamily ? "Choose your plan" : "Choose your package"}
          sub={isPlanFamily ? "Switch or cancel anytime. Annual saves 2 months." : "Prices are final — no hidden costs."}
        />
        {isPlanFamily && (
          <div className={cn("mb-4 inline-flex rounded-xl p-1", isDark ? "bg-white/5" : "bg-slate-100")}>
            {(["MONTHLY", "ANNUAL"] as const).map((b) => (
              <button
                key={b}
                onClick={() => builder.patch({ billing: b })}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  builder.billing === b
                    ? "bg-[color:var(--wz-accent)] text-[color:var(--wz-accent-fg)]"
                    : isDark ? "text-slate-400" : "text-slate-500"
                )}
              >
                {b === "MONTHLY" ? "Monthly" : "Annual · 2 months free"}
              </button>
            ))}
          </div>
        )}
        <div className={cn("grid gap-2.5", offerList.length > 3 || planList.length > 3 ? "sm:grid-cols-2" : "sm:grid-cols-1")}>
          {isPlanFamily
            ? planList.map((p) => {
                const active = builder.planName === p.name;
                const price = builder.billing === "ANNUAL" ? p.priceAnnualKes : p.priceMonthlyKes;
                return (
                  <button
                    key={p.name}
                    onClick={() => builder.patch({ planName: p.name })}
                    className={cn(
                      "relative rounded-xl border p-4 text-left transition-all",
                      active
                        ? "border-[color:var(--wz-accent)] bg-[color:var(--wz-accent)]/[0.06] ring-1 ring-[color:var(--wz-accent)]"
                        : isDark ? "border-white/10 hover:border-white/25" : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
                    )}
                  >
                    {p.tier === "GROWTH" && (
                      <span className="absolute -top-2 right-3 rounded-full bg-[color:var(--wz-accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--wz-accent-fg)]">
                        Most popular
                      </span>
                    )}
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold">{p.name}</p>
                      <p className="text-sm font-bold">
                        {formatKes(price)}
                        <span className={cn("text-[11px] font-medium", isDark ? "text-slate-400" : "text-slate-500")}>
                          {builder.billing === "ANNUAL" ? "/year" : "/month"}
                        </span>
                      </p>
                    </div>
                    <p className={cn("mt-1 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>
                      {p.uptimeSla} uptime · P1 in {p.p1ResponseMinutes}m · {p.maxBackupRetention}d backups
                      {p.hasMaintenance ? " · maintenance included" : ""}
                    </p>
                  </button>
                );
              })
            : offerList.map((o) => {
                const active = builder.offeringCode === o.code;
                return (
                  <button
                    key={o.code}
                    onClick={() => builder.patch({ offeringCode: o.code })}
                    className={cn(
                      "relative rounded-xl border p-4 text-left transition-all",
                      active
                        ? "border-[color:var(--wz-accent)] bg-[color:var(--wz-accent)]/[0.06] ring-1 ring-[color:var(--wz-accent)]"
                        : isDark ? "border-white/10 hover:border-white/25" : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
                    )}
                  >
                    {o.popular && (
                      <span className="absolute -top-2 right-3 rounded-full bg-[color:var(--wz-accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--wz-accent-fg)]">
                        Most popular
                      </span>
                    )}
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold">{o.name}</p>
                      <p className="text-sm font-bold">{priceLabel(o.priceKes, o.billingPeriod)}</p>
                    </div>
                    <p className={cn("mt-1 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>{o.tagline}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {o.features.slice(0, 4).map((f) => (
                        <span
                          key={f}
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10.5px]",
                            isDark ? "bg-white/8 text-slate-300" : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {f}
                        </span>
                      ))}
                      {o.features.length > 4 && (
                        <span className={cn("px-1 text-[10.5px]", isDark ? "text-slate-500" : "text-slate-400")}>
                          +{o.features.length - 4} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
        </div>
      </div>
    );
  }

  function StepAddons({ isDark }: { isDark: boolean }) {
    const groups = ADDON_GROUPS.map((g) => ({
      ...g,
      items: g.codes.map((c) => offerings.find((o) => o.code === c)).filter(Boolean) as CatalogOffering[],
    })).filter((g) => g.items.length);

    function toggle(code: string) {
      const has = builder.addonCodes.includes(code);
      builder.patch({
        addonCodes: has ? builder.addonCodes.filter((c) => c !== code) : [...builder.addonCodes, code],
      });
    }

    return (
      <div>
        <StepHeading
          isDark={isDark}
          title="Power it up with add-ons"
          sub="Optional — most people add a domain and analytics. You can always add more later."
        />
        <div className="space-y-5">
          {groups.map((g) => (
            <section key={g.id}>
              <p className={cn("mb-2 text-[11px] font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>
                {g.label}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {g.items.map((a) => {
                  const on = builder.addonCodes.includes(a.code);
                  return (
                    <button
                      key={a.code}
                      onClick={() => toggle(a.code)}
                      aria-pressed={on}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border p-3 text-left transition-all",
                        on
                          ? "border-[color:var(--wz-accent)] bg-[color:var(--wz-accent)]/[0.06]"
                          : isDark ? "border-white/10 hover:border-white/25" : "border-slate-200 hover:border-slate-300"
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
                          on ? "border-[color:var(--wz-accent)] bg-[color:var(--wz-accent)] text-[color:var(--wz-accent-fg)]" : isDark ? "border-slate-600" : "border-slate-300"
                        )}
                      >
                        {on ? <Check size={13} strokeWidth={3} /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold">{a.name}</span>
                        <span className={cn("block truncate text-[11px]", isDark ? "text-slate-400" : "text-slate-500")}>
                          {a.tagline}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-bold">{priceLabel(a.priceKes, a.billingPeriod, { compact: true })}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  function StepDetails({ isDark }: { isDark: boolean }) {
    const c = builder.contact;
    const errs = errorsFor(c);
    const bumps = WIZARD_BUMP_CODES
      .map((code) => offerings.find((o) => o.code === code))
      .filter((o): o is CatalogOffering => !!o && !builder.addonCodes.includes(o.code));

    function bump(o: CatalogOffering) {
      builder.patch({ addonCodes: [...builder.addonCodes, o.code] });
    }

    return (
      <div>
        <StepHeading isDark={isDark} title="Your details" sub="We reply within 24 hours with a confirmation and next steps." />
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field isDark={isDark} label="Full name" required error={errs.name} className="sm:col-span-2">
            <Input
              value={c.name}
              onChange={(e) => builder.patch({ contact: { ...c, name: e.target.value } })}
              placeholder="e.g. Wanjiku Mwangi"
              autoComplete="name"
              className={inputCls(isDark)}
            />
          </Field>
          <Field isDark={isDark} label="Phone (M-Pesa ready)" required error={errs.phone}>
            <Input
              value={c.phone}
              onChange={(e) => builder.patch({ contact: { ...c, phone: e.target.value } })}
              placeholder="+254 7XX XXX XXX"
              inputMode="tel"
              autoComplete="tel"
              className={inputCls(isDark)}
            />
          </Field>
          <Field isDark={isDark} label="Email" required error={errs.email}>
            <Input
              value={c.email}
              onChange={(e) => builder.patch({ contact: { ...c, email: e.target.value } })}
              placeholder="you@business.co.ke"
              type="email"
              autoComplete="email"
              className={inputCls(isDark)}
            />
          </Field>
          <Field isDark={isDark} label="Business / organization" className="sm:col-span-2">
            <Input
              value={c.company}
              onChange={(e) => builder.patch({ contact: { ...c, company: e.target.value } })}
              placeholder="e.g. Amani Interiors"
              autoComplete="organization"
              className={inputCls(isDark)}
            />
          </Field>
          <Field isDark={isDark} label="Anything else? (optional)" className="sm:col-span-2">
            <Textarea
              value={c.message}
              onChange={(e) => builder.patch({ contact: { ...c, message: e.target.value } })}
              placeholder="Existing site, deadlines, examples you like…"
              rows={3}
              className={inputCls(isDark)}
            />
          </Field>
        </div>

        {bumps.length > 0 && (
          <div className="mt-5">
            <p className={cn("mb-2 text-[11px] font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>
              One-tap essentials
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {bumps.map((o) => (
                <button
                  key={o.code}
                  onClick={() => bump(o)}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-all",
                    isDark ? "border-white/10 hover:border-white/25" : "border-slate-200 hover:border-slate-300"
                  )}
                >
                  <p className="text-xs font-semibold">+ {o.name}</p>
                  <p className={cn("mt-0.5 text-[11px]", isDark ? "text-slate-400" : "text-slate-500")}>
                    {priceLabel(o.priceKes, o.billingPeriod)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={cn("mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]", isDark ? "text-slate-400" : "text-slate-500")}>
          <span className="inline-flex items-center gap-1"><Smartphone size={13} className="text-emerald-500" /> M-Pesa accepted</span>
          <span className="inline-flex items-center gap-1"><Clock size={13} /> Reply within 24h</span>
          <span className="inline-flex items-center gap-1"><TrustShield size={13} /> Your data stays private</span>
        </div>
      </div>
    );
  }

  function StepReview({ isDark, totals }: { isDark: boolean; totals: Totals }) {
    const pkg = selectedPackage(builder.family, builder.offeringCode, builder.planName, offerings, plans, builder.billing);
    const addons = builder.addonCodes
      .map((c) => offerings.find((o) => o.code === c))
      .filter(Boolean) as CatalogOffering[];
    const quoteItems: string[] = [];
    if (pkg.kind === "offering" && pkg.offering?.billingPeriod === "quote") quoteItems.push(pkg.offering.name);
    for (const a of addons) if (a.billingPeriod === "quote") quoteItems.push(a.name);

    return (
      <div>
        <StepHeading isDark={isDark} title="Review your request" sub="Check everything — then we take it from here." />
        <div className={cn("overflow-hidden rounded-xl border", isDark ? "border-white/10" : "border-slate-200")}>
          <Row isDark={isDark} label="Service">
            {builder.family === "ADVICE"
              ? "Free consultation"
              : SERVICE_TILES.find((t) => t.family === builder.family)?.title ?? builder.family}
          </Row>
          {pkg.kind === "offering" && pkg.offering && (
            <Row isDark={isDark} label="Package" strong>
              {pkg.offering.name} — {priceLabel(pkg.offering.priceKes, pkg.offering.billingPeriod)}
            </Row>
          )}
          {pkg.kind === "plan" && pkg.plan && (
            <Row isDark={isDark} label="Plan" strong>
              {pkg.plan.name} — {formatKes(builder.billing === "ANNUAL" ? pkg.plan.priceAnnualKes : pkg.plan.priceMonthlyKes)}
              {builder.billing === "ANNUAL" ? "/year" : "/month"}
            </Row>
          )}
          {addons.length > 0 ? (
            <Row isDark={isDark} label={`Add-ons (${addons.length})`}>
              <ul className="space-y-1">
                {addons.map((a) => (
                  <li key={a.code} className="flex items-baseline justify-between gap-4">
                    <span>{a.name}</span>
                    <span className="shrink-0 font-semibold">{priceLabel(a.priceKes, a.billingPeriod)}</span>
                  </li>
                ))}
              </ul>
            </Row>
          ) : (
            <Row isDark={isDark} label="Add-ons">None selected</Row>
          )}
          <Row isDark={isDark} label="Estimate" strong last>
            <div className="space-y-0.5 text-right">
              {totals.oneTime > 0 && <p>{formatKes(totals.oneTime)} one-time</p>}
              {totals.monthly > 0 && <p>{formatKes(totals.monthly)}/month</p>}
              {totals.yearly > 0 && <p>{formatKes(totals.yearly)}/year</p>}
              {totals.hasQuote && <p className="text-[11px] italic">Plus custom-quoted items confirmed after scoping</p>}
              {totals.oneTime + totals.monthly + totals.yearly === 0 && !totals.hasQuote && <p>Free</p>}
            </div>
          </Row>
        </div>
        {quoteItems.length > 0 && (
          <p className={cn("mt-3 text-[11px] leading-relaxed", isDark ? "text-slate-400" : "text-slate-500")}>
            Custom-quote item{quoteItems.length > 1 ? "s" : ""}: {quoteItems.join(", ")}. We&apos;ll scope and confirm a fixed price within 24h.
          </p>
        )}
        <div className={cn("mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]", isDark ? "text-slate-400" : "text-slate-500")}>
          <span className="inline-flex items-center gap-1"><BadgeCheck size={13} className="text-[color:var(--wz-accent)]" /> No obligation</span>
          <span className="inline-flex items-center gap-1"><Smartphone size={13} className="text-emerald-500" /> M-Pesa accepted</span>
          <span className="inline-flex items-center gap-1"><Clock size={13} /> Reply within 24h</span>
        </div>
      </div>
    );
  }

  function SuccessView({ reference, isDark, onDone }: { reference: string; isDark: boolean; onDone: () => void }) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <motion.span
          initial={{ scale: 0.6, rotate: -8 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="grid size-14 place-items-center rounded-full bg-[color:var(--wz-accent)] text-[color:var(--wz-accent-fg)]"
        >
          <PartyPopper size={24} />
        </motion.span>
        <h3 className="mt-4 text-lg font-bold tracking-tight">Request received!</h3>
        <p className={cn("mt-1 max-w-sm text-sm", isDark ? "text-slate-400" : "text-slate-500")}>
          Your reference is <span className="font-mono font-semibold text-[color:var(--wz-accent)]">{reference}</span>. A
          human (not a bot) will confirm your scope and send an M-Pesa-ready invoice within 24 hours.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <MessageCircle size={15} /> Continue on WhatsApp
          </a>
          <button
            onClick={() => {
              onDone();
              window.location.hash = "#/register";
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--wz-accent)] px-4 py-2 text-sm font-semibold text-[color:var(--wz-accent-fg)] shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <TrustShield size={15} /> Create account to track it
          </button>
          <button
            onClick={onDone}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              isDark ? "text-slate-300 hover:bg-white/10" : "text-slate-600 hover:bg-slate-100"
            )}
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  function SummaryRail({ isDark, totals }: { isDark: boolean; totals: Totals }) {
    const pkg = selectedPackage(builder.family, builder.offeringCode, builder.planName, offerings, plans, builder.billing);
    const addons = builder.addonCodes
      .map((c) => offerings.find((o) => o.code === c))
      .filter(Boolean) as CatalogOffering[];
    return (
      <div className="flex h-full flex-col gap-4 p-5">
        <p className={cn("text-[11px] font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>
          Your build so far
        </p>
        <div className="space-y-2.5 text-[13px]">
          <RailItem isDark={isDark} label="Service" value={builder.family === "ADVICE" ? "Free consultation" : SERVICE_TILES.find((t) => t.family === builder.family)?.title ?? "—"} />
          {pkg.kind === "offering" && pkg.offering && (
            <RailItem isDark={isDark} label="Package" value={`${pkg.offering.name}`} price={priceLabel(pkg.offering.priceKes, pkg.offering.billingPeriod)} />
          )}
          {pkg.kind === "plan" && pkg.plan && (
            <RailItem
              isDark={isDark}
              label="Plan"
              value={pkg.plan.name}
              price={`${formatKes(builder.billing === "ANNUAL" ? pkg.plan.priceAnnualKes : pkg.plan.priceMonthlyKes)}${builder.billing === "ANNUAL" ? "/yr" : "/mo"}`}
            />
          )}
          {addons.map((a) => (
            <RailItem key={a.code} isDark={isDark} label="Add-on" value={a.name} price={priceLabel(a.priceKes, a.billingPeriod, { compact: true })} />
          ))}
        </div>
        <div className="mt-auto space-y-1.5 rounded-xl border border-[color:var(--wz-accent)]/25 bg-[color:var(--wz-accent)]/[0.05] p-3.5 text-[13px]">
          <SummaryTotals totals={totals} />
        </div>
        <p className={cn("text-[10.5px] leading-relaxed", isDark ? "text-slate-500" : "text-slate-400")}>
          Estimates are transparent and final unless marked custom-quote. 50% starts most builds.
        </p>
      </div>
    );
  }
}

// ─── Small pieces ─────────────────────────────────────────────────────────────

function familyMin(family: string, offerings: CatalogOffering[], plans: CatalogPlan[]): string {
  if (family === "HOSTING" || family === "CARE") {
    const ps = plans.filter((p) => p.family === family);
    return ps.length ? `from ${formatKes(Math.min(...ps.map((p) => p.priceMonthlyKes)))}/mo` : "";
  }
  const os = offerings.filter((o) => o.family === family && o.priceKes && o.priceKes > 0 && o.billingPeriod !== "quote");
  return os.length ? `from ${formatKes(Math.min(...os.map((o) => o.priceKes!)))}` : "";
}

function SummaryTotals({ totals, compact }: { totals: Totals; compact?: boolean }) {
  return (
    <div className={cn("flex w-full flex-col gap-1", compact ? "" : "font-medium")}>
      {totals.oneTime > 0 && (
        <div className="flex items-baseline justify-between">
          <span className="opacity-70">One-time</span>
          <span className="font-bold">{formatKes(totals.oneTime)}</span>
        </div>
      )}
      {totals.monthly > 0 && (
        <div className="flex items-baseline justify-between">
          <span className="opacity-70">Monthly</span>
          <span className="font-bold">{formatKes(totals.monthly)}</span>
        </div>
      )}
      {totals.yearly > 0 && (
        <div className="flex items-baseline justify-between">
          <span className="opacity-70">Yearly</span>
          <span className="font-bold">{formatKes(totals.yearly)}</span>
        </div>
      )}
      {totals.hasQuote && (
        <div className="flex items-baseline justify-between italic opacity-70">
          <span>Custom-quote items</span>
          <span>confirmed in 24h</span>
        </div>
      )}
      {totals.oneTime + totals.monthly + totals.yearly === 0 && !totals.hasQuote && (
        <p className="italic opacity-70">Pick a package to see live prices here</p>
      )}
    </div>
  );
}

function StepHeading({ isDark, title, sub }: { isDark: boolean; title: string; sub: string }) {
  return (
    <div className="mb-4">
      <h3 className="text-base font-bold tracking-tight">{title}</h3>
      <p className={cn("mt-0.5 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>{sub}</p>
    </div>
  );
}

function Field({
  isDark, label, required, error, children, className,
}: {
  isDark: boolean; label: string; required?: boolean; error?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className={cn("mb-1.5 block text-xs font-medium", isDark ? "text-slate-300" : "text-slate-700")}>
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-[11px] text-rose-500">{error}</span>}
    </label>
  );
}

function inputCls(isDark: boolean) {
  return isDark
    ? "border-white/15 bg-white/5 text-white placeholder:text-slate-500"
    : "border-slate-200 bg-white text-slate-900";
}

function Row({
  isDark, label, children, strong, last,
}: {
  isDark: boolean; label: string; children: React.ReactNode; strong?: boolean; last?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 px-4 py-3",
        !last && (isDark ? "border-b border-white/8" : "border-b border-slate-100"),
        isDark ? "bg-transparent" : "bg-white"
      )}
    >
      <span className={cn("shrink-0 text-xs font-medium uppercase tracking-wide", isDark ? "text-slate-500" : "text-slate-400")}>
        {label}
      </span>
      <div className={cn("min-w-0 flex-1 text-right text-[13px]", strong ? "font-semibold" : isDark ? "text-slate-300" : "text-slate-600")}>
        {children}
      </div>
    </div>
  );
}

function RailItem({ isDark, label, value, price }: { isDark: boolean; label: string; value: string; price?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className={cn("text-[10px] font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>
        {label}
      </span>
      <span className="min-w-0 flex-1 truncate text-right text-[12.5px] font-medium">{value}</span>
      {price && <span className="shrink-0 text-[12.5px] font-bold">{price}</span>}
    </div>
  );
}

// ─── Validation + submit ─────────────────────────────────────────────────────

function errorsFor(c: Contact): { name?: string; phone?: string; email?: string; ok: boolean } {
  const name = c.name.trim().length < 2 ? "Enter your name" : undefined;
  const phone = c.phone.replace(/\D/g, "").length < 9 ? "Enter a valid phone e.g. +254 7XX XXX XXX" : undefined;
  const email = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim()) ? "Enter a valid email" : undefined;
  return { name, phone, email, ok: !name && !phone && !email };
}

async function submitLeadImpl(
  family: string | null, code: string | null, planName: string | null,
  billing: "MONTHLY" | "ANNUAL", addonCodes: string[], contact: Contact,
  offerings: CatalogOffering[], plans: CatalogPlan[]
): Promise<void> {
  const pkg = selectedPackage(family, code, planName, offerings, plans, billing);
  const addons = addonCodes.map((c2) => offerings.find((o) => o.code === c2)).filter(Boolean) as CatalogOffering[];
  const totals = computeTotals(family, code, planName, billing, addonCodes, offerings, plans);

  const lines: string[] = ["[Project Builder request]"];
  lines.push(`Service: ${family === "ADVICE" ? "Free consultation" : family ?? "—"}`);
  if (pkg.kind === "offering" && pkg.offering)
    lines.push(`Package: ${pkg.offering.name} — ${priceLabel(pkg.offering.priceKes, pkg.offering.billingPeriod)}`);
  if (pkg.kind === "plan" && pkg.plan)
    lines.push(`Plan: ${pkg.plan.name} — ${formatKes(billing === "ANNUAL" ? pkg.plan.priceAnnualKes : pkg.plan.priceMonthlyKes)} ${billing === "ANNUAL" ? "per year" : "per month"}`);
  if (addons.length) {
    lines.push("Add-ons:");
    for (const a of addons) lines.push(`  • ${a.name} — ${priceLabel(a.priceKes, a.billingPeriod)}`);
  }
  const est: string[] = [];
  if (totals.oneTime > 0) est.push(`${formatKes(totals.oneTime)} one-time`);
  if (totals.monthly > 0) est.push(`${formatKes(totals.monthly)}/month`);
  if (totals.yearly > 0) est.push(`${formatKes(totals.yearly)}/year`);
  if (est.length) lines.push(`Estimate: ${est.join(" + ")}`);
  if (totals.hasQuote) lines.push("Note: includes custom-quote item(s) — fixed price to be confirmed after scoping.");
  if (contact.company) lines.push(`Business: ${contact.company}`);
  if (contact.message.trim()) lines.push(`Notes: ${contact.message.trim()}`);

  const serviceInterest = family === "ADVICE" ? "ADVICE" : `${family}:${code ?? planName ?? ""}`;
  const budgetKes = totals.oneTime + totals.monthly + totals.yearly > 0 ? totals.oneTime + totals.monthly + totals.yearly : null;

  const res = await fetch("/api/public/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: contact.name.trim(),
      email: contact.email.trim().toLowerCase(),
      company: contact.company.trim() || null,
      phone: contact.phone.trim(),
      country: "Kenya",
      serviceInterest,
      budgetKes,
      message: lines.join("\n"),
      source: "project-builder",
    }),
  });
  if (!res.ok) throw new Error("Lead submit failed");
  const data = await res.json();
  useBuilder.getState().patch({ reference: data.reference ?? "LEAD-PENDING" });
}
