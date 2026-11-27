"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { apiGet, fmtMoney } from "@/lib/api-client";
import { Check, ArrowRight, Globe, ShoppingBag, Boxes, ServerCog, Smartphone, ShieldCheck, LineChart, FileClock, Landmark, Users, Quote, ChevronRight } from "lucide-react";

type Offering = {
  id: string; code: string; name: string; family: string; tagline: string; description: string;
  features: string[]; priceKes: number | null; priceUsd: number | null; billingPeriod: string; popular: boolean;
};

const rise = {
  hidden: { opacity: 0, y: 22 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.65, ease: [0.22, 1, 0.36, 1] } }),
};

export function Home() {
  const [featured, setFeatured] = useState<Offering[]>([]);

  useEffect(() => {
    apiGet<{ offerings: Offering[] }>("/public/catalog")
      .then((res) => {
        const site = res.offerings.filter((o) => o.family === "WEBSITE");
        setFeatured(site.slice(0, 3));
      })
      .catch(() => setFeatured([]));
  }, []);

  const stats = [
    { value: "120+", label: "sites & systems launched" },
    { value: "99.97%", label: "uptime, last 90 days" },
    { value: "6 min", label: "median support response" },
    { value: "24/7", label: "care & monitoring" },
  ];

  const families = [
    { icon: Globe, title: "Websites", text: "Launch, Business, Professional and Corporate packages — CMS-driven, SEO-ready, fast." },
    { icon: ShoppingBag, title: "E-commerce", text: "Online stores with M-Pesa STK checkout, inventory and order management." },
    { icon: Boxes, title: "Custom systems", text: "Client portals, CRMs, school and church management systems — multi-tenant by design." },
    { icon: ServerCog, title: "Hosting & care", text: "Managed hosting, security, backups and SLA-backed support retainers." },
  ];

  const steps = [
    { n: "01", title: "Tell us what you need", text: "Pick a package or talk to us. We scope it, quote it, and lock the price." },
    { n: "02", title: "We build & launch", text: "Your project board tracks every task, milestone and approval to launch day." },
    { n: "03", title: "You run it from your dashboard", text: "Edit pages, see enquiries, orders, analytics and invoices in one place." },
    { n: "04", title: "We care for it", text: "Hosting, backups, security patches and SLA support — while you focus on the work." },
  ];

  const platformFeatures = [
    { icon: Smartphone, title: "M-Pesa & card checkout", text: "Daraja STK Push and card payments with reconciled webhooks." },
    { icon: ShieldCheck, title: "Tenant isolation", text: "Every client's data isolated — audited, row-level separated." },
    { icon: FileClock, title: "Audit trail", text: "Every action logged. Vault secrets AES-256 encrypted at rest." },
    { icon: LineChart, title: "Analytics built in", text: "Privacy-aware page views, clicks and conversion tracking." },
  ];

  const testimonials = [
    { quote: "Our giving pages run on Bazion — M-Pesa donations reconcile themselves and the dashboard shows every shilling. It just works.", name: "Rev. Joseph Kamau", org: "Global Mission For Christ" },
    { quote: "Admissions, programs and student records in one portal. The team shipped phase two ahead of schedule.", name: "Dr. Alice Mwangi", org: "BMI University" },
    { quote: "We migrated 300 products to their store platform. Checkout conversions went up 31% in the first month.", name: "Cynthia Achieng", org: "Safari Retail Co" },
  ];

  const faqs = [
    { q: "How is Bazion different from a typical web agency?", a: "You get one platform, not a pile of logins. Website, store or system, hosting, backups, security, billing and support live in one place — with a dashboard for your team and an audit trail behind everything." },
    { q: "Do you support M-Pesa payments?", a: "Yes. M-Pesa STK Push is built into checkout, giving and invoice settlement, with automatic reconciliation and retry handling. Cards and bank transfers are supported too." },
    { q: "Who owns my website and data?", a: "You do — completely. Domains are registered in your name, data is exportable, and credentials live in an encrypted vault you control." },
    { q: "Can I manage content myself?", a: "Yes. Your dashboard includes a simple CMS for pages and media, an enquiry inbox, and analytics — no developer needed for day-to-day edits." },
    { q: "What happens if I stop paying?", a: "Your site stays yours. After a grace period we suspend hosting (not delete data), and you can export everything or resume any time within the retention window." },
    { q: "How fast can we launch?", a: "Launch websites go live in 5–10 working days. Stores and portals typically run 3–6 weeks depending on scope — tracked on your project board." },
  ];

  return (
    <div>
      {/* ─── Hero ─────────────────────────────────────────── */}
      <section className="bz-grain relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={rise} className="max-w-3xl">
            <span className="bz-kicker">Websites · Systems · Care</span>
            <h1 className="bz-display mt-4 text-[2.6rem] leading-[1.02] font-semibold sm:text-6xl lg:text-7xl">
              Your website.
              <br />
              Your system.
              <br />
              <span className="text-primary">One platform.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Bazion designs, builds and operates websites, stores and business systems — then keeps them secure,
              fast and online. One provider, one invoice, complete ownership.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-full px-7">
                <a href="#/pricing">
                  See pricing <ArrowRight size={16} />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-7">
                <a href="#/contact">Book a call</a>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border lg:grid-cols-4"
          >
            {stats.map((s) => (
              <div key={s.label} className="bg-card p-6">
                <p className="bz-display text-3xl font-semibold text-primary">{s.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── Product families ─────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHead kicker="What we build" title="Four product families" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {families.map((f, i) => (
            <motion.a
              key={f.title}
              href="#/pricing"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={i}
              variants={rise}
              className="group"
            >
              <Card className="bz-card-hover h-full border shadow-xs">
                <CardContent className="flex h-full flex-col p-6">
                  <span className="inline-flex w-fit rounded-xl bg-accent p-3 text-accent-foreground">
                    <f.icon size={22} strokeWidth={1.7} />
                  </span>
                  <h3 className="bz-display mt-5 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Explore <ChevronRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </Card>
            </motion.a>
          ))}
        </div>
      </section>

      {/* ─── Featured packages ───────────────────────────── */}
      <section className="border-y bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHead kicker="Website packages" title="Pick a package, launch fast" />
            <a href="#/pricing" className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              All pricing <ArrowRight size={14} />
            </a>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {(featured.length ? featured : PLACEHOLDER_PACKAGES).map((p, i) => (
              <motion.div
                key={p.code}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={i}
                variants={rise}
                className="relative"
              >
                {p.popular ? (
                  <Badge className="absolute -top-3 left-6 z-10 rounded-full px-3 py-1">Most popular</Badge>
                ) : null}
                <Card className={p.popular ? "bz-card-hover border-primary/60 shadow-md" : "bz-card-hover border shadow-xs"}>
                  <CardContent className="p-7">
                    <p className="bz-kicker">{p.tagline}</p>
                    <h3 className="bz-display mt-2 text-2xl font-semibold">{p.name}</h3>
                    <p className="mt-3 flex items-baseline gap-2">
                      <span className="bz-display text-3xl font-semibold">{fmtMoney(p.priceKes, "KES")}</span>
                      <span className="text-xs text-muted-foreground">one-time · ${p.priceUsd} intl.</span>
                    </p>
                    <ul className="mt-6 space-y-2.5">
                      {p.features.slice(0, 6).map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-sm">
                          <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                          <span className="text-muted-foreground">{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild className="mt-7 w-full rounded-full" variant={p.popular ? "default" : "outline"}>
                      <a href="#/contact">Get started</a>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Process ─────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHead kicker="How Bazion works" title="From first call to full care" />
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={i}
              variants={rise}
            >
              <p className="bz-display text-4xl font-semibold text-primary/25">{s.n}</p>
              <div className="bz-hairline my-4" />
              <h3 className="font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Platform features ───────────────────────────── */}
      <section className="border-y bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <SectionHead
            kicker="Built-in, not bolted on"
            title="A platform under every product"
            sub="Everything we deliver runs on the same secure multi-tenant platform — the tooling improves for everyone, every week."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {platformFeatures.map((f, i) => (
              <motion.div
                key={f.title}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={i}
                variants={rise}
                className="flex gap-4 rounded-2xl border bg-background p-5"
              >
                <span className="h-fit rounded-xl bg-accent p-3 text-accent-foreground">
                  <f.icon size={20} strokeWidth={1.7} />
                </span>
                <div>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHead kicker="Client words" title="Teams that run on Bazion" />
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.figure
              key={t.name}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={i}
              variants={rise}
              className="flex h-full flex-col rounded-2xl border bg-card p-7 shadow-xs"
            >
              <Quote size={22} className="text-primary/50" />
              <blockquote className="mt-4 flex-1 leading-relaxed text-muted-foreground">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-6 border-t pt-4">
                <p className="font-semibold">{t.name}</p>
                <p className="text-sm text-muted-foreground">{t.org}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* ─── FAQ ─────────────────────────────────────────── */}
      <section className="border-t bg-card/60">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
          <SectionHead kicker="Questions" title="Frequently asked" />
          <Accordion type="single" collapsible className="mt-8">
            {faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left text-[15px] font-medium">{f.q}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* ─── CTA band ────────────────────────────────────── */}
      <section className="bg-foreground text-background">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="bz-display text-3xl font-semibold">Ready when you are.</h2>
            <p className="mt-2 text-background/70">Book a call or pick a package — most clients launch within two weeks.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full bg-background px-7 text-foreground hover:bg-background/90">
              <a href="#/contact">Get a quote</a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-background/30 bg-transparent px-7 text-background hover:bg-background/10"
            >
              <a href="#/pricing">Compare packages</a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function SectionHead({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} variants={rise} className="max-w-2xl">
      <span className="bz-kicker">{kicker}</span>
      <h2 className="bz-display mt-3 text-3xl font-semibold sm:text-4xl">{title}</h2>
      {sub ? <p className="mt-3 leading-relaxed text-muted-foreground">{sub}</p> : null}
    </motion.div>
  );
}

const PLACEHOLDER_PACKAGES: Offering[] = [
  { id: "1", code: "website-launch", name: "Launch Website", family: "WEBSITE", tagline: "Get online fast", description: "", features: [], priceKes: 25000, priceUsd: 190, billingPeriod: "one-time", popular: false },
  { id: "2", code: "website-business", name: "Business Website", family: "WEBSITE", tagline: "Most popular", description: "", features: [], priceKes: 50000, priceUsd: 375, billingPeriod: "one-time", popular: true },
  { id: "3", code: "website-professional", name: "Professional Website", family: "WEBSITE", tagline: "Stronger presence", description: "", features: [], priceKes: 85000, priceUsd: 640, billingPeriod: "one-time", popular: false },
];
