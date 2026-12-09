"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Project Builder v3 — the ONE customer flow wizard for the whole platform.
//
// Flow (one decision per step, zero dead ends):
//  1. Website   — build new (site / store / system) or bring an existing site
//  2. Package   — real prices (+ add-ons selectable right here)
//  3. Setup     — the REQUIRED must-have stack: Domain (new or yours) ·
//                 Hosting · Care plan — no business goes live half-ready
//  4. Details   — ≤5 fields, inline validation
//  5. Review    — itemized stack + totals → submit → success
//
// Rules baked in (single source of truth = data.ts):
//  - Migration is ALWAYS free (POLICIES.migration) — never an add-on.
//  - Every build ships with domain + hosting + care (MUST_HAVE_STACK).
//  - Next/Back are ALWAYS reachable: Next is never a dead end — it validates
//    and tells you exactly what to pick (scroll + highlight + toast).
//  - Prices come from the same catalog every page uses — no contradictions.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";
import { create } from "zustand";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  Globe, ShoppingBag, Boxes, ShieldCheck, Sparkles, HelpCircle,
  Check, ChevronLeft, ChevronRight, X, ShieldCheck as TrustShield, MessageCircle,
  Smartphone, Clock, BadgeCheck, PartyPopper, Loader2, ArrowRightLeft,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useCatalog } from "@/hooks/use-catalog";
import { BazionMark } from "@/components/shared/bits";
import {
  WHATSAPP_URL, formatKes, priceLabel,
  ADDON_GROUPS, POLICIES,
  type CatalogOffering, type CatalogPlan,
} from "@/components/site/designs/data";

// ─── Wizard open/close store (public API — unchanged for all designs) ───────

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

// ─── Per-design theme presets (wizard rides along with the active design) ──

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

// ─── Builder state v3 (persisted) ─────────────────────────────────────────────

type Intent = "BUILD" | "EXISTING" | "ADDONS" | "ADVICE";
type BuildFamily = "WEBSITE" | "ECOMMERCE" | "CUSTOM_SYSTEM";
type DomainMode = "NEW" | "EXISTING";

interface Contact { name: string; phone: string; email: string; company: string; message: string }

interface BuilderState {
  step: number; // 1-based index within stepsFor(intent)
  intent: Intent | null;
  buildFamily: BuildFamily | null;
  offeringCode: string | null; // the build package (BUILD intent)
  domainMode: DomainMode | null;
  domainCode: string | null; // domain-coke | domain-com | domain-org (when NEW)
  hostingPlan: string | null; // plan name
  carePlan: string | null; // plan name
  billing: "MONTHLY" | "ANNUAL";
  addonCodes: string[];
  contact: Contact;
  reference: string | null;
  patch: (p: Partial<Omit<BuilderState, "patch" | "reset">>) => void;
  reset: () => void;
}

const EMPTY_CONTACT: Contact = { name: "", phone: "", email: "", company: "", message: "" };

const INITIAL: Omit<BuilderState, "patch" | "reset"> = {
  step: 1,
  intent: null,
  buildFamily: null,
  offeringCode: null,
  domainMode: null,
  domainCode: null,
  hostingPlan: null,
  carePlan: null,
  billing: "MONTHLY",
  addonCodes: [],
  contact: EMPTY_CONTACT,
  reference: null,
};

const useBuilder = create<BuilderState>((set) => ({
  ...INITIAL,
  patch: (p) => set(p),
  reset: () => set({ ...INITIAL }),
}));

const LS_KEY = "bz-builder-v3";

function persist(s: BuilderState) {
  try {
    localStorage.setItem(
      LS_KEY,
      JSON.stringify({
        step: s.step, intent: s.intent, buildFamily: s.buildFamily, offeringCode: s.offeringCode,
        domainMode: s.domainMode, domainCode: s.domainCode, hostingPlan: s.hostingPlan,
        carePlan: s.carePlan, billing: s.billing, addonCodes: s.addonCodes, contact: s.contact,
      })
    );
  } catch { /* private mode */ }
}

function restore() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    const steps = stepsFor(d.intent ?? null);
    if (typeof d.step === "number" && d.step >= 1 && d.step <= steps.length) {
      useBuilder.setState({
        step: d.step,
        intent: d.intent ?? null,
        buildFamily: d.buildFamily ?? null,
        offeringCode: d.offeringCode ?? null,
        domainMode: d.domainMode ?? null,
        domainCode: d.domainCode ?? null,
        hostingPlan: d.hostingPlan ?? null,
        carePlan: d.carePlan ?? null,
        billing: d.billing === "ANNUAL" ? "ANNUAL" : "MONTHLY",
        addonCodes: Array.isArray(d.addonCodes) ? d.addonCodes : [],
        contact: { ...EMPTY_CONTACT, ...(d.contact ?? {}) },
      });
    }
  } catch { /* corrupted */ }
}

// ─── Steps per intent ────────────────────────────────────────────────────────

function stepsFor(intent: Intent | null): string[] {
  if (intent === "BUILD" || intent === "EXISTING") return ["Website", "Package", "Setup", "Details", "Review"];
  if (intent === "ADDONS") return ["Website", "Add-ons", "Details", "Review"];
  if (intent === "ADVICE") return ["Details", "Review"];
  return ["Website"];
}

// ─── Preselect mapping (backward compatible with every design's CTAs) ────────
// Codes/plan names are validated against the live catalog so a stale CTA can
// never dead-end the flow — worst case the user simply re-picks.

function applyPreselect(pre: WizardPreselect, offerings: CatalogOffering[], plans: CatalogPlan[]) {
  const f = (pre.family ?? "").toUpperCase();
  const s = useBuilder.getState();
  const clear = { reference: null };

  if (f === "WEBSITE" || f === "ECOMMERCE" || f === "CUSTOM_SYSTEM") {
    // Takeover = the existing-site path (free audit + free migration).
    if (pre.code === "website-existing") {
      useBuilder.setState({ ...clear, intent: "EXISTING", step: 2 });
      return;
    }
    const valid = pre.code
      ? offerings.some((o) => o.code === pre.code && o.family === f)
      : false;
    useBuilder.setState({
      ...clear,
      intent: "BUILD",
      buildFamily: f,
      offeringCode: valid ? pre.code! : null,
      step: 2,
    });
  } else if (f === "HOSTING" || f === "CARE") {
    // Infra CTAs land on the must-haves step with the plan pre-checked.
    const valid = pre.planName
      ? plans.some((p) => p.name === pre.planName && p.family === f)
      : false;
    useBuilder.setState({
      ...clear,
      intent: "EXISTING",
      ...(f === "HOSTING"
        ? { hostingPlan: valid ? pre.planName! : null }
        : { carePlan: valid ? pre.planName! : null }),
      step: 3,
    });
  } else if (f === "DOMAIN") {
    // "domain-connect" = connect your own; the rest are TLD registrations.
    const code = pre.code ?? "";
    const valid = offerings.some((o) => o.code === code && o.family === "DOMAIN");
    useBuilder.setState({
      ...clear,
      intent: "EXISTING",
      domainMode: !code || !valid ? null : code === "domain-connect" ? "EXISTING" : "NEW",
      domainCode: valid && code !== "domain-connect" ? code : null,
      step: 3,
    });
  } else if (f === "ADDON") {
    const valid = pre.code ? offerings.some((o) => o.code === pre.code && o.family === "ADDON") : false;
    useBuilder.setState({
      ...clear,
      intent: "ADDONS",
      addonCodes: valid && pre.code && !s.addonCodes.includes(pre.code)
        ? [...s.addonCodes, pre.code]
        : s.addonCodes,
      step: 2,
    });
  } else if (f === "ADVICE") {
    useBuilder.setState({ ...clear, intent: "ADVICE", step: 1 });
  } else {
    useBuilder.setState(clear);
  }
}

// ─── Derived helpers ─────────────────────────────────────────────────────────

function buildPackage(s: BuilderState, offerings: CatalogOffering[]): CatalogOffering | null {
  if (s.intent !== "BUILD" || !s.offeringCode) return null;
  return offerings.find((o) => o.code === s.offeringCode && o.family === s.buildFamily) ?? null;
}

export interface Totals {
  oneTime: number;
  monthly: number;
  yearly: number;
  hasQuote: boolean;
}

function computeTotals(s: BuilderState, offerings: CatalogOffering[], plans: CatalogPlan[]): Totals {
  let oneTime = 0, monthly = 0, yearly = 0, hasQuote = false;
  const add = (o?: CatalogOffering | null) => {
    if (!o) return;
    if (o.billingPeriod === "quote" || o.priceKes === null) { hasQuote = true; return; }
    if (o.billingPeriod === "one-time") oneTime += o.priceKes;
    else if (o.billingPeriod === "month") monthly += o.priceKes;
    else if (o.billingPeriod === "year") yearly += o.priceKes;
  };

  add(buildPackage(s, offerings)); // build package (EXISTING takeover is free)

  if (s.domainMode === "NEW" && s.domainCode) add(offerings.find((o) => o.code === s.domainCode)); // /year

  const mustHaves = s.intent === "BUILD" || s.intent === "EXISTING";
  if (mustHaves && s.hostingPlan) {
    const p = plans.find((x) => x.name === s.hostingPlan && x.family === "HOSTING");
    if (p) { if (s.billing === "ANNUAL") yearly += p.priceAnnualKes; else monthly += p.priceMonthlyKes; }
  }
  if (mustHaves && s.carePlan) {
    const p = plans.find((x) => x.name === s.carePlan && x.family === "CARE");
    if (p) { if (s.billing === "ANNUAL") yearly += p.priceAnnualKes; else monthly += p.priceMonthlyKes; }
  }

  for (const c of s.addonCodes) add(offerings.find((o) => o.code === c));
  return { oneTime, monthly, yearly, hasQuote };
}

// ─── The dialog ───────────────────────────────────────────────────────────────

const SERVICE_TILES: { intent: Intent; family: BuildFamily | null; title: string; blurb: string; icon: typeof Globe }[] = [
  { intent: "BUILD", family: "WEBSITE", title: "New website", blurb: "Marketing & CMS sites", icon: Globe },
  { intent: "BUILD", family: "ECOMMERCE", title: "Online store", blurb: "M-Pesa checkout & inventory", icon: ShoppingBag },
  { intent: "BUILD", family: "CUSTOM_SYSTEM", title: "Custom system", blurb: "Portals, school & church systems", icon: Boxes },
  { intent: "EXISTING", family: null, title: "I have a website", blurb: "Free audit & free migration", icon: ShieldCheck },
  { intent: "ADDONS", family: null, title: "Add-ons only", blurb: "SEO, branding, integrations", icon: Sparkles },
];

export function WizardHost() {
  const { open, pre, closeWizard } = useWizard();
  const designId = useDesignId();
  const theme = THEMES[designId] ?? THEMES[1];
  const catalog = useCatalog();
  const { offerings, plans, loading } = catalog;
  const builder = useBuilder();
  const [submitting, setSubmitting] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hydrated = useRef(false);
  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      restore();
    }
  }, []);

  // Apply preselect whenever the wizard is opened.
  useEffect(() => {
    if (!open) return;
    const s = useBuilder.getState();
    applyPreselect(pre, offerings, plans);
    if (s.reference) useBuilder.setState({ reference: null });
  }, [open, pre, offerings, plans]);

  useEffect(() => {
    if (open) persist(useBuilder.getState());
  }, [open, builder.step, builder.intent, builder.buildFamily, builder.offeringCode, builder.domainMode,
    builder.domainCode, builder.hostingPlan, builder.carePlan, builder.billing, builder.addonCodes, builder.contact]);

  const steps = stepsFor(builder.intent);
  const stepIdx = Math.min(builder.step, steps.length); // clamped 1-based
  const totals = useMemo(
    () => computeTotals(builder, offerings, plans),
    [builder, offerings, plans]
  );

  // ── Navigation: Next is NEVER a dead end — it validates with feedback. ──
  function ping(block: string, msg: string) {
    setFlash(block);
    document.getElementById(`wz-${block}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    toast.error(msg);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 1800);
  }

  async function submitLead() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const s = useBuilder.getState();
      await submitLeadImpl(s, offerings, plans);
    } catch {
      toast.error("Something went wrong — please try again or WhatsApp us.");
    } finally {
      setSubmitting(false);
    }
  }

  function goNext() {
    const s = useBuilder.getState();
    const label = stepsFor(s.intent)[s.step - 1];

    // ── Step 1 (Website): needs an intent ──
    if (label === "Website") {
      if (!s.intent) { ping("website", "Pick what you need to continue."); return; }
    }

    // ── Package (BUILD): a package is required ──
    if (label === "Package" && s.intent === "BUILD") {
      if (!s.offeringCode) { ping("package", "Choose a package to continue."); return; }
    }

    // ── Add-ons (ADDONS): at least one add-on ──
    if (label === "Add-ons" && s.intent === "ADDONS") {
      if (!s.addonCodes.length) { ping("addons", "Pick at least one add-on to continue."); return; }
    }

    // ── Setup: the required must-have stack (domain · hosting · care) ──
    if (label === "Setup") {
      if (!s.domainMode || (s.domainMode === "NEW" && !s.domainCode)) { ping("domain", "Choose your domain to continue."); return; }
      if (!s.hostingPlan) { ping("hosting", "Choose a hosting plan to continue."); return; }
      if (!s.carePlan) { ping("care", "Choose a care plan to continue."); return; }
    }

    // ── Details: inline validation + focus first invalid field ──
    if (label === "Details") {
      const errs = errorsFor(s.contact);
      if (!errs.ok) {
        const first = errs.name ? "name" : errs.phone ? "phone" : "email";
        document.getElementById(`wz-field-${first}`)?.focus();
        ping("details", errs.name ?? errs.phone ?? errs.email ?? "Check your details.");
        return;
      }
    }

    if (label === "Review") { void submitLead(); return; }
    s.patch({ step: Math.min(stepsFor(s.intent).length, s.step + 1) });
  }

  function goBack() {
    const s = useBuilder.getState();
    if (s.step > 1) s.patch({ step: s.step - 1 });
  }

  const isDark = theme.surface === "dark";
  const hasReference = !!builder.reference;
  const nextLabel = (() => {
    const label = steps[stepIdx - 1];
    if (label === "Review") return submitting ? "Submitting…" : "Submit request";
    if (label === "Website") return builder.intent ? "Continue" : "Choose your website";
    return "Continue";
  })();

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
        {/* main column — min-h-0 lets the grid shrink it so the footer (Back/Next)
            always stays pinned inside the dialog on ANY viewport height */}
        <div className={cn("flex min-h-0 min-w-0 flex-col", isDark ? "bg-[#0B1322] text-slate-100" : "bg-white text-slate-900")}>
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

          {/* progress — clickable for any visited step */}
          <div className={cn("border-b px-5 py-3 sm:px-7", isDark ? "border-white/10" : "border-slate-200/80")}>
            <div className="flex items-center gap-1 sm:gap-2" role="tablist" aria-label="Builder steps">
              {steps.map((label, i) => {
                const n = i + 1;
                const done = n < stepIdx || hasReference;
                const active = n === stepIdx && !hasReference;
                const clickable = n < stepIdx && !hasReference;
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
                        (active || done) && "border-[color:var(--wz-accent)] bg-[color:var(--wz-accent)] text-[color:var(--wz-accent-fg)]",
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
                key={builder.reference ? "success" : `${builder.intent}-${stepIdx}`}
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
                ) : steps[stepIdx - 1] === "Website" ? (
                  <StepWebsite isDark={isDark} flash={flash} offerings={offerings} plans={plans} />
                ) : steps[stepIdx - 1] === "Package" ? (
                  <StepPackage isDark={isDark} flash={flash} loading={loading} offerings={offerings} />
                ) : steps[stepIdx - 1] === "Add-ons" ? (
                  <StepAddonsOnly isDark={isDark} flash={flash} loading={loading} offerings={offerings} />
                ) : steps[stepIdx - 1] === "Setup" ? (
                  <StepSetup isDark={isDark} flash={flash} loading={loading} offerings={offerings} plans={plans} />
                ) : steps[stepIdx - 1] === "Details" ? (
                  <StepDetails isDark={isDark} flash={flash} />
                ) : (
                  <StepReview isDark={isDark} totals={totals} offerings={offerings} plans={plans} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* footer — Back + Next are ALWAYS reachable */}
          {!hasReference && (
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
                {stepIdx > 1 && (
                  <button
                    onClick={goBack}
                    aria-label="Go back one step"
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                      isDark ? "text-slate-300 hover:bg-white/10" : "text-slate-600 hover:bg-slate-100"
                    )}
                  >
                    <ChevronLeft size={15} /> Back
                  </button>
                )}
                <button
                  onClick={goNext}
                  disabled={submitting || (loading && needsCatalog(steps[stepIdx - 1]))}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--wz-accent)] px-4 py-2 text-sm font-semibold text-[color:var(--wz-accent-fg)] shadow-sm transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-wait disabled:opacity-40"
                >
                  {(submitting || (loading && needsCatalog(steps[stepIdx - 1]))) && <Loader2 size={15} className="animate-spin" />}
                  {nextLabel}
                  {steps[stepIdx - 1] !== "Review" && <ChevronRight size={15} />}
                </button>
              </div>
            </footer>
          )}

          {/* mobile running total bar */}
          {!hasReference && stepIdx >= 2 && (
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
            "hidden min-h-0 flex-col overflow-y-auto border-l lg:flex",
            isDark ? "border-white/10 bg-[#0E1730]" : "border-slate-200/80 bg-slate-50"
          )}
        >
          <SummaryRail isDark={isDark} totals={totals} offerings={offerings} plans={plans} />
        </aside>
      </DialogContent>
    </Dialog>
  );

  // ── nested step views (close over builder state) ──

  function StepWebsite({ isDark, flash, offerings, plans }: { isDark: boolean; flash: string | null; offerings: CatalogOffering[]; plans: CatalogPlan[] }) {
    function pick(t: (typeof SERVICE_TILES)[number]) {
      builder.patch({
        intent: t.intent,
        buildFamily: t.family,
        offeringCode: t.intent === "BUILD" ? null : builder.offeringCode,
        step: 2, // selecting IS advancing — zero extra clicks
      });
    }
    return (
      <div id="wz-website" className={cn("rounded-2xl", flash === "website" && "animate-pulse ring-2 ring-rose-400")}>
        <StepHeading
          isDark={isDark}
          title="What are we building?"
          sub="Every business needs the same four things — website, domain, hosting, care. Start with the website."
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {SERVICE_TILES.map((t) => {
            const active =
              builder.intent === t.intent &&
              (t.intent !== "BUILD" || builder.buildFamily === t.family);
            const from = t.family ? familyMin(t.family, offerings, plans) : t.intent === "ADDONS" ? familyMin("ADDON", offerings, plans) : "";
            return (
              <button
                key={t.title}
                onClick={() => pick(t)}
                aria-pressed={active}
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
                    {t.intent === "EXISTING" ? "Free audit · free migration" : t.blurb}
                    {from && !active ? ` · ${from}` : ""}
                  </span>
                </span>
                {active && <Check size={16} className="ml-auto shrink-0 text-[color:var(--wz-accent)]" />}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => builder.patch({ intent: "ADVICE", step: 1 })}
          className={cn(
            "mt-3 flex w-full items-center gap-3 rounded-xl border border-dashed p-3.5 text-left transition-colors",
            isDark ? "border-white/15 hover:bg-white/5" : "border-slate-300 hover:bg-slate-50"
          )}
        >
          <HelpCircle size={19} className={isDark ? "text-slate-400" : "text-slate-500"} />
          <span className="text-sm">
            <span className="font-semibold">Not sure? Advise me — free consultation.</span>{" "}
            <span className={isDark ? "text-slate-400" : "text-slate-500"}>Skip straight to details; we&apos;ll recommend the right stack.</span>
          </span>
        </button>
      </div>
    );
  }

  function StepPackage({ isDark, flash, loading, offerings }: { isDark: boolean; flash: string | null; loading: boolean; offerings: CatalogOffering[] }) {
    const s = builder;
    if (s.intent === "EXISTING") {
      // Existing site — takeover is free: audit + free migration, then pick care in Setup.
      return (
        <div>
          <StepHeading
            isDark={isDark}
            title="Your site, taken over"
            sub="Free audit, free migration, zero downtime — you keep your content and your domain."
          />
          <div className={cn("rounded-xl border p-4", isDark ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-slate-50")}>
            <div className="flex items-start gap-3">
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-emerald-500")}>
                <ArrowRightLeft size={19} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">Existing Site Takeover — free</p>
                <p className={cn("mt-0.5 text-xs leading-relaxed", isDark ? "text-slate-400" : "text-slate-500")}>
                  {POLICIES.migration.body} Next you&apos;ll pick your domain, hosting and care plan.
                </p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {["Compatibility & DNS audit", "Zero-downtime migration", "SSL readiness check", "24–48h typical switch"].map((f) => (
                    <li key={f} className={cn("rounded-full px-2 py-0.5 text-[10.5px]", isDark ? "bg-white/8 text-slate-300" : "bg-white text-slate-600")}>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <AddonPicker isDark={isDark} loading={loading} offerings={offerings} />
        </div>
      );
    }

    if (s.intent === "ADDONS") {
      return <StepAddonsOnly isDark={isDark} flash={flash} loading={loading} offerings={offerings} />;
    }

    // BUILD — choose the package; add-ons selectable right here.
    const list = offerings.filter((o) => o.family === s.buildFamily && o.code !== "website-existing");
    return (
      <div>
        <div
          id="wz-package"
          className={cn(
            "rounded-2xl",
            flash === "package" && "animate-pulse ring-2 ring-rose-400"
          )}
        >
          <StepHeading
            isDark={isDark}
            title="Choose your package"
            sub="Prices are final — no hidden costs. Add-ons are optional and selectable below."
          />
          {loading && !list.length ? (
            <PackageSkeleton isDark={isDark} />
          ) : (
            <div className={cn("grid gap-2.5", list.length > 3 ? "sm:grid-cols-2" : "sm:grid-cols-1")}>
              {list.map((o) => {
                const active = s.offeringCode === o.code;
                return (
                  <button
                    key={o.code}
                    onClick={() => builder.patch({ offeringCode: o.code })}
                    aria-pressed={active}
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
          )}
        </div>
        <AddonPicker isDark={isDark} loading={loading} offerings={offerings} />
      </div>
    );
  }

  function StepAddonsOnly({ isDark, flash, loading, offerings }: { isDark: boolean; flash: string | null; loading: boolean; offerings: CatalogOffering[] }) {
    return (
      <div id="wz-addons" className={cn("rounded-2xl", flash === "addons" && "animate-pulse ring-2 ring-rose-400")}>
        <StepHeading
          isDark={isDark}
          title="Pick your add-ons"
          sub="Your site stays where it is — we deliver these on your current setup. Need hosting or a care plan too? Mention it in the notes."
        />
        <AddonPicker isDark={isDark} loading={loading} offerings={offerings} embedded />
      </div>
    );
  }

  function AddonPicker({ isDark, loading, offerings, embedded }: { isDark: boolean; loading: boolean; offerings: CatalogOffering[]; embedded?: boolean }) {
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

    if (loading && !groups.some((g) => g.items.length)) {
      return <PackageSkeleton isDark={isDark} />;
    }

    return (
      <div className={embedded ? "" : "mt-6"}>
        {!embedded && (
          <p className={cn("mb-2 text-[11px] font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>
            Power it up — optional add-ons
          </p>
        )}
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

  function RequiredChip() {
    return (
      <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-500">
        Required
      </span>
    );
  }

  function StepSetup({ isDark, flash, loading, offerings, plans }: { isDark: boolean; flash: string | null; loading: boolean; offerings: CatalogOffering[]; plans: CatalogPlan[] }) {
    const s = builder;
    const domains = offerings.filter((o) => o.family === "DOMAIN" && o.code !== "domain-connect");
    const hosting = plans.filter((p) => p.family === "HOSTING");
    const care = plans.filter((p) => p.family === "CARE");

    const blockCls = (id: string) =>
      cn("rounded-2xl", flash === id && "animate-pulse ring-2 ring-rose-400");

    return (
      <div>
        <StepHeading
          isDark={isDark}
          title="The complete stack"
          sub={POLICIES.stack.body}
        />

        {/* billing toggle — shared by hosting + care */}
        <div className={cn("mb-5 inline-flex rounded-xl p-1", isDark ? "bg-white/5" : "bg-slate-100")}>
          {(["MONTHLY", "ANNUAL"] as const).map((b) => (
            <button
              key={b}
              onClick={() => builder.patch({ billing: b })}
              aria-pressed={s.billing === b}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
                s.billing === b
                  ? "bg-[color:var(--wz-accent)] text-[color:var(--wz-accent-fg)]"
                  : isDark ? "text-slate-400" : "text-slate-500"
              )}
            >
              {b === "MONTHLY" ? "Monthly" : "Annual · 2 months free"}
            </button>
          ))}
        </div>

        {/* ── 1. Domain (required — register new or connect yours) ── */}
        <section id="wz-domain" className={blockCls("domain")}>
          <header className="mb-2 flex items-center gap-2">
            <h4 className="text-sm font-bold tracking-tight">1. Domain</h4>
            <RequiredChip />
          </header>
          <p className={cn("mb-2.5 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>
            Register a new one, or connect the domain you already own — free either way to point at Bazion.
          </p>
          {loading && !domains.length ? (
            <PackageSkeleton isDark={isDark} />
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {domains.map((d) => (
                <OptionCard
                  key={d.code}
                  isDark={isDark}
                  active={s.domainMode === "NEW" && s.domainCode === d.code}
                  title={d.name}
                  sub={d.tagline}
                  price={`${formatKes(d.priceKes ?? 0)}/yr`}
                  badge={d.popular ? "Best for Kenya" : undefined}
                  onClick={() => builder.patch({ domainMode: "NEW", domainCode: d.code })}
                />
              ))}
              <OptionCard
                isDark={isDark}
                active={s.domainMode === "EXISTING"}
                title="I already own a domain"
                sub="Keep your address — we point DNS & SSL"
                price="Free"
                onClick={() => builder.patch({ domainMode: "EXISTING", domainCode: null })}
              />
            </div>
          )}
        </section>

        {/* ── 2. Hosting (required — managed by Bazion) ── */}
        <section id="wz-hosting" className={cn("mt-5", blockCls("hosting"))}>
          <header className="mb-2 flex items-center gap-2">
            <h4 className="text-sm font-bold tracking-tight">2. Managed hosting</h4>
            <RequiredChip />
          </header>
          <p className={cn("mb-2.5 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>
            Sites we build and care for run on our managed cloud — that&apos;s how we guarantee uptime, speed and support.
          </p>
          {s.intent === "EXISTING" && (
            <p className="mb-2.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[11.5px] font-medium text-emerald-600 dark:text-emerald-400">
              <ArrowRightLeft size={13} /> {POLICIES.migration.short} — {POLICIES.migration.label}. No data lost.
            </p>
          )}
          {loading && !hosting.length ? (
            <PackageSkeleton isDark={isDark} />
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {hosting.map((p) => (
                <OptionCard
                  key={p.name}
                  isDark={isDark}
                  active={s.hostingPlan === p.name}
                  title={p.name}
                  sub={`${p.uptimeSla} uptime · P1 in ${p.p1ResponseMinutes}m · ${p.maxBackupRetention}d backups`}
                  price={s.billing === "ANNUAL" ? `${formatKes(p.priceAnnualKes)}/yr` : `${formatKes(p.priceMonthlyKes)}/mo`}
                  badge={p.tier === "GROWTH" ? "Most popular" : undefined}
                  onClick={() => builder.patch({ hostingPlan: p.name })}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── 3. Care plan (required — updates, backups, security) ── */}
        <section id="wz-care" className={cn("mt-5", blockCls("care"))}>
          <header className="mb-2 flex items-center gap-2">
            <h4 className="text-sm font-bold tracking-tight">3. Care plan</h4>
            <RequiredChip />
          </header>
          <p className={cn("mb-2.5 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>
            Proactive updates, security patching, backups and priority support — so nothing breaks silently.
          </p>
          {loading && !care.length ? (
            <PackageSkeleton isDark={isDark} />
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {care.map((p) => (
                <OptionCard
                  key={p.name}
                  isDark={isDark}
                  active={s.carePlan === p.name}
                  title={p.name.replace("Care ", "")}
                  sub={`${p.uptimeSla} uptime · ${p.hasSecurityMgmt ? "security mgmt" : "core updates"} · ${p.hasDedicatedAM ? "dedicated manager" : "priority support"}`}
                  price={s.billing === "ANNUAL" ? `${formatKes(p.priceAnnualKes)}/yr` : `${formatKes(p.priceMonthlyKes)}/mo`}
                  badge={p.tier === "GROWTH" ? "Most popular" : undefined}
                  onClick={() => builder.patch({ carePlan: p.name })}
                />
              ))}
            </div>
          )}
        </section>

        <p className={cn("mt-4 text-[11px] leading-relaxed", isDark ? "text-slate-500" : "text-slate-400")}>
          Switch or cancel plans anytime. Annual billing saves 2 months. M-Pesa accepted.
        </p>
      </div>
    );
  }

  function StepDetails({ isDark, flash }: { isDark: boolean; flash: string | null }) {
    const c = builder.contact;
    const errs = errorsFor(c);
    const isAdvice = builder.intent === "ADVICE";

    return (
      <div id="wz-details" className={cn("rounded-2xl", flash === "details" && "animate-pulse ring-2 ring-rose-400")}>
        <StepHeading
          isDark={isDark}
          title={isAdvice ? "Tell us about your project" : "Your details"}
          sub="We reply within 24 hours with a confirmation and next steps."
        />
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field isDark={isDark} label="Full name" required error={errs.name} className="sm:col-span-2">
            <Input
              id="wz-field-name"
              value={c.name}
              onChange={(e) => builder.patch({ contact: { ...c, name: e.target.value } })}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); goNext(); } }}
              placeholder="e.g. Wanjiku Mwangi"
              autoComplete="name"
              className={inputCls(isDark)}
            />
          </Field>
          <Field isDark={isDark} label="Phone (M-Pesa ready)" required error={errs.phone}>
            <Input
              id="wz-field-phone"
              value={c.phone}
              onChange={(e) => builder.patch({ contact: { ...c, phone: e.target.value } })}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); goNext(); } }}
              placeholder="+254 7XX XXX XXX"
              inputMode="tel"
              autoComplete="tel"
              className={inputCls(isDark)}
            />
          </Field>
          <Field isDark={isDark} label="Email" required error={errs.email}>
            <Input
              id="wz-field-email"
              value={c.email}
              onChange={(e) => builder.patch({ contact: { ...c, email: e.target.value } })}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); goNext(); } }}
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
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); goNext(); } }}
              placeholder="e.g. Amani Interiors"
              autoComplete="organization"
              className={inputCls(isDark)}
            />
          </Field>
          <Field isDark={isDark} label="Anything else? (optional)" className="sm:col-span-2">
            <Textarea
              value={c.message}
              onChange={(e) => builder.patch({ contact: { ...c, message: e.target.value } })}
              placeholder={
                builder.intent === "EXISTING" || isAdvice
                  ? "Your current site, deadlines, examples you like…"
                  : "Deadlines, examples you like, must-have features…"
              }
              rows={3}
              className={inputCls(isDark)}
            />
          </Field>
        </div>

        <div className={cn("mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]", isDark ? "text-slate-400" : "text-slate-500")}>
          <span className="inline-flex items-center gap-1"><Smartphone size={13} className="text-emerald-500" /> M-Pesa accepted</span>
          <span className="inline-flex items-center gap-1"><Clock size={13} /> Reply within 24h</span>
          <span className="inline-flex items-center gap-1"><TrustShield size={13} /> Your data stays private</span>
        </div>
      </div>
    );
  }

  function StepReview({ isDark, totals, offerings, plans }: { isDark: boolean; totals: Totals; offerings: CatalogOffering[]; plans: CatalogPlan[] }) {
    const s = builder;
    const pkg = buildPackage(s, offerings);
    const domain = s.domainMode === "NEW" ? offerings.find((o) => o.code === s.domainCode) : null;
    const hosting = s.hostingPlan ? plans.find((p) => p.name === s.hostingPlan && p.family === "HOSTING") : null;
    const care = s.carePlan ? plans.find((p) => p.name === s.carePlan && p.family === "CARE") : null;
    const addons = s.addonCodes.map((c) => offerings.find((o) => o.code === c)).filter(Boolean) as CatalogOffering[];
    const quoteItems: string[] = [];
    if (pkg?.billingPeriod === "quote") quoteItems.push(pkg.name);
    for (const a of addons) if (a.billingPeriod === "quote") quoteItems.push(a.name);

    return (
      <div>
        <StepHeading isDark={isDark} title="Review your request" sub="The complete stack, itemized — check everything, then we take it from here." />
        <div className={cn("overflow-hidden rounded-xl border", isDark ? "border-white/10" : "border-slate-200")}>
          <Row isDark={isDark} label="Website">
            {s.intent === "BUILD" && pkg
              ? `New build — ${pkg.name}`
              : s.intent === "EXISTING"
                ? "Existing site takeover (free audit & migration)"
                : s.intent === "ADDONS"
                  ? "Add-ons only — site stays as is"
                  : "Free consultation"}
          </Row>
          {s.intent === "BUILD" && pkg && (
            <Row isDark={isDark} label="Package" strong>
              {pkg.name} — {priceLabel(pkg.priceKes, pkg.billingPeriod)}
            </Row>
          )}
          {(s.intent === "BUILD" || s.intent === "EXISTING") && (
            <>
              <Row isDark={isDark} label="Domain" strong={!!domain}>
                {s.domainMode === "NEW" && domain
                  ? `Register ${domain.name} — ${formatKes(domain.priceKes ?? 0)}/yr`
                  : s.domainMode === "EXISTING"
                    ? "Connect your existing domain — free"
                    : "—"}
              </Row>
              <Row isDark={isDark} label="Hosting" strong>
                {hosting
                  ? `${hosting.name} — ${s.billing === "ANNUAL" ? `${formatKes(hosting.priceAnnualKes)}/yr` : `${formatKes(hosting.priceMonthlyKes)}/mo`}`
                  : "—"}
              </Row>
              <Row isDark={isDark} label="Care plan" strong>
                {care
                  ? `${care.name} — ${s.billing === "ANNUAL" ? `${formatKes(care.priceAnnualKes)}/yr` : `${formatKes(care.priceMonthlyKes)}/mo`}`
                  : "—"}
              </Row>
            </>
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

  function SummaryRail({ isDark, totals, offerings, plans }: { isDark: boolean; totals: Totals; offerings: CatalogOffering[]; plans: CatalogPlan[] }) {
    const s = builder;
    const pkg = buildPackage(s, offerings);
    const domain = s.domainMode === "NEW" ? offerings.find((o) => o.code === s.domainCode) : null;
    const hosting = s.hostingPlan ? plans.find((p) => p.name === s.hostingPlan && p.family === "HOSTING") : null;
    const care = s.carePlan ? plans.find((p) => p.name === s.carePlan && p.family === "CARE") : null;
    const addons = s.addonCodes.map((c) => offerings.find((o) => o.code === c)).filter(Boolean) as CatalogOffering[];

    return (
      <div className="flex h-full flex-col gap-4 p-5">
        <p className={cn("text-[11px] font-semibold uppercase tracking-wider", isDark ? "text-slate-500" : "text-slate-400")}>
          Your build so far
        </p>
        <div className="space-y-2.5 text-[13px]">
          <RailItem
            isDark={isDark}
            label="Website"
            value={
              s.intent === "BUILD" ? "New build"
                : s.intent === "EXISTING" ? "Existing site"
                  : s.intent === "ADDONS" ? "Add-ons only"
                    : "Free consultation"
            }
            price={s.intent === "ADVICE" ? "Free" : undefined}
          />
          {pkg && <RailItem isDark={isDark} label="Package" value={pkg.name} price={priceLabel(pkg.priceKes, pkg.billingPeriod, { compact: true })} />}
          {(s.intent === "BUILD" || s.intent === "EXISTING") && (
            <>
              <RailItem
                isDark={isDark}
                label="Domain"
                value={s.domainMode === "NEW" ? (domain?.name ?? "Register new") : s.domainMode === "EXISTING" ? "Yours — free" : "—"}
                price={s.domainMode === "NEW" && domain ? `${formatKes(domain.priceKes ?? 0)}/yr` : undefined}
              />
              <RailItem
                isDark={isDark}
                label="Hosting"
                value={hosting?.name ?? "—"}
                price={hosting ? (s.billing === "ANNUAL" ? `${formatKes(hosting.priceAnnualKes)}/yr` : `${formatKes(hosting.priceMonthlyKes)}/mo`) : undefined}
              />
              <RailItem
                isDark={isDark}
                label="Care"
                value={care?.name.replace("Care ", "") ?? "—"}
                price={care ? (s.billing === "ANNUAL" ? `${formatKes(care.priceAnnualKes)}/yr` : `${formatKes(care.priceMonthlyKes)}/mo`) : undefined}
              />
            </>
          )}
          {addons.map((a) => (
            <RailItem key={a.code} isDark={isDark} label="Add-on" value={a.name} price={priceLabel(a.priceKes, a.billingPeriod, { compact: true })} />
          ))}
        </div>
        <div className="mt-auto space-y-1.5 rounded-xl border border-[color:var(--wz-accent)]/25 bg-[color:var(--wz-accent)]/[0.05] p-3.5 text-[13px]">
          <SummaryTotals totals={totals} />
        </div>
        <p className={cn("text-[10.5px] leading-relaxed", isDark ? "text-slate-500" : "text-slate-400")}>
          {POLICIES.stack.title}: website · domain · hosting · care — {POLICIES.migration.short.toLowerCase()} when you move.
        </p>
      </div>
    );
  }
}

// ─── Small pieces ─────────────────────────────────────────────────────────────

function needsCatalog(stepLabel?: string): boolean {
  return stepLabel === "Package" || stepLabel === "Add-ons" || stepLabel === "Setup";
}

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
        <p className="italic opacity-70">Pick your stack to see live prices here</p>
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

/** Compact selectable option card used by the must-have blocks. */
function OptionCard({
  isDark, active, title, sub, price, badge, onClick,
}: {
  isDark: boolean; active: boolean; title: string; sub: string; price: string; badge?: string; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "relative rounded-xl border p-3.5 text-left transition-all",
        active
          ? "border-[color:var(--wz-accent)] bg-[color:var(--wz-accent)]/[0.06] ring-1 ring-[color:var(--wz-accent)]"
          : isDark ? "border-white/10 hover:border-white/25" : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
      )}
    >
      {badge && (
        <span className="absolute -top-2 right-3 rounded-full bg-[color:var(--wz-accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--wz-accent-fg)]">
          {badge}
        </span>
      )}
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[13px] font-semibold">{title}</p>
        <p className="text-xs font-bold">{price}</p>
      </div>
      <p className={cn("mt-0.5 text-[11px] leading-snug", isDark ? "text-slate-400" : "text-slate-500")}>{sub}</p>
    </button>
  );
}

function PackageSkeleton({ isDark }: { isDark: boolean }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2" aria-busy="true" aria-label="Loading options">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={cn(
            "h-[76px] animate-pulse rounded-xl",
            isDark ? "bg-white/5" : "bg-slate-100"
          )}
        />
      ))}
    </div>
  );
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

async function submitLeadImpl(s: BuilderState, offerings: CatalogOffering[], plans: CatalogPlan[]): Promise<void> {
  const pkg = buildPackage(s, offerings);
  const domain = s.domainMode === "NEW" ? offerings.find((o) => o.code === s.domainCode) : null;
  const hosting = s.hostingPlan ? plans.find((p) => p.name === s.hostingPlan && p.family === "HOSTING") : null;
  const care = s.carePlan ? plans.find((p) => p.name === s.carePlan && p.family === "CARE") : null;
  const addons = s.addonCodes.map((c) => offerings.find((o) => o.code === c)).filter(Boolean) as CatalogOffering[];
  const totals = computeTotals(s, offerings, plans);

  const lines: string[] = ["[Project Builder request]"];
  if (s.intent === "BUILD" && pkg) {
    lines.push(`Website: New build — ${pkg.name} — ${priceLabel(pkg.priceKes, pkg.billingPeriod)}`);
  } else if (s.intent === "EXISTING") {
    lines.push("Website: Existing site takeover — free audit & free migration");
  } else if (s.intent === "ADDONS") {
    lines.push("Website: Add-ons only — site stays as is");
  } else {
    lines.push("Website: Free consultation (advise me)");
  }
  if (s.intent === "BUILD" || s.intent === "EXISTING") {
    lines.push(
      domain
        ? `Domain: Register ${domain.name} — ${formatKes(domain.priceKes ?? 0)}/year`
        : s.domainMode === "EXISTING"
          ? "Domain: Connect existing domain — free"
          : "Domain: —"
    );
    lines.push(
      hosting
        ? `Hosting: ${hosting.name} — ${s.billing === "ANNUAL" ? `${formatKes(hosting.priceAnnualKes)}/year` : `${formatKes(hosting.priceMonthlyKes)}/month`}`
        : "Hosting: —"
    );
    lines.push(
      care
        ? `Care plan: ${care.name} — ${s.billing === "ANNUAL" ? `${formatKes(care.priceAnnualKes)}/year` : `${formatKes(care.priceMonthlyKes)}/month`}`
        : "Care plan: —"
    );
  }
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
  if (s.contact.company) lines.push(`Business: ${s.contact.company}`);
  if (s.contact.message.trim()) lines.push(`Notes: ${s.contact.message.trim()}`);

  const serviceInterest =
    s.intent === "BUILD"
      ? `${s.buildFamily}:${s.offeringCode ?? ""}`
      : s.intent === "EXISTING"
        ? "WEBSITE:website-existing"
        : s.intent;
  const budgetKes = totals.oneTime + totals.monthly + totals.yearly > 0 ? totals.oneTime + totals.monthly + totals.yearly : null;

  const res = await fetch("/api/v1/public/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: s.contact.name.trim(),
      email: s.contact.email.trim().toLowerCase(),
      company: s.contact.company.trim() || null,
      phone: s.contact.phone.trim(),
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
