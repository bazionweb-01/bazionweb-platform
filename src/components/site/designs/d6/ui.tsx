"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — shared UI atoms, ported 1:1 from the legacy repo:
//   ui/Logo.tsx · ui/BackToTop.tsx · ui/WhatsAppChat.tsx · ui/WhatsAppIcon.tsx
//   ui/CookieBanner.tsx · seo/Breadcrumbs.tsx · seo/JsonLd.tsx
//   market/MarketPrice.tsx · navigation/ClientJourneyProgress.tsx
//   faq/FaqAccordion.tsx · ui/QueryState.tsx
// Adaptations: next/link → D6Link, next/navigation → d6 hash router,
// market context → useD6Market, order-starting CTAs → platform wizard.
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  ArrowUp,
  ChevronRight,
  ChevronDown,
  Cookie,
  X,
  Layers,
  FileText,
  Receipt,
  CreditCard,
  Rocket,
  Check,
  Loader2,
  AlertTriangle,
  Inbox,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWizard } from "@/components/site/wizard-v2";
import { D6Link, useD6Path, useD6SearchParams } from "./router";
import { useD6Market, WHATSAPP_DEFAULT_MESSAGE, buildWhatsAppLink, trackWhatsAppOpen, type WhatsAppSource } from "./lib";

// ─── Logo (legacy ui/Logo.tsx; brand assets mapped to our /brand/*) ─────────

type D6LogoProps = {
  /** light = dark wordmark text for white/light backgrounds; dark = white wordmark text for dark backgrounds */
  variant?: "light" | "dark";
  /** Link target. Pass null to render a plain span (e.g. inside another link). */
  href?: string | null;
  /** When true (default) renders the "BazionWeb" brand name text beside the logo image. */
  wordmark?: boolean;
  className?: string;
  markClassName?: string;
  textClassName?: string;
  priority?: boolean;
};

export function D6Logo({
  variant = "light",
  href = "/",
  wordmark = true,
  className,
  markClassName,
  textClassName,
  priority = false,
}: D6LogoProps) {
  const logoSrc = variant === "dark" ? "/brand/logo-light.png" : "/brand/logo-dark.png";

  const content = (
    <>
      <Image
        src={logoSrc}
        alt="BazionWeb – Build, Host n Grow"
        width={320}
        height={320}
        priority={priority}
        sizes="(max-width: 640px) 120px, 240px"
        className={cn("h-14 w-auto shrink-0 object-contain", markClassName)}
      />
      {wordmark && (
        <span
          className={cn(
            "font-extrabold text-xl tracking-tight leading-none",
            variant === "light" ? "text-[#0F172A]" : "text-white",
            textClassName,
          )}
        >
          BazionWeb
        </span>
      )}
    </>
  );

  if (href === null) {
    return <span className={cn("inline-flex items-center gap-3 shrink-0", className)}>{content}</span>;
  }

  return (
    <D6Link
      href={href}
      ariaLabel="BazionWeb home"
      className={cn("inline-flex items-center gap-3 shrink-0", className)}
    >
      {content}
    </D6Link>
  );
}

// ─── Back to top (legacy ui/BackToTop.tsx) ───────────────────────────────────

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className={cn(
        "fixed bottom-24 right-6 z-40 w-11 h-11 rounded-full bg-white border border-slate-200 shadow-card-lg",
        "items-center justify-center text-slate-600 hover:text-[#2563EB] hover:border-blue-200",
        "transition-all duration-300 flex",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none",
      )}
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}

// ─── WhatsApp icon (legacy ui/WhatsAppIcon.tsx) ──────────────────────────────

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={cn("h-4 w-4", className)}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

// ─── WhatsApp link + floating chat (legacy ui/WhatsAppChat.tsx) ──────────────

interface WhatsAppLinkProps {
  source: WhatsAppSource;
  message?: string;
  className?: string;
  iconClassName?: string;
  children?: React.ReactNode;
  ariaLabel?: string;
  onClick?: () => void;
}

export function WhatsAppLink({
  source,
  message = WHATSAPP_DEFAULT_MESSAGE,
  className,
  iconClassName,
  children,
  ariaLabel,
  onClick,
}: WhatsAppLinkProps) {
  return (
    <a
      href={buildWhatsAppLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        trackWhatsAppOpen(source);
        onClick?.();
      }}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={cn("inline-flex items-center gap-2", className)}
    >
      <WhatsAppIcon className={iconClassName} />
      {children}
    </a>
  );
}

interface WhatsAppFloatingChatProps {
  source: WhatsAppSource;
  message?: string;
  label?: string;
  className?: string;
}

const HIDDEN_WIDGET_PREFIXES = ["/checkout", "/store"];

export function WhatsAppFloatingChat({
  source,
  message = WHATSAPP_DEFAULT_MESSAGE,
  label = "Chat on WhatsApp",
  className,
}: WhatsAppFloatingChatProps) {
  const pathname = useD6Path();

  // Keep checkout and store controls unobstructed; both provide their own
  // contextual support prompts.
  if (HIDDEN_WIDGET_PREFIXES.some((prefix) => pathname?.startsWith(prefix))) {
    return null;
  }

  return (
    <div className={cn("fixed bottom-6 right-6 z-40 print:hidden", className)}>
      <a
        href={buildWhatsAppLink(message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWhatsAppOpen(source)}
        aria-label={label}
        title={label}
        className="group flex items-center gap-2.5 rounded-full border border-white/20 bg-[#25D366] py-3 pl-3.5 pr-4 text-xs font-bold text-white shadow-xl shadow-[#25D366]/25 transition-all duration-150 hover:scale-105 hover:bg-[#1EBE5A] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40"
      >
        <WhatsAppIcon className="h-5 w-5 shrink-0" />
        <span className="hidden sm:inline">{label}</span>
      </a>
    </div>
  );
}

// ─── Cookie banner (legacy ui/CookieBanner.tsx) ──────────────────────────────

type ConsentState = "pending" | "accepted" | "declined";

type PosthogWindow = Window & {
  posthog?: { opt_in_capturing: () => void; opt_out_capturing: () => void };
};

export function CookieBanner() {
  // Consent is read once via lazy state (SSR renders "pending" + hidden — the
  // delayed reveal below keeps first paint identical, so no hydration mismatch).
  const [state, setState] = useState<ConsentState>(() => {
    if (typeof window === "undefined") return "pending";
    return (localStorage.getItem("bw_cookie_consent") as ConsentState | null) ?? "pending";
  });
  const [visible, setVisible] = useState(false);

  // Reveal the banner only for visitors with no stored decision (delayed, as legacy).
  useEffect(() => {
    if (state !== "pending") return;
    const t = setTimeout(() => setVisible(true), 1500);
    return () => clearTimeout(t);
  }, [state]);

  function accept() {
    localStorage.setItem("bw_cookie_consent", "accepted");
    setState("accepted");
    setVisible(false);
    // Enable PostHog analytics
    if (typeof window !== "undefined" && (window as PosthogWindow).posthog) {
      (window as PosthogWindow).posthog!.opt_in_capturing();
    }
  }

  function decline() {
    localStorage.setItem("bw_cookie_consent", "declined");
    setState("declined");
    setVisible(false);
    // Disable PostHog analytics
    if (typeof window !== "undefined" && (window as PosthogWindow).posthog) {
      (window as PosthogWindow).posthog!.opt_out_capturing();
    }
  }

  if (!visible || state !== "pending") return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
      className="fixed bottom-32 left-4 right-4 md:right-auto md:left-6 md:bottom-6 md:max-w-sm z-50 animate-fade-up"
    >
      <div className="bg-[#0F172A] rounded-2xl shadow-2xl border border-white/10 p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Cookie className="w-4 h-4 text-[#14B8A6] shrink-0" />
            <span className="text-sm font-bold text-white">Cookie preferences</span>
          </div>
          <button
            onClick={decline}
            aria-label="Close cookie banner"
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          We use strictly necessary cookies for authentication and optional analytics cookies (PostHog) to improve the site.
          {" "}
          <D6Link href="/legal/cookies" className="text-[#14B8A6] hover:underline">
            Cookie Policy
          </D6Link>
        </p>

        <div className="flex gap-2">
          <button
            onClick={decline}
            className="flex-1 px-4 py-2 rounded-xl border border-white/15 text-white text-xs font-semibold hover:bg-white/5 transition-colors"
          >
            Necessary only
          </button>
          <button
            onClick={accept}
            className="flex-1 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Breadcrumbs (legacy seo/Breadcrumbs.tsx) ────────────────────────────────

export type Crumb = { name: string; href?: string };

const SITE = "https://bazionweb.com";

/** Accessible breadcrumb trail with matching BreadcrumbList structured data. */
export function Breadcrumbs({ trail, tone = "dark" }: { trail: Crumb[]; tone?: "light" | "dark" }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.href ? { item: `${SITE}${c.href}` } : {}),
    })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
          {trail.map((c, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={c.name} className="flex items-center gap-1.5 min-w-0">
                {i > 0 && <ChevronRight className="w-3 h-3 shrink-0" aria-hidden />}
                {c.href && !last ? (
                  <D6Link href={c.href} className="hover:text-white transition-colors truncate">
                    {c.name}
                  </D6Link>
                ) : (
                  <span
                    aria-current={last ? "page" : undefined}
                    className={tone === "dark" ? "text-white font-medium truncate" : "text-slate-600 font-medium truncate"}
                  >
                    {c.name}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

// ─── JSON-LD (legacy seo/JsonLd.tsx, exact) ───────────────────────────────────

type JsonLdProps = {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
};

/** Emits validated schema.org structured data. */
export function JsonLd({ data }: JsonLdProps) {
  // Escape `<` as `\u003c` to prevent `</script>` breakouts in JSON-LD
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

// ─── Market price islands (legacy market/MarketPrice.tsx) ─────────────────────

interface MarketPriceTextProps {
  /** Display value for the Kenya (KE) market. */
  ke: string;
  /** Display value for the global (USD) market. */
  global: string;
  className?: string;
}

/** Market-aware price string — renders `ke` or `global` for the active market. */
export function MarketPriceText({ ke, global, className }: MarketPriceTextProps) {
  const { market } = useD6Market();
  return <span className={className}>{market === "kenya" ? ke : global}</span>;
}

/** Alias kept for the legacy default-export name. */
export const MarketPrice = MarketPriceText;

export function MarketPriceTag({ className }: { className?: string }) {
  const { marketDef } = useD6Market();
  return (
    <span className={className}>
      {marketDef.flag} {marketDef.shortName} ({marketDef.currency})
    </span>
  );
}

// ─── Client journey progress (legacy navigation/ClientJourneyProgress.tsx) ───

export type JourneyStepId = "package" | "proposal" | "invoicing" | "payment" | "onboarding";

export interface JourneyStep {
  id: JourneyStepId;
  stepNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const JOURNEY_STEPS: readonly JourneyStep[] = [
  {
    id: "package",
    stepNumber: 1,
    title: "Package Selection",
    shortTitle: "Packages",
    description: "1. Website & Add-Ons · 2. Domain · 3. Hosting · 4. Care",
    href: "/pricing",
    icon: Layers,
  },
  {
    id: "proposal",
    stepNumber: 2,
    title: "Scope & Proposal",
    shortTitle: "Proposal",
    description: "Custom deliverables & formal quotation",
    href: "/quote",
    icon: FileText,
  },
  {
    id: "invoicing",
    stepNumber: 3,
    title: "Kickoff Invoicing",
    shortTitle: "Invoicing",
    description: "50/50 commercial milestone terms",
    href: "/portal/invoices",
    icon: Receipt,
  },
  {
    id: "payment",
    stepNumber: 4,
    title: "Secure Settlement",
    shortTitle: "Payment",
    description: "M-Pesa STK push or Card rails",
    href: "/checkout",
    icon: CreditCard,
  },
  {
    id: "onboarding",
    stepNumber: 5,
    title: "Client Workspace",
    shortTitle: "Onboarding",
    description: "Keys vault, domain & roadmap kickoff",
    href: "/portal",
    icon: Rocket,
  },
] as const;

export interface ClientJourneyProgressProps {
  /** Explicit step number (1 to 5). If omitted, inferred automatically from the route. */
  currentStep?: 1 | 2 | 3 | 4 | 5;
  /** Visual variant: 'dark' for dark-hero sections (#0F172A), 'light' for white/slate-50 pages. */
  variant?: "dark" | "light";
  /** Optional custom CSS classes. */
  className?: string;
  /** If true, allows clicking completed or current steps to navigate. Default true. */
  interactive?: boolean;
}

/**
 * Automatically infers the current journey step from the d6 route and query.
 */
function inferStepFromPath(pathname: string, searchParams?: URLSearchParams | null): 1 | 2 | 3 | 4 | 5 {
  if (!pathname) return 1;

  // Step 5: Portal onboarding / dashboard (kept for parity — /portal* leaves d6)
  if (pathname === "/portal" || pathname.startsWith("/portal/onboarding") || pathname.startsWith("/portal/roadmap")) {
    return 5;
  }

  // Step 4: Checkout & Payment
  if (pathname.startsWith("/checkout")) {
    return 4;
  }

  // Step 3: Portal invoices / Deposit billing
  if (pathname.startsWith("/portal/invoices")) {
    return 3;
  }

  // Step 2 or 3: /quote
  if (pathname.startsWith("/quote")) {
    const stage = searchParams?.get("stage");
    if (stage === "deposit" || stage === "invoiced") {
      return 3;
    }
    return 2;
  }

  // Step 1: Pricing, Services, Store, Cart, Solutions
  if (
    pathname.startsWith("/pricing") ||
    pathname.startsWith("/services") ||
    pathname.startsWith("/store") ||
    pathname.startsWith("/cart") ||
    pathname.startsWith("/solutions")
  ) {
    return 1;
  }

  return 1;
}

export function ClientJourneyProgress({
  currentStep: propStep,
  variant = "dark",
  className,
  interactive = true,
}: ClientJourneyProgressProps) {
  const pathname = useD6Path();
  const searchParams = useD6SearchParams();

  const activeStep = propStep ?? inferStepFromPath(pathname, searchParams);
  const activeStepMeta = JOURNEY_STEPS[activeStep - 1] ?? JOURNEY_STEPS[0];
  const progressPercent = Math.round((activeStep / 5) * 100);

  const isDark = variant === "dark";

  return (
    <nav
      aria-label="Client Journey Lifecycle Progress"
      className={cn("w-full mx-auto select-none", className)}
    >
      {/* ─── Mobile View (< md screens) ─── */}
      <div
        className={cn(
          "md:hidden rounded-2xl p-4 border transition-colors",
          isDark
            ? "bg-slate-900/80 border-white/10 text-white backdrop-blur-md"
            : "bg-white border-slate-200 text-slate-900 shadow-xs",
        )}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center justify-center size-6 rounded-full text-xs font-extrabold",
                isDark ? "bg-[#14B8A6] text-slate-950" : "bg-teal-600 text-white",
              )}
            >
              {activeStep}
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Stage {activeStep} of 5
            </span>
          </div>
          <span
            className={cn(
              "text-[11px] font-semibold px-2 py-0.5 rounded-full",
              isDark ? "bg-teal-500/10 text-[#14B8A6] border border-teal-500/20" : "bg-teal-50 text-teal-700 border border-teal-200",
            )}
          >
            {progressPercent}% Complete
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-extrabold flex items-center gap-1.5">
              <activeStepMeta.icon className="size-4 text-[#14B8A6]" />
              <span>{activeStepMeta.title}</span>
            </div>
            <p className={cn("text-xs mt-0.5", isDark ? "text-slate-400" : "text-slate-500")}>
              {activeStepMeta.description}
            </p>
          </div>
          {activeStep < 5 && (
            <div className="text-right pl-3 shrink-0">
              <span className="text-[10px] text-slate-400 block">Next</span>
              <span className={cn("text-xs font-semibold flex items-center justify-end gap-0.5", isDark ? "text-slate-200" : "text-slate-700")}>
                {JOURNEY_STEPS[activeStep]?.shortTitle}
                <ChevronRight className="size-3 text-slate-400" />
              </span>
            </div>
          )}
        </div>

        {/* Progress Bar Track */}
        <div className={cn("mt-3 h-1.5 w-full rounded-full overflow-hidden", isDark ? "bg-white/10" : "bg-slate-100")}>
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-blue-500 transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* ─── Desktop View (>= md screens) ─── */}
      <div
        className={cn(
          "hidden md:block rounded-2xl p-4 border-2 transition-colors shadow-lg",
          isDark ? "bg-[#0F172A] border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-700/60">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#14B8A6] text-slate-950 shadow-xs">
              Step {activeStep} of 5
            </span>
            <span className={cn("text-xs font-bold tracking-wide", isDark ? "text-slate-100" : "text-slate-800")}>
              Unified Client Journey &amp; Mandatory Stack Flow:
            </span>
            <span className={cn("text-xs font-semibold hidden lg:inline", isDark ? "text-teal-300" : "text-teal-700")}>
              1. Website &amp; Add-Ons (Required) → 2. Domain (Required) → 3. Hosting (Required) → 4. Care Plan (Required)
            </span>
          </div>
          <span
            className={cn(
              "text-xs font-extrabold px-3 py-1 rounded-full border",
              isDark
                ? "bg-teal-500/20 text-teal-200 border-teal-400/50"
                : "bg-teal-50 text-teal-800 border-teal-300",
            )}
          >
            {progressPercent}% Complete
          </span>
        </div>

        <ol role="list" className="grid grid-cols-5 gap-3 items-stretch">
          {JOURNEY_STEPS.map((step) => {
            const isCompleted = step.stepNumber < activeStep;
            const isCurrent = step.stepNumber === activeStep;
            const isUpcoming = step.stepNumber > activeStep;

            const isClickable = interactive && (isCompleted || isCurrent);

            const StepContent = (
              <div
                className={cn(
                  "group relative flex items-start gap-3 p-3.5 rounded-xl transition-all duration-200 text-left w-full h-full border-2",
                  isCurrent && (isDark
                    ? "bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] border-[#14B8A6] text-white shadow-lg shadow-blue-600/30 ring-2 ring-[#14B8A6]/40"
                    : "bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] border-[#14B8A6] text-white shadow-md ring-2 ring-blue-500/30"),
                  isCompleted && (isDark
                    ? "bg-emerald-950/90 border-emerald-400/70 text-white hover:bg-emerald-900/90"
                    : "bg-emerald-50 border-emerald-400 text-slate-900 hover:bg-emerald-100/80"),
                  isUpcoming && (isDark
                    ? "bg-slate-800/95 border-slate-600 text-white"
                    : "bg-slate-100 border-slate-300 text-slate-900"),
                )}
                aria-current={isCurrent ? "step" : undefined}
              >
                {/* Step Node Icon / Number */}
                <div
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-black transition-transform duration-200 shadow-xs",
                    isCurrent && "bg-[#14B8A6] text-slate-950 scale-105 ring-2 ring-white/40",
                    isCompleted && "bg-emerald-500 text-slate-950",
                    isUpcoming && (isDark
                      ? "bg-slate-700 text-white border border-slate-500"
                      : "bg-white text-slate-800 border border-slate-300"),
                  )}
                >
                  {isCompleted ? (
                    <Check className="size-4 stroke-[3]" aria-hidden="true" />
                  ) : (
                    <span>{step.stepNumber}</span>
                  )}
                </div>

                {/* Step Text Metadata — High Contrast & Never Truncated */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "text-xs lg:text-sm font-extrabold leading-snug",
                        isCurrent && "text-white",
                        isCompleted && (isDark ? "text-emerald-100" : "text-emerald-950"),
                        isUpcoming && (isDark ? "text-white" : "text-slate-900"),
                      )}
                    >
                      {step.title}
                    </span>
                    {isCurrent && (
                      <span className="inline-block px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider rounded bg-[#14B8A6] text-slate-950">
                        Active
                      </span>
                    )}
                  </div>
                  <p
                    className={cn(
                      "text-[11px] leading-snug mt-1",
                      isCurrent && "text-blue-100 font-medium",
                      isCompleted && (isDark ? "text-emerald-200/90" : "text-emerald-800"),
                      isUpcoming && (isDark ? "text-slate-200" : "text-slate-700"),
                    )}
                  >
                    {step.description}
                  </p>
                </div>
              </div>
            );

            return (
              <li key={step.id} className="relative h-full">
                {isClickable ? (
                  step.id === "proposal" ? (
                    <a
                      href="#/d6/"
                      className="block h-full outline-hidden focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
                      onClick={(e) => {
                        e.preventDefault();
                        // Resume the visitor's persisted builder (the source
                        // of truth for the quotation flow) instead of forcing
                        // the ADVICE intent over an in-progress stack.
                        useWizard.getState().openWizard();
                      }}
                    >
                      {StepContent}
                    </a>
                  ) : step.id === "payment" ? (
                    <a
                      href="#/d6/"
                      className="block h-full outline-hidden focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
                      onClick={(e) => {
                        e.preventDefault();
                        useWizard.getState().openWizard();
                      }}
                    >
                      {StepContent}
                    </a>
                  ) : (
                    <D6Link href={step.href} className="block h-full outline-hidden focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl">
                      {StepContent}
                    </D6Link>
                  )
                ) : (
                  <div className="h-full">{StepContent}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

// ─── FAQ accordion (legacy faq/FaqAccordion.tsx) ────────────────────────────

export type FaqItem = { q: string; a: string };

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="card overflow-hidden">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
            >
              <span className="font-semibold text-[#0F172A]">{f.q}</span>
              <ChevronDown
                className={cn(
                  "w-5 h-5 shrink-0 text-slate-400 transition-transform",
                  isOpen && "rotate-180 text-[#2563EB]",
                )}
              />
            </button>
            {isOpen && <div className="px-6 pb-6 text-sm text-slate-600 leading-relaxed">{f.a}</div>}
          </div>
        );
      })}
    </div>
  );
}

// ─── Query states (legacy ui/QueryState.tsx) ─────────────────────────────────

/** Skeleton table rows for loading states (matches .table-default styling). */
export function TableSkeletonRows({ rows = 4, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className="animate-pulse">
          {Array.from({ length: cols }).map((_, c) => (
            <td key={c} className="table-cell">
              <div className="h-4 rounded bg-slate-100" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/** Error card with retry for failed queries. */
export function QueryError({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-red-100 bg-red-50/60 p-6 text-center">
      <AlertTriangle className="w-6 h-6 text-[#EF4444] mx-auto mb-2" />
      <p className="text-sm font-semibold text-[#0F172A] mb-1">Couldn&apos;t load this data</p>
      <p className="text-xs text-slate-500 mb-4">{message ?? "The server didn’t respond. Check your connection and try again."}</p>
      <button
        type="button"
        onClick={onRetry}
        className="text-xs font-bold px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
      >
        Retry
      </button>
    </div>
  );
}

/** Empty state for lists with zero rows (never invent placeholder rows). */
export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
      <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-2" />
      <p className="text-sm font-semibold text-[#0F172A]">{title}</p>
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

/** Full-section loading block. */
export function SectionLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 py-10 justify-center text-slate-400 text-sm">
      <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" />
      {label}
    </div>
  );
}
