"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiGet } from "@/lib/api-client";
import { Reveal, SectionHead, SpotlightCard, Marquee } from "@/components/site/motion";
import {
  Globe,
  ShoppingBag,
  Church,
  GraduationCap,
  Briefcase,
  HeartHandshake,
  ArrowRight,
  Check,
  Sparkles,
} from "lucide-react";

type Solution = {
  id: string; name: string; tagline: string; icon: string; modules: string[];
};

const ICONS: Record<string, typeof Globe> = {
  Globe, ShoppingBag, Church, GraduationCap, Briefcase, HeartHandshake,
};

// Recommended bundles per vertical (mirrors the commercial stack:
// build + care + the add-ons each sector actually needs).
const BUNDLES: Record<string, { items: string[]; note: string }> = {
  "sme-website": {
    items: ["Business Website — KSh 59,500", "Hosting Business — KSh 6,900/mo", "Blog engine", "Advanced lead form", "SEO Foundation"],
    note: "The classic SME stack — live in 2–3 weeks.",
  },
  ecommerce: {
    items: ["Store Growth — KSh 195,000", "Hosting Business — KSh 6,900/mo", "M-Pesa STK + cards", "Order SMS alerts", "Coupons & promos"],
    note: "Everything a serious Kenyan retailer needs to sell online.",
  },
  "church-ministry": {
    items: ["Professional Website — KSh 99,500", "M-Pesa giving + statements", "Branded SMS sender", "Media & sermons hub", "Care Business — KSh 9,500/mo"],
    note: "Giving that reconciles itself across every branch.",
  },
  "education-records": {
    items: ["School portal (SIS/UMS)", "Admissions + fee ledger", "PDF report cards", "Bulk SMS to parents", "Care Professional"],
    note: "From admissions to alumni — one system of record.",
  },
  "professional-services": {
    items: ["Professional Website — KSh 99,500", "Intake & booking system", "Publications library", "Newsletter", "Care Essential"],
    note: "Book clients and publish authority, from one place.",
  },
  "ngo-membership": {
    items: ["Membership portal", "CRM & donor records", "Programs & reporting", "M-Pesa contributions", "Care Business"],
    note: "Report to funders with numbers that match to the shilling.",
  },
};

const CASES = [
  { org: "Global Mission For Christ", type: "Church ministry", result: "M-Pesa giving with auto-reconciled donor statements across 14 branches." },
  { org: "BMI University", type: "Institution", result: "Branded portal with admissions, programs, grades and fee statements." },
  { org: "Safari Retail Co", type: "E-commerce", result: "300-product store migrated with 31% higher checkout conversion." },
];

export function Solutions() {
  const [solutions, setSolutions] = useState<Solution[]>([]);

  useEffect(() => {
    apiGet<{ solutions: Solution[] }>("/public/catalog")
      .then((res) => setSolutions(res.solutions ?? []))
      .catch(() => setSolutions([]));
  }, []);

  return (
    <div>
      <section className="bz-noise relative overflow-hidden border-b border-border/70 pb-14 pt-14 sm:pb-20 sm:pt-20">
        <div className="bz-aurora" aria-hidden />
        <div className="absolute inset-0 bz-grid" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <Reveal>
              <span className="bz-kicker">Solutions</span>
              <h1 className="bz-display mt-3 text-4xl font-semibold sm:text-5xl">
                Composed for <span className="bz-text-gradient">your sector.</span>
              </h1>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                The same secure platform, composed into ready solutions — with the modules your
                organization actually needs, enabled from day one. Each vertical ships a recommended
                bundle at a better price than buying piece by piece.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(solutions.length ? solutions : Object.keys(BUNDLES).map((id) => ({ id, name: "", tagline: "", icon: "Globe", modules: [] }))).map((s, i) => {
            const Icon = ICONS[s.icon] ?? Globe;
            const bundle = BUNDLES[s.id];
            return (
              <Reveal key={s.id} i={i} className="h-full">
                <SpotlightCard className="group h-full">
                  <CardContent className="flex h-full flex-col p-6">
                    <span className="w-fit rounded-xl bg-gradient-to-br from-bz-royal/25 to-bz-cyan/15 p-3 text-bz-azure ring-1 ring-bz-azure/25 transition-transform duration-300 group-hover:scale-110">
                      <Icon size={22} strokeWidth={1.7} />
                    </span>
                    <h3 className="bz-display mt-4 text-xl font-semibold">{s.name || s.id.replace(/-/g, " ")}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.tagline}</p>
                    {bundle ? (
                      <div className="mt-4 rounded-xl border border-dashed border-border/80 bg-secondary/30 p-4">
                        <p className="bz-kicker">Recommended bundle</p>
                        <ul className="mt-3 space-y-1.5">
                          {bundle.items.map((it) => (
                            <li key={it} className="flex items-start gap-2 text-[13px]">
                              <Check size={13} className="mt-0.5 shrink-0 text-bz-green" />
                              <span className="text-muted-foreground">{it}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-3 text-xs italic text-muted-foreground/80">{bundle.note}</p>
                      </div>
                    ) : null}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {s.modules.map((m) => (
                        <Badge key={m} variant="secondary" className="rounded-full text-[11px] font-normal">
                          {m.replace(/-/g, " ")}
                        </Badge>
                      ))}
                    </div>
                    <Button asChild variant="outline" className="mt-6 w-full rounded-full">
                      <a href="#/contact">
                        Talk to us <ArrowRight size={15} />
                      </a>
                    </Button>
                  </CardContent>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border/70 bg-secondary/20 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead
            kicker="Proof"
            title="Case snapshots"
            sub="Real deployments on the platform — with the numbers our clients care about."
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {CASES.map((c, i) => (
              <Reveal key={c.org} i={i} className="h-full">
                <Card className="bz-card-hover h-full border border-border/80 bg-card/70 shadow-none">
                  <CardContent className="flex h-full flex-col p-6">
                    <Badge className="w-fit rounded-full bg-bz-azure/15 text-bz-azure hover:bg-bz-azure/15">{c.type}</Badge>
                    <h3 className="bz-display mt-4 text-lg font-semibold">{c.org}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{c.result}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-bz-azure">
                      <Sparkles size={14} /> Delivered on the platform
                    </span>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10">
            <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              …and 120 more builds across 6 sectors
            </p>
            <Marquee>
              {["Restaurants", "Law firms", "Schools", " Churches", "NGOs", "Fintechs", "Farms", "Clinics", "Retailers", "Startups"].map((x) => (
                <span key={x} className="mx-5 inline-flex items-center gap-2.5 whitespace-nowrap text-[15px] font-semibold text-muted-foreground/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-bz-azure to-bz-cyan" />
                  {x.trim()}
                </span>
              ))}
            </Marquee>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
