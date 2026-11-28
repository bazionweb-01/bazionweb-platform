"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — market engine, contact constants and small formatting helpers.
// Ports the public-site surface of the legacy src/lib/{contact,marketEngine,
// geoDetection,format,phone}.ts modules (client-only, no server APIs).
// ─────────────────────────────────────────────────────────────────────────────

import React, { useSyncExternalStore } from "react";

// ─── Market ─────────────────────────────────────────────────────────────────

export type D6Market = "kenya" | "international";
export type D6MarketCode = "KE" | "INTL";
export type D6Currency = "KES" | "USD";

export interface D6PaymentMethod {
  id: string;
  name: string;
  description: string;
  isPrimary?: boolean;
}

export interface D6MarketDefinition {
  code: D6MarketCode;
  name: string;
  shortName: string;
  flag: string;
  currency: D6Currency;
  currencySymbol: string;
  currencyLabel: string;
  activePriceBookId: string;
  active: boolean;
  defaultLocale: string;
  countryCodes: string[];
  commercialTermsTitle: string;
  supportScope: string;
  paymentRailDescription: string;
  paymentMethods: D6PaymentMethod[];
}

/** The two active legacy markets, reduced to the two-market model of the SPA. */
export const D6_MARKETS: Record<D6MarketCode, D6MarketDefinition> = {
  KE: {
    code: "KE",
    name: "Kenya Market",
    shortName: "Kenya",
    flag: "🇰🇪",
    currency: "KES",
    currencySymbol: "KSh",
    currencyLabel: "KES",
    activePriceBookId: "KE-2026-v1",
    active: true,
    defaultLocale: "en-KE",
    countryCodes: ["KE", "UG", "TZ", "RW", "BI", "SS", "ET"],
    commercialTermsTitle: "Kenya Commercial Terms & SME SLAs",
    supportScope: "East Africa Time (EAT) priority support with direct WhatsApp & phone dispatch",
    paymentRailDescription: "M-Pesa STK Push (Daraja) & local Visa/Mastercard via Paystack",
    paymentMethods: [
      { id: "mpesa", name: "M-Pesa", description: "Instant STK push via Safaricom Daraja API", isPrimary: true },
      { id: "card", name: "Credit / Debit Card", description: "Local and regional Visa / Mastercard via Paystack" },
    ],
  },
  INTL: {
    code: "INTL",
    name: "International Market",
    shortName: "International",
    flag: "🌍",
    currency: "USD",
    currencySymbol: "$",
    currencyLabel: "USD",
    activePriceBookId: "GLOBAL-2026-v1",
    active: true,
    defaultLocale: "en-US",
    countryCodes: ["*"],
    commercialTermsTitle: "International Commercial Terms & Global Master SLAs",
    supportScope: "Worldwide coverage across UTC-5 to UTC+3 with dedicated project management",
    paymentRailDescription: "Paystack — Global Visa / Mastercard / Amex",
    paymentMethods: [
      { id: "card", name: "International Card", description: "Visa, Mastercard, Amex via Paystack", isPrimary: true },
    ],
  },
};

/** East African Community timezones that map to the KE domestic price book. */
export const EAST_AFRICA_TIMEZONES = new Set([
  "Africa/Nairobi",
  "Africa/Kampala",
  "Africa/Dar_es_Salaam",
  "Africa/Kigali",
  "Africa/Bujumbura",
  "Africa/Juba",
  "Africa/Addis_Ababa",
  "Africa/Mogadishu",
  "Africa/Asmara",
  "Africa/Djibouti",
  "Indian/Comoro",
  "Indian/Mayotte",
  "Indian/Antananarivo",
]);

/** Passive client-side market resolution via IANA timezone (no permission prompt). */
export function resolveMarketFromClientHints(hints?: { timezone?: string }): D6MarketCode {
  try {
    let tz = hints?.timezone;
    if (!tz && typeof Intl !== "undefined" && Intl.DateTimeFormat) {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    }
    if (tz) {
      const cleanTz = tz.trim();
      if (cleanTz === "Africa/Nairobi" || EAST_AFRICA_TIMEZONES.has(cleanTz) || cleanTz.toLowerCase().includes("nairobi")) {
        return "KE";
      }
    }
  } catch {
    /* Ignore environment inspection errors in restricted browser contexts */
  }
  return "INTL";
}

export function normalizeD6MarketCode(value: string | null | undefined): D6MarketCode {
  if (!value) return "INTL";
  const clean = value.trim().toUpperCase();
  if (clean === "KE" || clean === "KENYA" || clean === "KES") return "KE";
  return "INTL";
}

// ─── Market preference store (localStorage "bz-d6-market") ──────────────────

const MARKET_STORAGE_KEY = "bz-d6-market";

let cachedMarket: D6MarketCode | null = null;

function readStoredMarket(): D6MarketCode | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(MARKET_STORAGE_KEY);
    return stored ? normalizeD6MarketCode(stored) : null;
  } catch {
    return null;
  }
}

function detectD6Market(): D6MarketCode {
  const stored = readStoredMarket();
  if (stored) return stored;
  return resolveMarketFromClientHints();
}

function getMarketSnapshot(): D6MarketCode {
  if (cachedMarket === null) cachedMarket = detectD6Market();
  return cachedMarket;
}

function subscribeMarket(callback: () => void) {
  window.addEventListener("d6-market-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("d6-market-change", callback);
    window.removeEventListener("storage", callback);
  };
}

/** Persist and broadcast a new market preference. */
export function setD6Market(market: D6Market | D6MarketCode) {
  const code = typeof market === "string" && market === "kenya" ? "KE" : typeof market === "string" && market === "international" ? "INTL" : market;
  cachedMarket = code;
  try {
    window.localStorage.setItem(MARKET_STORAGE_KEY, code);
  } catch {
    /* ignore storage errors (private mode) */
  }
  window.dispatchEvent(new Event("d6-market-change"));
}

export interface UseD6MarketReturn {
  market: D6Market;
  marketCode: D6MarketCode;
  marketDef: D6MarketDefinition;
  currency: D6Currency;
  /** Format a number with the market currency ("KSh 29,500" / "$225"). */
  formatPrice: (amount: number, options?: Intl.NumberFormatOptions) => string;
  setMarketPreference: (market: D6Market | D6MarketCode) => void;
  setMarket: (market: D6Market | D6MarketCode) => void;
}

/**
 * Market preference hook compatible with the legacy `useMarketPreference()`
 * consumer surface: `{ market, marketCode, marketDef }` plus helpers.
 * Defaults to the timezone-derived market and persists to localStorage.
 */
export function useD6Market(): UseD6MarketReturn {
  const marketCode = useSyncExternalStore(subscribeMarket, getMarketSnapshot, () => "INTL" as D6MarketCode);
  const market: D6Market = marketCode === "KE" ? "kenya" : "international";
  const marketDef = D6_MARKETS[marketCode];

  const formatPrice = React.useCallback(
    (amount: number, options?: Intl.NumberFormatOptions): string => {
      const locale = marketDef.defaultLocale;
      const formatted = amount.toLocaleString(locale, options);
      if (marketDef.currencySymbol === "$") return `$${formatted}`;
      return `${marketDef.currencySymbol} ${formatted}`;
    },
    [marketDef],
  );

  return {
    market,
    marketCode,
    marketDef,
    currency: marketDef.currency,
    formatPrice,
    setMarketPreference: setD6Market,
    setMarket: setD6Market,
  };
}

// ─── Country options (legacy REGIONAL_COUNTRY_OPTIONS, KE + GLOBAL lists) ────

export interface CountryOption {
  code: string;
  name: string;
  flag: string;
  description: string;
}

export const REGIONAL_COUNTRY_OPTIONS: Record<D6MarketCode, CountryOption[]> = {
  KE: [
    { code: "KE", name: "Kenya", flag: "🇰🇪", description: "KES · M-Pesa & Paystack" },
    { code: "UG", name: "Uganda", flag: "🇺🇬", description: "East Africa Region · KES" },
    { code: "TZ", name: "Tanzania", flag: "🇹🇿", description: "East Africa Region · KES" },
    { code: "RW", name: "Rwanda", flag: "🇷🇼", description: "East Africa Region · KES" },
    { code: "BI", name: "Burundi", flag: "🇧🇮", description: "East Africa Region · KES" },
    { code: "SS", name: "South Sudan", flag: "🇸🇸", description: "East Africa Region · KES" },
    { code: "ET", name: "Ethiopia", flag: "🇪🇹", description: "East Africa Region · KES" },
  ],
  INTL: [
    { code: "US", name: "United States & Global", flag: "🇺🇸", description: "USD · Card & Wire" },
    { code: "GB", name: "United Kingdom", flag: "🇬🇧", description: "USD · International" },
    { code: "CA", name: "Canada", flag: "🇨🇦", description: "USD · Global Rails" },
    { code: "AU", name: "Australia", flag: "🇦🇺", description: "USD · Global Rails" },
    { code: "DE", name: "Germany / Europe", flag: "🇩🇪", description: "USD · International" },
    { code: "OTHER", name: "Other International", flag: "🌍", description: "USD · Global SLA" },
  ],
};

/** Scoped selectable country options for a market (deterministic fallback: INTL). */
export function getRegionalCountryOptions(market?: D6MarketCode | string | null): CountryOption[] {
  if (!market) return REGIONAL_COUNTRY_OPTIONS.INTL;
  return REGIONAL_COUNTRY_OPTIONS[normalizeD6MarketCode(market)] ?? REGIONAL_COUNTRY_OPTIONS.INTL;
}

/** Validates whether a country code belongs to the market's regional options. */
export function isCountryInMarket(countryCode: string | null | undefined, market: D6MarketCode): boolean {
  if (!countryCode) return false;
  const cleanCode = countryCode.trim().toUpperCase();
  return getRegionalCountryOptions(market).some((opt) => opt.code === cleanCode);
}

// ─── Contact constants (legacy contact.ts, verbatim) ────────────────────────

const DEFAULT_WHATSAPP_NUMBER = "254721287053";
const DEFAULT_WHATSAPP_DISPLAY = "+254 721 287 053";

export const SITE_CONTACT = {
  email: "hello@bazionweb.com",
  supportEmail: "support@bazionweb.com",
  phoneDisplay: DEFAULT_WHATSAPP_DISPLAY,
  phoneE164: `+${DEFAULT_WHATSAPP_NUMBER}`,
  phoneHref: `tel:+${DEFAULT_WHATSAPP_NUMBER}`,
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  whatsappDisplay: DEFAULT_WHATSAPP_DISPLAY,
  location: "Remote-first · Worldwide",
} as const;

/** In-SPA help route (legacy default `/faq`); rendered through D6Link. */
export const HELP_CENTER_URL = "/faq";

/** Absolute Help Center URL for contexts outside the site (e.g. emails). */
export const HELP_CENTER_ABSOLUTE_URL = `https://bazionweb.com${HELP_CENTER_URL}`;

export const WHATSAPP_DEFAULT_MESSAGE =
  "Hello BazionWeb, I'd like to discuss a digital project.";

export type WhatsAppSource =
  | "floating_widget"
  | "navbar"
  | "footer"
  | "contact_page"
  | "homepage"
  | "quote"
  | "store"
  | "support_page"
  | "portal_widget"
  | "portal_support";

export function buildWhatsAppLink(message?: string): string {
  const base = `https://wa.me/${SITE_CONTACT.whatsappNumber}`;
  const text = message?.trim();
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

type AnalyticsWindow = Window & {
  posthog?: { capture?: (event: string, properties?: Record<string, unknown>) => void };
  gtag?: (...args: unknown[]) => void;
};

export function trackWhatsAppOpen(source: WhatsAppSource) {
  if (typeof window === "undefined") return;
  const properties = { sourcePage: window.location.pathname, source };
  try {
    const analyticsWindow = window as AnalyticsWindow;
    analyticsWindow.posthog?.capture?.("whatsapp_opened", properties);
    analyticsWindow.gtag?.("event", "whatsapp_opened", properties);
  } catch {
    /* Analytics must never block the chat handoff. */
  }
}

// ─── Kenyan phone validation (legacy phone.ts, verbatim) ─────────────────────

export const KENYAN_PHONE_REGEX = /^(?:254|\+254|0)?(7|1)\d{8}$/;

export function isValidKenyanPhone(raw?: string | null): boolean {
  if (!raw || typeof raw !== "string") return false;
  const stripped = raw.replace(/[\s\-\(\)\.]/g, "");
  return KENYAN_PHONE_REGEX.test(stripped);
}

export function normalizeKenyanPhoneNumber(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const stripped = raw.replace(/[\s\-\(\)\.]/g, "");
  const match = stripped.match(KENYAN_PHONE_REGEX);
  if (!match) return null;
  const last9 = stripped.slice(-9);
  return `254${last9}`;
}

export function formatKenyanPhoneDisplay(raw?: string | null): string {
  const normalized = normalizeKenyanPhoneNumber(raw);
  if (!normalized) return raw ?? "";
  const last9 = normalized.slice(3);
  return `0${last9.slice(0, 3)} ${last9.slice(3, 6)} ${last9.slice(6)}`;
}

// ─── Formatting helpers (legacy format.ts, verbatim) ─────────────────────────

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  KES: "KSh",
};

export function formatMoney(amount: string | number | null | undefined, currency = "USD"): string {
  if (amount === null || amount === undefined || amount === "") return "—";
  const n = Number(amount);
  if (Number.isNaN(n)) return "—";
  const symbol = CURRENCY_SYMBOLS[currency?.toUpperCase()] ?? `${currency ?? ""} `;
  return `${symbol}${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** "OPEN" -> "Open", "IN_PROGRESS" -> "In Progress" */
export function titleCase(value: string | null | undefined): string {
  if (!value) return "—";
  return value
    .toLowerCase()
    .split("_")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

/** Relative time for activity/age columns ("3d ago", "5h ago"). */
export function timeAgo(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return "—";
  const mins = Math.max(0, Math.floor((Date.now() - then) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function shortId(id: string | null | undefined, len = 8): string {
  if (!id) return "—";
  return id.replace(/-/g, "").slice(0, len).toUpperCase();
}

const PROVIDER_LABELS: Record<string, string> = {
  PAYSTACK: "Paystack (Card / M-Pesa)",
  DARAJA: "M-Pesa Direct (Daraja)",
  INTASEND: "IntaSend",
  WISE: "Corporate Wire (Wise)",
  MANUAL_BANK_TRANSFER: "Manual Bank Transfer",
  MANUAL: "Manual",
};

export function providerLabel(provider: string | null | undefined): string {
  if (!provider) return "—";
  return PROVIDER_LABELS[provider.toUpperCase()] ?? titleCase(provider);
}

// ─── d6-specific money formatting ("KSh 29,500" / "$225") ────────────────────

export function formatKes(n: number): string {
  return `KSh ${n.toLocaleString("en-KE")}`;
}

export function formatUsd(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}
