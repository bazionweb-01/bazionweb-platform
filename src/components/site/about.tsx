"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHead } from "@/components/site/home";
import { ShieldCheck, Users, Zap, HeartHandshake, Building2 } from "lucide-react";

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
      <section className="bz-grain border-b">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <span className="bz-kicker">About Bazion</span>
            <h1 className="bz-display mt-3 text-4xl font-semibold sm:text-5xl">
              An engineering studio that operates what it builds.
            </h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              BazionWeb Technologies is a Kenian software company. We design and build websites, stores and
              business systems — then host, secure and support them under one roof. Our clients get agency
              craft with platform discipline.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHead kicker="Numbers" title="A small team, a serious platform" />
            <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border">
              {[
                { v: "120+", l: "projects delivered" },
                { v: "37", l: "modules in the catalog" },
                { v: "99.97%", l: "uptime last 90 days" },
                { v: "26", l: "platform releases / yr" },
              ].map((s) => (
                <div key={s.l} className="bg-card p-6">
                  <p className="bz-display text-3xl font-semibold text-primary">{s.v}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <SectionHead kicker="Values" title="How we work" />
            <div className="mt-8 space-y-4">
              {values.map((v, i) => (
                <motion.div
                  key={v.title}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  custom={i}
                  variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { delay: i * 0.05 } } }}
                  className="flex gap-4 rounded-2xl border bg-card p-5"
                >
                  <span className="h-fit rounded-xl bg-accent p-2.5 text-accent-foreground">
                    <v.icon size={19} strokeWidth={1.7} />
                  </span>
                  <div>
                    <h3 className="font-semibold">{v.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{v.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y bg-card/60">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <SectionHead kicker="Story" title="From agency to platform" />
          <div className="mt-10 space-y-0">
            {timeline.map((t, i) => (
              <motion.div
                key={t.year}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={i}
                variants={{ hidden: { opacity: 0, x: -14 }, show: { opacity: 1, x: 0, transition: { delay: i * 0.06 } } }}
                className="grid grid-cols-[80px_1fr] gap-6"
              >
                <div className="bz-display text-right text-xl font-semibold text-primary/40">{t.year}</div>
                <div className="relative border-l pb-10 pl-6">
                  <span className="absolute -left-[5px] top-1.5 h-[11px] w-[11px] rounded-full border-2 border-primary bg-background" />
                  <h3 className="font-semibold">{t.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-6 rounded-3xl border bg-foreground p-8 text-background sm:p-12 lg:grid-cols-[auto_1fr]">
          <span className="rounded-2xl bg-background/10 p-4">
            <Building2 size={30} strokeWidth={1.6} />
          </span>
          <div>
            <h2 className="bz-display text-2xl font-semibold sm:text-3xl">BazionWeb Technologies Ltd</h2>
            <p className="mt-2 max-w-2xl text-background/70">
              Registered in Kenya. Offices in Nairobi. Serving clients across East Africa and beyond —
              billed in KES or USD, whichever suits you.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
