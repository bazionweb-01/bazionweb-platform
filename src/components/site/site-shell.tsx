"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { BrandLock, BazionMark } from "@/components/shared/bits";
import { navigate, useHashRoute, useSession } from "@/lib/store";
import { Menu, ArrowRight, ShieldCheck, Globe, CreditCard, Server } from "lucide-react";
import { cn } from "@/lib/utils";

export const PUBLIC_ROUTES = ["#/", "#/pricing", "#/solutions", "#/about", "#/contact"];

export function SiteHeader() {
  const route = useHashRoute();
  const { user } = useSession();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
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
        "sticky top-0 z-50 w-full border-b transition-all duration-300",
        scrolled ? "border-border bg-background/85 backdrop-blur-xl" : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#/" aria-label="Bazion home" className="shrink-0">
          <BrandLock />
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((item) => (
            <a
              key={item.route}
              href={item.route}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                route === item.route
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <Button asChild size="sm" className="rounded-full">
              <a href={user.role === "CLIENT" ? "#/app" : "#/admin"}>
                {user.role === "CLIENT" ? "My dashboard" : "Console"}
                <ArrowRight size={15} />
              </a>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="rounded-full">
                <a href="#/login">Client login</a>
              </Button>
              <Button asChild size="sm" className="rounded-full">
                <a href="#/register">Get started</a>
              </Button>
            </>
          )}
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden rounded-full" aria-label="Open menu">
              <Menu size={18} />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <div className="mt-2 flex flex-col gap-1">
              {nav.map((item) => (
                <a
                  key={item.route}
                  href={item.route}
                  className="rounded-xl px-4 py-3 text-sm font-medium hover:bg-secondary"
                >
                  {item.label}
                </a>
              ))}
              <div className="my-3 border-t" />
              {user ? (
                <a href={user.role === "CLIENT" ? "#/app" : "#/admin"} className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">
                  {user.role === "CLIENT" ? "My dashboard" : "Console"}
                </a>
              ) : (
                <>
                  <a href="#/login" className="rounded-xl border px-4 py-3 text-sm font-medium">Client login</a>
                  <a href="#/register" className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">Get started</a>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <BazionMark size={30} className="text-background [&>rect]:fill-background [&>path]:fill-foreground" />
              <span className="bz-display text-xl font-semibold">Bazion</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-background/70">
              Websites, e-commerce, custom systems, hosting and care — one platform, one invoice, complete ownership.
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs text-background/60">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              All systems operational · 99.97% uptime (90d)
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
            ]}
          />
          <FooterCol
            title="Solutions"
            links={[
              { label: "SME websites", href: "#/solutions" },
              { label: "Churches & ministries", href: "#/solutions" },
              { label: "Schools & institutes", href: "#/solutions" },
              { label: "NGOs & membership", href: "#/solutions" },
              { label: "Professional services", href: "#/solutions" },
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

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-background/10 pt-6 text-xs text-background/50 sm:flex-row sm:items-center">
          <p>© 2026 BazionWeb Technologies Ltd. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} /> AES-256 vault</span>
            <span className="inline-flex items-center gap-1.5"><Globe size={13} /> Nairobi · Frankfurt</span>
            <span className="inline-flex items-center gap-1.5"><CreditCard size={13} /> M-Pesa · Card · Bank</span>
            <span className="inline-flex items-center gap-1.5"><Server size={13} /> Managed on Dokploy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="bz-kicker !text-background/60">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} className="text-sm text-background/75 transition-colors hover:text-background">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PublicShell({ children, bare }: { children: React.ReactNode; bare?: boolean }) {
  if (bare) {
    return <div className="min-h-screen flex flex-col">{children}</div>;
  }
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
