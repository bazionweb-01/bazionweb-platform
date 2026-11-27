"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiGet } from "@/lib/api-client";
import { SectionHead } from "@/components/site/home";
import { Globe, ShoppingBag, Church, GraduationCap, Briefcase, HeartHandshake, ArrowRight, Check } from "lucide-react";

type Solution = {
  id: string; name: string; tagline: string; icon: string; modules: string[];
};

const ICONS: Record<string, typeof Globe> = {
  Globe, ShoppingBag, Church, GraduationCap, Briefcase, HeartHandshake,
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
      <section className="bz-grain border-b">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <span className="bz-kicker">Solutions</span>
            <h1 className="bz-display mt-3 text-4xl font-semibold sm:text-5xl">Composed for your sector</h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              The same secure platform, composed into ready solutions — with the modules your organization actually needs,
              enabled from day one.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {solutions.map((s, i) => {
            const Icon = ICONS[s.icon] ?? Globe;
            return (
              <motion.div
                key={s.id}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={i}
                variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { delay: i * 0.06 } } }}
              >
                <Card className="bz-card-hover h-full border shadow-xs">
                  <CardContent className="flex h-full flex-col p-6">
                    <span className="w-fit rounded-xl bg-accent p-3 text-accent-foreground">
                      <Icon size={22} strokeWidth={1.7} />
                    </span>
                    <h3 className="bz-display mt-4 text-xl font-semibold">{s.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{s.tagline}</p>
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
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="border-t bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionHead kicker="Proof" title="Selected work" />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {CASES.map((c, i) => (
              <motion.div
                key={c.org}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={i}
                variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { delay: i * 0.06 } } }}
                className="rounded-2xl border bg-background p-6"
              >
                <Badge variant="secondary" className="rounded-full">{c.type}</Badge>
                <h3 className="bz-display mt-3 text-lg font-semibold">{c.org}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.result}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <SectionHead kicker="Migration" title="Already have a website?" sub="We migrate your content, domains and data with zero downtime — and back it up before we touch anything." />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {["Free content & domain migration", "Backup taken before any change", "DNS cutover scheduled with you"].map((t) => (
              <div key={t} className="flex items-start gap-2.5 rounded-2xl border bg-card p-4 text-sm">
                <Check size={16} className="mt-0.5 shrink-0 text-primary" />
                <span className="text-muted-foreground">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
