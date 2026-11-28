"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — site shell: Navbar (legacy layout/Navbar.tsx) + Footer
// (legacy layout/Footer.tsx), ported 1:1.
//
// Adaptations:
// - next/link + next/navigation → D6Link + useD6Path (hash router)
// - NavbarCartLink removed (no cart flow)
// - "Get a Free Assessment" CTA → platform wizard (openWizard({ family: "ADVICE" }))
// - Logo → D6Logo (our brand assets)
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import {
  Menu,
  X,
  ChevronDown,
  Globe,
  ShoppingCart,
  Cpu,
  Server,
  Shield,
  Building2,
  Church,
  GraduationCap,
  HeartHandshake,
  Rocket,
  Briefcase,
  Store as StoreIcon,
  ArrowUpRight,
  Sparkles,
  Globe as GlobeIcon,
  Wrench,
  Zap,
  LifeBuoy,
  Twitter,
  Linkedin,
  Github,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWizard } from "@/components/site/wizard-v2";
import { D6Link, useD6Path } from "./router";
import { D6Logo, WhatsAppLink } from "./ui";
import { SITE_CONTACT, HELP_CENTER_URL } from "./lib";

// ─── Navbar ──────────────────────────────────────────────────────────────────

const serviceItems = [
  { name: "Websites", href: "/services#websites", icon: Globe, desc: "Starter, Business & Corporate" },
  { name: "E-Commerce", href: "/services#ecommerce", icon: ShoppingCart, desc: "Stores with M-Pesa & Card Rails" },
  { name: "Custom Systems", href: "/services#custom-systems", icon: Cpu, desc: "Portals, CRMs & Web Apps" },
  { name: "Managed Technology", href: "/services#care", icon: Server, desc: "Cloud Hosting & Proactive Care" },
  { name: "Specialized Services", href: "/services#specialized", icon: Shield, desc: "Security, Audits & Speed" },
  { name: "Add-ons Store", href: "/store", icon: StoreIcon, desc: "Care plans, hosting & extras in one cart" },
];

const solutionItems = [
  { name: "SMEs & Growing Businesses", href: "/solutions/smes", icon: Building2 },
  { name: "Churches & Ministries", href: "/solutions/churches", icon: Church },
  { name: "Schools & Education", href: "/solutions/education", icon: GraduationCap },
  { name: "NGOs & Non-Profits", href: "/solutions/ngos", icon: HeartHandshake },
  { name: "Startups & Product MVPs", href: "/solutions/startups", icon: Rocket },
  { name: "Professional Services", href: "/solutions/professional-services", icon: Briefcase },
];

const companyItems = [
  { name: "About BazionWeb", href: "/about", desc: "Our mission, team & engineering culture" },
  { name: "6-Stage Process", href: "/process", desc: "Transparent delivery from kickoff to launch" },
  { name: "Security & Compliance", href: "/services/security", desc: "Enterprise data safety & OWASP standards" },
  { name: "Frequently Asked Questions", href: "/faq", desc: "Clear answers on contracts and ownership" },
  { name: "Contact Engineering", href: "/contact", desc: "Direct inquiry & project consultations" },
];

const linkBase = "px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-150";
const linkIdle = "text-slate-600 hover:text-[#0D9488] hover:bg-teal-50/70";
const linkActive = "text-[#0D9488] bg-teal-50 font-bold";

export function D6Navbar() {
  const pathname = useD6Path();
  const openWizard = useWizard((s) => s.openWizard);

  // Menu/dropdown state is scoped to the route it was opened on — navigating
  // (route change) closes them automatically, without a setState-in-effect.
  const [menu, setMenu] = useState({ open: false, path: "/" });
  const [dropdown, setDropdown] = useState<{ id: string | null; path: string }>({ id: null, path: "/" });
  const menuOpen = menu.open && menu.path === pathname;
  const activeDropdown = dropdown.path === pathname ? dropdown.id : null;
  const setMenuOpen = (open: boolean) => setMenu({ open, path: pathname });
  const setActiveDropdown = (id: string | null) => setDropdown({ id, path: pathname });

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-xs border-b border-slate-200/80">
      <nav className="container-default flex items-center justify-between h-20">
        {/* ─── Logo ─── */}
        <div className="flex items-center shrink-0">
          <D6Logo variant="light" priority markClassName="h-10 md:h-12" textClassName="text-xl md:text-2xl font-black" />
        </div>

        {/* ─── Desktop Links ─── */}
        <div className="hidden lg:flex items-center gap-1 xl:gap-2">
          {/* Services Mega Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setActiveDropdown("services")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button
              className={cn(
                "flex items-center gap-1.5",
                linkBase,
                pathname?.startsWith("/services") || pathname?.startsWith("/solutions") ? linkActive : linkIdle,
              )}
              aria-expanded={activeDropdown === "services"}
            >
              <span>Services</span>
              <ChevronDown
                className={cn("w-3.5 h-3.5 transition-transform duration-200", activeDropdown === "services" && "rotate-180")}
              />
            </button>

            {activeDropdown === "services" && (
              <div className="absolute top-full left-0 pt-2 w-[680px]">
                <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-5 grid grid-cols-12 gap-5">
                  {/* Left Column: Core Engineering Services */}
                  <div className="col-span-7 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block px-3 mb-2">
                      Core Engineering Services
                    </span>
                    {serviceItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <D6Link
                          key={item.name}
                          href={item.href}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-teal-50/70 transition-colors group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center shrink-0 group-hover:bg-[#0D9488] transition-colors mt-0.5">
                            <Icon className="w-4 h-4 text-[#0D9488] group-hover:text-white transition-colors" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#0D9488] transition-colors leading-tight">
                              {item.name}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                          </div>
                        </D6Link>
                      );
                    })}
                  </div>

                  {/* Right Column: Industry Solutions */}
                  <div className="col-span-5 bg-slate-50/70 rounded-xl p-3 border border-slate-100 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block px-2 mb-2">
                        By Industry
                      </span>
                      <div className="space-y-0.5">
                        {solutionItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <D6Link
                              key={item.name}
                              href={item.href}
                              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-[#0D9488] hover:bg-white transition-colors"
                            >
                              <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{item.name}</span>
                            </D6Link>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 mt-2 border-t border-slate-200/60 px-2 flex items-center justify-between">
                      <D6Link
                        href="/solutions"
                        className="text-xs font-bold text-[#0D9488] hover:underline flex items-center gap-1"
                      >
                        All Sector Solutions <ArrowUpRight className="w-3 h-3" />
                      </D6Link>
                    </div>
                  </div>

                  <div className="col-span-12 pt-3 border-t border-slate-100 flex items-center justify-between px-2">
                    <span className="text-xs text-slate-400">Fixed-price deliverables with post-launch defect warranties</span>
                    <D6Link
                      href="/services"
                      className="text-xs font-bold text-[#0D9488] flex items-center gap-1 hover:gap-1.5 transition-all"
                    >
                      View All Services Catalog <ArrowUpRight className="w-3 h-3" />
                    </D6Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pricing */}
          <D6Link href="/pricing" className={cn(linkBase, pathname === "/pricing" ? linkActive : linkIdle)}>
            Pricing
          </D6Link>

          {/* Process */}
          <D6Link href="/process" className={cn(linkBase, pathname === "/process" ? linkActive : linkIdle)}>
            Process
          </D6Link>

          {/* Work / Case Studies */}
          <D6Link href="/case-studies" className={cn(linkBase, pathname === "/case-studies" ? linkActive : linkIdle)}>
            Work
          </D6Link>

          {/* Company Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setActiveDropdown("company")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button
              className={cn(
                "flex items-center gap-1.5",
                linkBase,
                pathname === "/about" || pathname === "/services/security" || pathname === "/faq" ? linkActive : linkIdle,
              )}
              aria-expanded={activeDropdown === "company"}
            >
              <span>Company</span>
              <ChevronDown
                className={cn("w-3.5 h-3.5 transition-transform duration-200", activeDropdown === "company" && "rotate-180")}
              />
            </button>

            {activeDropdown === "company" && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-[280px]">
                <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-2 flex flex-col gap-0.5">
                  {companyItems.map((item) => (
                    <D6Link
                      key={item.name}
                      href={item.href}
                      className="px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-[#0D9488] hover:bg-teal-50 transition-colors"
                    >
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-400 font-normal mt-0.5">{item.desc}</div>
                    </D6Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ─── Desktop Actions Cluster (Clean & Streamlined) ─── */}
        <div className="hidden lg:flex items-center gap-4">
          <D6Link
            href="/portal"
            className="text-xs font-semibold px-3 py-2 text-slate-600 hover:text-[#0D9488] transition-colors"
          >
            Client Portal
          </D6Link>

          <WhatsAppLink
            source="navbar"
            ariaLabel="Chat with BazionWeb on WhatsApp"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-600"
            iconClassName="h-4 w-4"
          />

          <button
            type="button"
            onClick={() => openWizard({ family: "ADVICE" })}
            className="btn-primary text-xs px-5 py-2.5 shadow-sm inline-flex items-center gap-1.5 font-bold"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-200" />
            <span>Get a Free Assessment</span>
          </button>
        </div>

        {/* ─── Mobile Hamburger ─── */}
        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="min-h-[44px] min-w-[44px] p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors flex items-center justify-center"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* ─── Mobile Navigation Menu ─── */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200/80 shadow-2xl max-h-[calc(100dvh-5rem)] pb-8 overflow-y-auto">
          <div className="container-default py-5 flex flex-col gap-1 text-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 pt-1 pb-1">
              Core Services
            </div>
            {serviceItems.map((item) => (
              <D6Link
                key={item.name}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-3 min-h-[44px] rounded-xl text-slate-700 hover:bg-teal-50 hover:text-[#0D9488] flex items-center justify-between"
              >
                <span className="font-semibold">{item.name}</span>
                <span className="text-[11px] text-slate-400">{item.desc}</span>
              </D6Link>
            ))}

            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 pt-3 pb-1 border-t border-slate-100">
              Navigation
            </div>
            <D6Link href="/pricing" onClick={() => setMenuOpen(false)} className="px-3 py-3 min-h-[44px] rounded-xl font-medium text-slate-800 hover:bg-slate-50 flex items-center">
              Pricing Book
            </D6Link>
            <D6Link href="/store" onClick={() => setMenuOpen(false)} className="px-3 py-3 min-h-[44px] rounded-xl font-medium text-slate-800 hover:bg-slate-50 flex items-center">
              Add-ons Store
            </D6Link>
            <D6Link href="/process" onClick={() => setMenuOpen(false)} className="px-3 py-3 min-h-[44px] rounded-xl font-medium text-slate-800 hover:bg-slate-50 flex items-center">
              6-Stage Process
            </D6Link>
            <D6Link href="/case-studies" onClick={() => setMenuOpen(false)} className="px-3 py-3 min-h-[44px] rounded-xl font-medium text-slate-800 hover:bg-slate-50 flex items-center">
              Work &amp; Case Studies
            </D6Link>
            <D6Link href="/about" onClick={() => setMenuOpen(false)} className="px-3 py-3 min-h-[44px] rounded-xl font-medium text-slate-800 hover:bg-slate-50 flex items-center">
              About BazionWeb
            </D6Link>
            <D6Link href="/contact" onClick={() => setMenuOpen(false)} className="px-3 py-3 min-h-[44px] rounded-xl font-medium text-slate-800 hover:bg-slate-50 flex items-center">
              Contact &amp; Inquiry
            </D6Link>
            <WhatsAppLink
              source="navbar"
              ariaLabel="Chat with BazionWeb on WhatsApp"
              onClick={() => setMenuOpen(false)}
              className="px-3 py-3 min-h-[44px] rounded-xl font-medium text-emerald-700 hover:bg-emerald-50 flex items-center"
            >
              Chat on WhatsApp
            </WhatsAppLink>

            <div className="pt-4 mt-2 border-t border-slate-100 flex flex-col gap-2.5">
              <D6Link href="/portal" onClick={() => setMenuOpen(false)} className="text-center py-3 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-[#0D9488] flex items-center justify-center">
                Existing Client Portal Login →
              </D6Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openWizard({ family: "ADVICE" });
                }}
                className="btn-primary w-full justify-center text-sm py-3 min-h-[44px] font-bold flex items-center"
              >
                Get a Free Assessment
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

const footerServices = [
  { name: "Website Development", href: "/services/development", icon: GlobeIcon },
  { name: "Custom Systems & Portals", href: "/services#custom-systems", icon: Server },
  { name: "Maintenance", href: "/services/maintenance", icon: Wrench },
  { name: "Security Management", href: "/services/security", icon: Shield },
  { name: "Performance Optim.", href: "/services/performance", icon: Zap },
  { name: "24/7 Support", href: "/services/support", icon: LifeBuoy },
];

const footerCompany = [
  { name: "About Us", href: "/about" },
  { name: "Our Process", href: "/process" },
  { name: "Pricing", href: "/pricing" },
  { name: "Help Center", href: HELP_CENTER_URL },
  { name: "Case Studies", href: "/case-studies" },
  { name: "Blog", href: "/blog" },
  { name: "FAQ", href: "/faq" },
  { name: "Careers", href: "/careers" },
  { name: "System Status", href: "https://status.bazionweb.com" },
];

const footerLegal = [
  { name: "Terms of Service", href: "/legal/terms" },
  { name: "Privacy Policy", href: "/legal/privacy" },
  { name: "SLA", href: "/legal/sla" },
  { name: "Cookie Policy", href: "/legal/cookies" },
  { name: "Data Processing Agreement", href: "/legal/dpa" },
];

export function D6Footer() {
  return (
    <footer className="relative bg-gradient-to-b from-[#374151] via-[#1F2937] to-[#111827] text-white border-t border-slate-600/50 shadow-2xl">
      {/* Main footer */}
      <div className="container-default py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <D6Logo variant="dark" markClassName="h-14 w-auto" className="mb-6" />
            <p className="text-slate-300 text-sm leading-relaxed max-w-sm mb-6">
              Complete website lifecycle management for growing businesses.
              One provider, one invoice — development, custom systems, security, and ongoing support.
            </p>
            <div className="flex flex-col gap-1 mb-8">
              <a href={`mailto:${SITE_CONTACT.email}`} className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors text-sm py-1.5 min-h-[44px]">
                <Mail className="w-4 h-4 shrink-0 text-[#14B8A6]" />
                {SITE_CONTACT.email}
              </a>
              <a href={SITE_CONTACT.phoneHref} className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors text-sm py-1.5 min-h-[44px]">
                <Phone className="w-4 h-4 shrink-0 text-[#14B8A6]" />
                {SITE_CONTACT.phoneDisplay}
              </a>
              <WhatsAppLink
                source="footer"
                message="Hello BazionWeb, I'd like to discuss a project."
                className="text-slate-300 hover:text-white transition-colors text-sm py-1.5 min-h-[44px] flex items-center"
                iconClassName="h-4 w-4 shrink-0 text-[#25D366]"
              >
                WhatsApp · {SITE_CONTACT.whatsappDisplay}
              </WhatsAppLink>
              <span className="flex items-center gap-2 text-slate-300 text-sm py-1.5 min-h-[44px]">
                <MapPin className="w-4 h-4 shrink-0 text-[#14B8A6]" />
                {SITE_CONTACT.location}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {[
                { icon: Twitter, href: "https://twitter.com/bazionweb", label: "Twitter" },
                { icon: Linkedin, href: "https://linkedin.com/company/bazionweb", label: "LinkedIn" },
                { icon: Github, href: "https://github.com/bazionweb", label: "GitHub" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4 text-slate-300 hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-widest">Services</h3>
            <ul className="flex flex-col gap-1">
              {footerServices.map((s) => (
                <li key={s.name}>
                  <D6Link href={s.href} className="text-sm text-slate-300 hover:text-white transition-colors flex items-center gap-2 py-2 min-h-[44px]">
                    <s.icon className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    {s.name}
                  </D6Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-widest">Company</h3>
            <ul className="flex flex-col gap-1">
              {footerCompany.map((l) => (
                <li key={l.name}>
                  {l.href.startsWith("http") ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 py-2 min-h-[44px]"
                    >
                      {l.name}
                      {l.name === "System Status" && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] inline-block animate-pulse" />
                      )}
                    </a>
                  ) : (
                    <D6Link href={l.href} className="text-sm text-slate-300 hover:text-white transition-colors flex items-center py-2 min-h-[44px]">
                      {l.name}
                    </D6Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-widest">Legal</h3>
            <ul className="flex flex-col gap-1">
              {footerLegal.map((l) => (
                <li key={l.name}>
                  <D6Link href={l.href} className="text-sm text-slate-300 hover:text-white transition-colors flex items-center py-2 min-h-[44px]">
                    {l.name}
                  </D6Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-default py-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <a
              href="https://status.bazionweb.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs text-slate-300 hover:text-white transition-colors group"
            >
              <span className="w-2 h-2 rounded-full bg-[#22C55E] inline-block animate-pulse" />
              All systems operational
              <span className="text-slate-400 group-hover:text-slate-300 transition-colors">· status.bazionweb.com</span>
            </a>
          </div>

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} BazionWeb. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
