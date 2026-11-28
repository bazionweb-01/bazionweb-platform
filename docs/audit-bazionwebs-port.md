# BazionWeb Public-Site Clone — Audit & Fix Report (Design 6 "Legacy")

Source cloned exactly: `github.com/bazionwebs/bazionweb` (apps/web — public site), ported as
**Design 6 "Legacy"** in the platform design switcher. UI is a faithful clone; everything below it
(data, flows, security, tooling) was re-audited and aligned to the platform 100%.

---

## 1. Provisioning wizard audit — six overlapping flows → ONE wizard

The repo's own `CLIENT_JOURNEY_AUDIT_REPORT.md` confirmed, and our audit re-verified, that the
legacy site shipped **six parallel client-provisioning flows**:

| # | Legacy flow | Lines | Problems (from the repo's own audit + ours) |
|---|---|---|---|
| 1 | `/quote` 4-step calculator + proposal view | 1345 + 982 | Proposal deep-links (`/quote?proposal=`) never loaded → blank form; proposal state trapped in React state, lost on refresh; no server retrieval route |
| 2 | `/store` + `/cart` + `/checkout` + `SubscriptionCheckout` | 1853 + 96 + 310 + 1563 | Cart duplicated the pricing catalog; checkout hardcoded `currency: 'KES'` for international clients; open-redirect via `window.location.href = data.checkoutUrl` |
| 3 | `/verify` + `/checkout/verify` payment verification | 634 + 273 | Surprise post-submit steps (anti-pattern); verification UX split across two pages |
| 4 | `/portal/onboarding` | — | "Onboarding paywall illusion" — no client intake, immediately ejected paying users to `/portal`; `Client.onboardedAt` never written |
| 5 | `/portal/claim` + `ClientOnboardingChecklist` | 302 | Identity claim separate from order flow — account friction |
| 6 | Quote "Get Started" modal | inside quote page | Third lead-capture form with different fields |

**Consolidation (shipped):** every entry point in design 6 — navbar CTA, pricing plan buttons,
store product buttons, services/solutions CTAs, legacy route links (`/quote`, `/cart`,
`/checkout`, `/verify`) — funnels into the **single platform Project Builder wizard**
(5 steps: Service → Package → Add-ons → Details → Review; one decision per step; real prices;
labeled clickable progress; sticky running summary; localStorage resume; ≤6 fields; guest-only,
account claim offered only after success). Wizard best practices were validated against
2025-26 research (Baymard benchmarks: 5.1-step average, 6-8 fields, contact-last,
clickable progress, sticky price summary, no forced accounts) — the platform wizard satisfies
all of them; this pass added an accessible dialog title/description and a
"Create account to track it" post-submit CTA.

## 2. Pricing audit — prices now live in exactly one place

- Legacy catalog was split across **three overlapping sources**
  (`pricingData.ts` 928 ln, `priceBooks.ts` 1921 ln, `plans.ts` 150 ln) plus page-level literals
  (e.g. a hardcoded "KSh 25,000 – 75,000" discovery banner, homepage tags like "Launch (KSh 25k)"
  that drifted from the real tiers).
- Currency bugs: store hardcoded `priceMonthlyKes`/`KES` for international visitors; checkout
  charged international cards in KES.
- **Fix (shipped):** design 6 renders 100% from the **platform single-source catalog**
  (`use-catalog` → Prisma-backed `/api/public/catalog` with a bundled fallback). A
  `d6/catalog.ts` adapter maps platform offerings/plans into the legacy component shapes —
  the price book, store, services, solutions and homepage all read the same catalog. Zero price
  literals in page components. Dual-market (KE → KSh / International → USD) works via a
  timezone-defaulted, localStorage-persisted market state. Free items render "Free", not "$0".

## 3. Security audit — findings on the legacy code, and how the port neutralizes them

- **Hand-rolled JWT handling in middleware** (manual base64url decode, no visible signature
  verification path at the edge) — not ported; the platform keeps its own cookie-session auth.
- **Open redirect** in `SubscriptionCheckout` / `quote` (`window.location.href = checkoutUrl`) —
  flow removed entirely.
- **External chat/analytics scripts** (Tawk.to, Microsoft Clarity, PostHog) with account-bound
  credentials — not ported (WhatsApp deep-link chat retained); cookie-consent banner retained
  and wired to the same no-op-safe analytics gate.
- Contact form now posts to the platform API (`POST /api/public/leads`, zod-validated)
  instead of the legacy unscoped API.
- No secrets or tokens in the ported code; `.env`-dependent code paths dropped.

## 4. Code-quality & dependency audit — 100% platform alignment

Legacy stack (outdated / misaligned) → ported to platform stack with **zero new dependencies**:

| Legacy | Platform (ported to) |
|---|---|
| Next 15.5.29 / React 18.3 | Next 16 / React 19 |
| Tailwind 3.4 + config tokens | Tailwind 4 CSS-first, scoped `.d6-scope` theme (all legacy tokens/classes ported) |
| axios | `fetch` |
| @tanstack/react-query (public store) | platform `use-catalog` loader |
| lucide-react 0.383 | lucide-react 0.525 (all icons verified) |
| next/link + next/navigation | in-SPA hash router (`D6Link`, `useD6Path`, `?s=` section anchors) |
| zustand cart store | removed (one-wizard rule) |

Also fixed in the platform during this pass (pre-existing gaps surfaced by the audit):
typed API `ok()` helpers, `refresh()` returns the session user, `SessionTenant.planTier` typing,
`requirePlatformRole` narrowing, navbar/cookie-banner rewritten to satisfy the React 19
`set-state-in-effect` rule, and the wizard dialog made screen-reader accessible.

## 5. Zero-repetition architecture (maintained)

- One catalog (DB + fallback) → one adapter per design family → many presentations.
- The full price book lives on `/pricing`; the store is the same catalog through a store lens;
  the homepage shows a pricing **preview** that links to the price book; the wizard shows
  live prices from the same source. No page hardcodes packages or prices.
- One wizard across all six designs — themed per design (design 6 uses the legacy blue).

## 6. What was NOT ported (deliberate)

- `/portal/*` (client portal), `/admin/*` — the platform has its own dashboards; design 6's
  "Client Portal" links route to the platform client area.
- Blog/case-study CMS content is static per the source (kept verbatim).
- Per-page SEO metadata exports (SPA hash routing); JSON-LD structured data retained on the
  pages that had it.
- Tawk.to chat, Microsoft Clarity (account-bound third-party scripts).
