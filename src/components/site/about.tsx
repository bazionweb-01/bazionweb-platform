"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Reveal, SectionHead, CountUp, SpotlightCard } from "@/components/site/motion";
import { BazionLogo } from "@/components/shared/bits";
import { ShieldCheck, Users, Zap, HeartHandshake, Building2, Rocket, Layers, LineChart } from "lucide-react";

export function About() {
  const values = [
    { icon: ShieldCheck, title: "Security before features", text: "Tenant isolation, audit trails and encrypted vaults are the foundation — not an afterthought." },
    { icon: Users, title: "Client-owned, always", text: "Your domain, your data, your credentials. We hold nothing hostage and prove it with exportable archives." },
    { icon: Zap, title: "Ship weekly", text: "The platform improves every week and every client inherits the upgrades automatically." },
    { icon: HeartHandshake, title: "One provider", text: "Design, build, hosting, security, billing and support — one accountable team, one invoice." },
  ];

  const timeline = [
    { year: "2023", title: "The agency years", text: "Started as a web agency in Nairobi building sites for churches, schools and SMEs." },
    { year: "2024", title: "Systems, not sites", text: "Clients needed portals, member systems and online stores — so we started building platforms." },
    { year: "2025", title: "One platform", text: "Every product rebuilt on a single multi-tenant core: identity, isolation, billing, hosting." },
    { year: "2026", title: "Bazion, unified", text: "The commercial site, client dashboard and operations console merge into one product." },
  ];

  return (
    <div>
      <section className="bz-noise relative overflow-hidden border-b border-border/70 pb-14 pt-14 sm:pb-20 sm:pt-20">
        <div className="bz-aurora" aria-hidden />
        <div className="absolute inset-0 bz-grid" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <Reveal>
              <span className="bz-kicker">About Bazion</span>
              <h1 className="bz-display mt-3 text-4xl font-semibold sm:text-5xl">
                An engineering studio that <span className="bz-text-gradient">operates what it builds.</span>
              </h1>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                BazionWeb Technologies is a Kenyan software company. We design and build websites, stores and
                business systems — then host, secure and support them under one roof. Our clients get agency
                craft with platform discipline: one dashboard, one invoice, complete ownership.
              </p>
            </Reveal>
            <Reveal i={1} className="hidden lg:block">
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="bz-float-slow rounded-3xl border border-border/70 bg-card/60 p-8 shadow-[0_40px_120px_-40px_oklch(0.45_0.19_262/0.5)] backdrop-blur"
              >
                <BazionLogo tone="dark" height={130} />
              </motion.div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHead kicker="Numbers" title="A small team, a serious platform" />
            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { v: 120, s: "+", l: "projects delivered" },
                { v: 37, s: "", l: "modules in the catalog" },
                { v: 99.97, s: "%", d: 2, l: "uptime last 90 days" },
                { v: 26, s: "", l: "platform releases / yr" },
              ].map((s, i) => (
                <Reveal key={s.l} i={i}>
                  <div className="bz-card-hover h-full rounded-2xl border border-border/80 bg-card/70 p-6">
                    <p className="bz-display text-3xl font-semibold text-bz-azure">
                      <CountUp to={s.v} decimals={s.d ?? 0} suffix={s.s} />
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">{s.l}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <div>
            <SectionHead kicker="Values" title="How we work" />
            <div className="mt-8 space-y-4">
              {values.map((v, i) => (
                <Reveal key={v.title} i={i}>
                  <SpotlightCard>
                    <CardContent className="flex gap-4 p-5">
                      <span className="h-fit rounded-xl bg-gradient-to-br from-bz-royal/25 to-bz-cyan/15 p-2.5 text-bz-azure ring-1 ring-bz-azure/25">
                        <v.icon size={19} strokeWidth={1.7} />
                      </span>
                      <div>
                        <h3 className="font-semibold">{v.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{v.text}</p>
                      </div>
                    </CardContent>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border/70 bg-secondary/20 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <SectionHead kicker="Story" title="From agency to platform" />
          <div className="mt-10 space-y-0">
            {timeline.map((t, i) => (
              <Reveal key={t.year} i={i}>
                <div className="grid grid-cols-[80px_1fr] gap-6">
                  <div className="bz-display text-right text-xl font-semibold text-bz-azure/50">{t.year}</div>
                  <div className="relative border-l border-border/80 pb-10 pl-6">
                    <motion.span
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 + 0.2, type: "spring", stiffness: 260, damping: 18 }}
                      className="absolute -left-[6px] top-1.5 h-[12px] w-[12px] rounded-full border-2 border-bz-azure bg-background shadow-[0_0_14px_oklch(0.6_0.17_256/0.7)]"
                    />
                    <h3 className="font-semibold">{t.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Rocket, t: "Build", d: "One-time project, scoped and fixed-price. Warranty included." },
            { icon: Layers, t: "Host", d: "Managed infrastructure with SLA-backed uptime and daily backups." },
            { icon: LineChart, t: "Grow", d: "SEO, content and conversion work — continuous, measurable." },
          ].map((m, i) => (
            <Reveal key={m.t} i={i}>
              <div className="bz-card-hover h-full rounded-2xl border border-border/80 bg-card/70 p-6 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-bz-royal/25 to-bz-cyan/15 text-bz-azure ring-1 ring-bz-azure/25">
                  <m.icon size={20} strokeWidth={1.8} />
                </span>
                <h3 className="bz-display mt-4 text-lg font-semibold">{m.t}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{m.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10">
          <div className="bz-glow-card flex flex-col items-start gap-6 rounded-3xl p-8 sm:p-10 lg:flex-row lg:items-center">
            <span className="rounded-2xl bg-gradient-to-br from-bz-royal/30 to-bz-cyan/20 p-4 text-bz-azure ring-1 ring-bz-azure/25">
              <Building2 size={30} strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="bz-display text-2xl font-semibold sm:text-3xl">BazionWeb Technologies Ltd</h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Registered in Kenya. Offices in Nairobi. Serving clients across East Africa and beyond —
                billed in KES or USD, whichever suits you.
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
