"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — hash router.
//
// The app is a hash-routed SPA: only `/` exists. Design 6 mounts its "pages"
// at `#/d6<path>` (e.g. `#/d6/pricing`, `#/d6/services/security`) with an
// optional `?s=<sectionId>` segment for in-page anchors — the hash-SPA
// equivalent of the legacy `/services#websites` links.
// ─────────────────────────────────────────────────────────────────────────────

import React, { useEffect, useSyncExternalStore } from "react";
import { useWizard } from "@/components/site/wizard-v2";

const D6_PREFIX = "#/d6";

/** Legacy flows that no longer exist — every CTA routes to the platform wizard. */
const WIZARD_ROUTES = new Set([
  "/quote",
  "/cart",
  "/checkout",
  "/verify",
  "/checkout/verify",
]);

function subscribeHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getRawHash(): string {
  return window.location.hash || "";
}

function getServerRawHash(): string {
  return "";
}

/** Raw `#/d6...` hash (empty string when the current hash is not a d6 route). */
function useD6Hash(): string {
  return useSyncExternalStore(subscribeHash, getRawHash, getServerRawHash);
}

function parseD6Hash(hash: string): { path: string; search: string } {
  if (!hash.startsWith(D6_PREFIX)) return { path: "/", search: "" };
  const rest = hash.slice(D6_PREFIX.length);
  // Support `#/d6`, `#/d6/pricing`, `#/d6/pricing?s=x` (also `#/d6?a=b`).
  const queryIndex = rest.indexOf("?");
  const rawPath = queryIndex === -1 ? rest : rest.slice(0, queryIndex);
  const search = queryIndex === -1 ? "" : rest.slice(queryIndex + 1);
  const path = rawPath === "" || rawPath === "/" ? "/" : rawPath;
  return { path: path.startsWith("/") ? path : `/${path}`, search };
}

/** Current design-6 path, e.g. "/", "/pricing", "/services/security". Strips `?s=`. */
export function useD6Path(): string {
  const hash = useD6Hash();
  return parseD6Hash(hash).path;
}

/** The `?s=<sectionId>` in-page anchor value (null when absent). */
export function useD6Section(): string | null {
  const hash = useD6Hash();
  const { search } = parseD6Hash(hash);
  if (!search) return null;
  return new URLSearchParams(search).get("s");
}

/** Full query string of the current d6 hash as params (includes `s`). */
export function useD6SearchParams(): URLSearchParams {
  const hash = useD6Hash();
  const { search } = parseD6Hash(hash);
  return React.useMemo(() => new URLSearchParams(search), [search]);
}

function buildD6Hash(path: string, query: string): string {
  const cleanPath = path === "" || path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const base = cleanPath === "/" ? `${D6_PREFIX}/` : `${D6_PREFIX}${cleanPath}`;
  return query ? `${base}?${query}` : base;
}

/** Programmatic navigation: navigateD6("/pricing") → `#/d6/pricing`. */
export function navigateD6(path: string, section?: string) {
  const query = section ? `s=${encodeURIComponent(section)}` : "";
  const hash = buildD6Hash(path, query);
  if (window.location.hash === hash) {
    // Force a hashchange even when the target equals the current hash so
    // repeated anchor clicks re-scroll.
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  window.location.hash = hash;
}

export interface D6LinkProps {
  href: string;
  className?: string;
  children?: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  ariaLabel?: string;
  title?: string;
  id?: string;
  target?: string;
  rel?: string;
  style?: React.CSSProperties;
  prefetch?: boolean; // accepted for next/link compat — no-op in the SPA
  replace?: boolean; // accepted for next/link compat — no-op in the SPA
  scroll?: boolean; // accepted for next/link compat — no-op in the SPA
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

function isExternal(href: string): boolean {
  return /^(https?:)?\/\//i.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");
}

function isWizardRoute(pathname: string): boolean {
  return WIZARD_ROUTES.has(pathname);
}

function isInternalFragmentOnly(href: string): boolean {
  return href.startsWith("#") && !href.startsWith("#/");
}

/**
 * Drop-in replacement for the legacy `Link`. Renders a real `<a>` (legacy
 * styles target `a` elements) and routes inside the SPA:
 * - http/mailto/tel → plain external anchor
 * - `/portal…`       → platform client app (`#/app`)
 * - removed flows    → platform wizard (openWizard)
 * - `/path#fragment` → `#/d6/path?s=fragment`
 */
export function D6Link({
  href,
  className,
  children,
  onClick,
  ariaLabel,
  title,
  id,
  target,
  rel,
  style,
  onMouseEnter,
  onMouseLeave,
  prefetch,
  replace,
  scroll,
}: D6LinkProps) {
  void prefetch;
  void replace;
  void scroll;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    e.preventDefault();
    const url = new URL(href, "https://d6.local");
    const pathname = url.pathname === "" ? "/" : url.pathname;
    if (pathname.startsWith("/portal")) {
      // /portal/invoices → the client app's billing view; other portal
      // deep links → the workspace root. Auth redirects to login when needed.
      window.location.hash = pathname.startsWith("/portal/invoices") ? "#/app/billing" : "#/app";
      return;
    }
    if (isWizardRoute(pathname)) {
      useWizard.getState().openWizard();
      return;
    }
    const params = new URLSearchParams(url.search);
    const section = params.get("s") ?? url.hash.replace(/^#/, "") ?? "";
    const newParams = new URLSearchParams();
    if (section) newParams.set("s", section);
    params.forEach((value, key) => {
      if (key !== "s") newParams.set(key, value);
    });
    const query = newParams.toString();
    window.location.hash = buildD6Hash(pathname, query);
  };

  // External (http/mailto/tel)
  if (isExternal(href)) {
    const isHttp = /^(https?:)?\/\//i.test(href);
    return (
      <a
        href={href}
        className={className}
        onClick={onClick}
        aria-label={ariaLabel}
        title={title ?? ariaLabel}
        id={id}
        target={target ?? (isHttp ? "_blank" : undefined)}
        rel={rel ?? (isHttp ? "noopener noreferrer" : undefined)}
        style={style}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {children}
      </a>
    );
  }

  // In-page fragment (e.g. "#services") — let the browser scroll natively.
  if (isInternalFragmentOnly(href)) {
    return (
      <a
        href={href}
        className={className}
        onClick={onClick}
        aria-label={ariaLabel}
        title={title}
        id={id}
        style={style}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {children}
      </a>
    );
  }

  // Internal route (possibly with #fragment and/or ?query)
  const url = new URL(href, "https://d6.local");
  const pathname = url.pathname === "" ? "/" : url.pathname;

  if (pathname.startsWith("/portal")) {
    return (
      <a
        href={pathname.startsWith("/portal/invoices") ? "#/app/billing" : "#/app"}
        className={className}
        onClick={handleClick}
        aria-label={ariaLabel}
        title={title}
        id={id}
        style={style}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {children}
      </a>
    );
  }

  if (isWizardRoute(pathname)) {
    return (
      <a
        href="#/d6/"
        className={className}
        onClick={handleClick}
        aria-label={ariaLabel}
        title={title}
        id={id}
        style={style}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {children}
      </a>
    );
  }

  const params = new URLSearchParams(url.search);
  const section = params.get("s") ?? url.hash.replace(/^#/, "") ?? "";
  const newParams = new URLSearchParams();
  if (section) newParams.set("s", section);
  params.forEach((value, key) => {
    if (key !== "s") newParams.set(key, value);
  });
  const query = newParams.toString();

  return (
    <a
      href={buildD6Hash(pathname, query)}
      className={className}
      onClick={handleClick}
      aria-label={ariaLabel}
      title={title}
      id={id}
      style={style}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </a>
  );
}

/**
 * Scroll orchestration for design 6. Render once from `index.tsx`:
 * - new path → jump to top instantly (legacy app-router behaviour)
 * - `?s=<id>` present → smooth-scroll to the section after 100ms
 *   (one retry at 400ms if the element is not mounted yet)
 */
export function D6ScrollManager() {
  const path = useD6Path();
  const section = useD6Section();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    if (!section) return;

    const scrollToSection = () => {
      const el = document.getElementById(section);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return true;
      }
      return false;
    };

    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const t1 = setTimeout(() => {
      if (!scrollToSection()) {
        retryTimer = setTimeout(scrollToSection, 400);
      }
    }, 100);
    return () => {
      clearTimeout(t1);
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [path, section]);

  return null;
}
