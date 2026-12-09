"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { BrandLock } from "@/components/shared/bits";
import { BackToTop, ScrollProgress } from "@/components/site/motion";
import { navigate, useHashRoute, useSession } from "@/lib/store";
import { apiPost, ApiError } from "@/lib/api-client";
import { toast } from "sonner";
import {
  Menu,
  ArrowRight,
  ShieldCheck,
  Globe,
  CreditCard,
  Server,
  Smartphone,
  Twitter,
  Linkedin,
  Github,
  Instagram,
  Send,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const PUBLIC_ROUTES = ["#/", "#/pricing", "#/solutions", "#/about", "#/contact"];

export function SiteHeader() {
  const route = useHashRoute();
  const { user } = useSession();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const nav = [
    { label: "Home", route: "#/" },
    { label: "Pricing", route: "#/pricing" },
    { label: "Solutions", route: "#/solutions" },
    { label: "About", route: "#/about" },
    { label: "Contact", route: "#/contact" },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "border-b border-border/70 bg-background/80 shadow-[0_8px_30px_-12px_oklch(0.1_0.03_265/0.7)] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#/" aria-label="Bazion home — Build, Host n Grow" className="shrink-0">
          <BrandLock tone="dark" />
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((item) => (
            <a
              key={item.route}
              href={item.route}
              data-active={route === item.route}
              className={cn(
                "bz-navlink rounded-full px-4 py-2 text-sm font-medium transition-colors",
                route === item.route
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <Button asChild size="sm" className="bz-shine rounded-full bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90">
              <a href={user.role === "CLIENT" ? "#/app" : "#/admin"}>
                {user.role === "CLIENT" ? "My dashboard" : "Console"}
                <ArrowRight size={15} />
              </a>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:text-foreground">
                <a href="#/login">Client login</a>
              </Button>
              <Button
                asChild
                size="sm"
                className="bz-shine rounded-full bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90"
              >
                <a href="#/register">
                  Get started <ArrowRight size={15} />
                </a>
              </Button>
            </>
          )}
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="rounded-full md:hidden" aria-label="Open menu">
              <Menu size={18} />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72 border-border/70 bg-background/95 backdrop-blur-xl">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <div className="mt-2 flex flex-col gap-1">
              {nav.map((item) => (
                <a
                  key={item.route}
                  href={item.route}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {item.label}
                </a>
              ))}
              <div className="my-3 border-t border-border/70" />
              {user ? (
                <a
                  href={user.role === "CLIENT" ? "#/app" : "#/admin"}
                  className="rounded-xl bg-gradient-to-r from-bz-royal to-bz-azure px-4 py-3 text-sm font-semibold text-white"
                >
                  {user.role === "CLIENT" ? "My dashboard" : "Console"}
                </a>
              ) : (
                <>
                  <a href="#/login" className="rounded-xl border border-border px-4 py-3 text-sm font-medium">
                    Client login
                  </a>
                  <a
                    href="#/register"
                    className="rounded-xl bg-gradient-to-r from-bz-royal to-bz-azure px-4 py-3 text-sm font-semibold text-white"
                  >
                    Get started
                  </a>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

/* ─── Footer ──────────────────────────────────────────────────────────────── */

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      toast.error("Enter a valid email address.");
      return;
    }
    setBusy(true);
    try {
      const res = await apiPost<{ already?: boolean; reference?: string }>("/public/newsletter", { email });
      setEmail("");
      toast.success(
        res.already
          ? "You’re already on The Build — see you in the next issue."
          : "Subscribed — welcome to The Build, our monthly notes."
      );
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not subscribe right now. Please try again shortly.";
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="mt-5 flex max-w-sm items-center gap-2" onSubmit={submit}>
      <Input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.co.ke"
        aria-label="Email for newsletter"
        className="h-10 rounded-full border-border/70 bg-secondary/50"
      />
      <Button
        type="submit"
        size="icon"
        disabled={busy}
        aria-label="Subscribe"
        className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90"
      >
        <Send size={15} />
      </Button>
    </form>
  );
}

const PAYMENTS = [
  { label: "M-Pesa", icon: Smartphone },
  { label: "Visa", icon: CreditCard },
  { label: "Mastercard", icon: CreditCard },
  { label: "Bank", icon: Globe },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-border/70 bg-[oklch(0.145_0.032_265)]">
      <div className="bz-aurora opacity-40" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <BrandLock tone="dark" />
            </div>
            <p className="bz-display mt-4 text-sm font-medium tracking-wide text-muted-foreground/90">
              — Build. Host <span className="text-bz-red">n</span> Grow —
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Web development, hosting and maintenance — one platform, one invoice, complete ownership.
            </p>
            <p className="bz-kicker mt-6">The Build — monthly notes</p>
            <NewsletterForm />
            <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2 rounded-full border border-bz-green/30 bg-bz-green/10 px-3 py-1.5 font-medium text-bz-green">
                <span className="bz-pulse-glow inline-block h-2 w-2 rounded-full bg-bz-green" />
                All systems operational
              </span>
              <span>99.97% uptime · 90d</span>
            </div>
          </div>

          <FooterCol
            title="Products"
            links={[
              { label: "Website packages", href: "#/pricing" },
              { label: "Online stores", href: "#/pricing" },
              { label: "Custom systems", href: "#/pricing" },
              { label: "Hosting plans", href: "#/pricing" },
              { label: "Care retainers", href: "#/pricing" },
              { label: "Domains & add-ons", href: "#/pricing" },
            ]}
          />
          <FooterCol
            title="Solutions"
            links={[
              { label: "SMEs & startups", href: "#/solutions" },
              { label: "Churches & ministries", href: "#/solutions" },
              { label: "Schools & institutes", href: "#/solutions" },
              { label: "NGOs & membership", href: "#/solutions" },
              { label: "Professional services", href: "#/solutions" },
              { label: "E-commerce", href: "#/solutions" },
            ]}
          />
          <FooterCol
            title="Company"
            links={[
              { label: "About Bazion", href: "#/about" },
              { label: "Contact & quotes", href: "#/contact" },
              { label: "Client login", href: "#/login" },
              { label: "Create account", href: "#/register" },
            ]}
          />
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-border/60 pt-6 lg:flex-row lg:items-center">
          <p className="text-xs text-muted-foreground">© 2026 BazionWeb Technologies Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2">
            {PAYMENTS.map((p) => (
              <span
                key={p.label}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-secondary/40 px-2.5 py-1.5 text-[11px] font-semibold text-muted-foreground"
              >
                <p.icon size={12} />
                {p.label}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-4 text-muted-foreground">
            <a href="#/" aria-label="X (Twitter)" className="transition-colors hover:text-bz-cyan">
              <Twitter size={16} />
            </a>
            <a href="#/" aria-label="LinkedIn" className="transition-colors hover:text-bz-cyan">
              <Linkedin size={16} />
            </a>
            <a href="#/" aria-label="GitHub" className="transition-colors hover:text-bz-cyan">
              <Github size={16} />
            </a>
            <a href="#/" aria-label="Instagram" className="transition-colors hover:text-bz-cyan">
              <Instagram size={16} />
            </a>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted-foreground/70">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={12} /> AES-256 vault · OWASP hardened
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe size={12} /> Nairobi · serving worldwide
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Server size={12} /> Managed on Dokploy · Cloudflare CDN
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock size={12} /> 30-day money-back guarantee
          </span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="bz-kicker">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─── Shell ───────────────────────────────────────────────────────────────── */

export function PublicShell({ children, bare }: { children: React.ReactNode; bare?: boolean }) {
  // Toggle the premium dark theme on <html>. Radix portals attach to <body>,
  // so scoping at the root keeps sheets/selects/tokens consistent everywhere.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("bz-public");
    return () => root.classList.remove("bz-public");
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      {bare ? null : <SiteHeader />}
      <main className="flex-1">{children}</main>
      {bare ? null : <SiteFooter />}
      <BackToTop />
    </div>
  );
}

/* Navigation helper re-export for imperative use */
export { navigate };
