# Bazion — Unified Platform

**BazionWeb Technologies' integrated system**: a premium public website, a unified client
dashboard, and an operations admin console — one codebase, one database, one deploy.

> Build. Host. Grow. — websites, e-commerce, custom institutional systems, managed hosting
> and care retainers on a single multi-tenant platform.

---

## What's inside

| Area | Route | Description |
| --- | --- | --- |
| **Public site** | `#/` · `#/pricing` · `#/solutions` · `#/about` · `#/contact` | Premium dark-brand marketing site: animated hero, live dashboard mockup, packages, full price book (55 offerings), sector bundles, FAQ, guarantees |
| **Client dashboard** | `#/app` | Projects & milestones, invoices & M-Pesa payments, hosting & backups, support tickets, credential vault, site CMS, enquiries inbox, analytics, notifications |
| **Admin console** | `#/admin` | Tenant directory & lifecycle, entitlements, commercial provisioning saga ops, billing/MRR, leads/CRM, diagnostics & one-click fixes, sandbox impersonation, audit trail |

Everything is a single-page app behind `/` (hash-routed) with API routes under `/api/*`.

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript 5**
- **Tailwind CSS 4** + **shadcn/ui** (New York) + Lucide icons
- **Prisma ORM** + SQLite (file database — swap `provider` for Postgres in production)
- **Framer Motion** for scroll reveals, counters, marquees, spotlight cards & parallax
- Session auth (scrypt) with roles: `PLATFORM_OWNER` / `PLATFORM_ADMIN` / `PLATFORM_SUPPORT` / `CLIENT`
- Multi-tenant data model with per-tenant modules, domains, hosting accounts & encrypted vault

## Quickstart

```bash
bun install
cp .env.example .env          # SQLite path
bun run db:push               # create schema
bun prisma/seed.ts            # seed catalog + demo data
bun run dev                   # http://localhost:3000
```

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Platform owner | `admin@bazionweb.com` | `Admin!2026` |
| Support staff | `support@bazionweb.com` | `Support!2026` |
| Client (GMFC church) | `owner@gmfc.org` | `Client!2026` |
| Client (BMI University) | `registrar@bmi.ac.ke` | `Client!2026` |
| Client (Safari Retail) | `sales@safariretail.co.ke` | `Client!2026` |

## Commercial catalog (2026 price book)

- **Websites** — Existing-Site Takeover (free audit), Launch KSh 29,500/$225, Business
  KSh 59,500/$455, Professional KSh 99,500/$760, Corporate from KSh 195,000/$1,490
- **E-commerce** — Store Launch KSh 110,000/$840, Store Growth KSh 195,000/$1,490, Store Scale from KSh 350,000
- **Custom systems** — Discovery Blueprint KSh 35,000 (credited), Portals from KSh 185,000,
  Institutional (school/church/NGO/CRM) from KSh 380,000, SaaS platforms from KSh 850,000
- **Managed hosting** — KSh 3,500 / 6,900 / 12,900 / 24,900 per month (annual = 10× monthly, 2 months free)
- **Care retainers** — KSh 4,500 / 9,500 / 17,500 / 32,500 per month (7 pillars of care)
- **38 add-ons** — M-Pesa Daraja, SEO retainers, branded SMS, booking, logo & brand kits,
  copywriting, security hardening, migrations, support hours, and more
- **Domains** — .co.ke KSh 1,500/yr, .com KSh 2,500/yr, .org/.africa/.io KSh 3,500/yr

Prices are benchmarked against the Kenyan agency market and global managed-hosting
providers (premium-but-fair positioning, below top agencies, above budget freelancers).

## Brand assets

`public/brand/` holds the processed logo variants (dark, light, mono, mark-only) generated
from the source file by `scripts/final-logo.py`. The design system derives from the logo:
deep navy, azure/cyan gradients, green growth accents, red "WEB" highlights.

## Project structure

```
prisma/schema.prisma        # 24-model unified schema (tenants, billing, delivery, ops)
prisma/seed.ts              # price book + demo tenants/users/data
src/app/page.tsx            # single route — hash-routed SPA
src/app/api/{public,auth,client,admin}/  # REST endpoints (Zod-validated)
src/components/site/        # public site (premium dark theme via .bz-public scope)
src/components/app/         # client dashboard
src/components/admin/      # admin console
src/components/site/motion.tsx  # Reveal, CountUp, Marquee, Spotlight, Tilt, Gauge…
src/lib/                    # api client, zustand session/hash-router, db
scripts/final-logo.py       # logo source → web assets pipeline
```

## Scripts

| Command | Purpose |
| --- | --- |
| `bun run dev` | Dev server on port 3000 |
| `bun run lint` | ESLint |
| `bun run db:push` | Push schema to SQLite |
| `bun prisma/seed.ts` | Reseed catalog & demo data |

## License

Proprietary — © 2026 BazionWeb Technologies Ltd. All rights reserved.
