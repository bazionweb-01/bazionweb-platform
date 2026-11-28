"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — CASE STUDIES (legacy app/(public)/case-studies/page.tsx +
// case-studies/[slug]/page.tsx). Studies are inline static page data (source
// behaviour); next/link → D6Link and notFound() → an in-page NotFound screen
// with a D6Link home. Screenshot images stay optional placeholders exactly as
// in the source.
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import Image from "next/image";
import { ArrowRight, TrendingUp, Shield, Zap, Clock, Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { D6Link as Link } from "../router";
import { Breadcrumbs, JsonLd } from "../ui";

type Study = {
  slug: string;
  client: string;
  industry: string;
  plan: string;
  challenge: string;
  results: { icon: LucideIcon; metric: string; label: string }[];
  quote: string;
  quoteName: string;
  quoteRole: string;
  color: string;
  /** Screenshot under /public (e.g. /case-studies/acacia.png). Card renders unchanged until set. */
  image?: string;
};

const studies: Study[] = [
  {
    slug: "acacia-healthcare",
    client: "Acacia Healthcare",
    industry: "Healthcare & Clinics",
    plan: "Business",
    challenge:
      "A 6-site healthcare network with slow pages, three different hosting providers, no unified monitoring, and SSL certificates expiring without warning.",
    results: [
      { icon: TrendingUp, metric: "3.7×", label: "Speed improvement" },
      { icon: Zap, metric: "97", label: "Lighthouse score" },
      { icon: Clock, metric: "<15 min", label: "P1 response time" },
      { icon: Shield, metric: "0", label: "Security incidents" },
    ],
    quote: "BazionWeb took complete ownership. No more SSL errors, no more slow pages, no more juggling vendors.",
    quoteName: "Dr. Sarah K.",
    quoteRole: "Director, Acacia Healthcare",
    color: "from-blue-500 to-teal-500",
  },
  {
    slug: "parkview-law",
    client: "Parkview Law Associates",
    industry: "Professional Services",
    plan: "Growth",
    challenge:
      "A law firm whose website had been untouched for 18 months. Outdated CMS, broken contact form, 42 on Lighthouse, no backups.",
    results: [
      { icon: Zap, metric: "41 → 96", label: "Lighthouse score" },
      { icon: TrendingUp, metric: "3.2× ", label: "More enquiry form submissions" },
      { icon: Clock, metric: "2 weeks", label: "Time to first result" },
      { icon: Shield, metric: "100%", label: "Backup success rate" },
    ],
    quote:
      "I used to juggle three vendors. Now it's one invoice, one team. I haven't thought about my website in months.",
    quoteName: "Michael O.",
    quoteRole: "Managing Partner",
    color: "from-purple-500 to-blue-500",
  },
  {
    slug: "grow-africa-ngo",
    client: "GrowAfrica Initiative",
    industry: "NGO & Non-profit",
    plan: "Starter",
    challenge:
      "An NGO running donor campaigns on a site with no CDN, 8-second load times on mobile, and a broken donation form that had cost them three months of contributions.",
    results: [
      { icon: Zap, metric: "8s → 1.3s", label: "Mobile load time" },
      { icon: TrendingUp, metric: "220%", label: "Increase in donor conversions" },
      { icon: Shield, metric: "A+", label: "SSL Labs rating" },
      { icon: Clock, metric: "24/7", label: "Availability monitoring" },
    ],
    quote: "Our donation page finally works reliably. Within 30 days we had our best fundraising month ever.",
    quoteName: "Amara N.",
    quoteRole: "Executive Director",
    color: "from-teal-500 to-green-500",
  },
];

export function CaseStudiesPage() {
  return (
    <>
      {/* Header */}
      <section className="section bg-[#0F172A] pt-32">
        <div className="container-default">
          <div className="max-w-2xl">
            <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Case Studies" }]} />
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">
              Case Studies
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-5">
              Real clients, measurable results
            </h1>
            <p className="text-lg text-slate-400">
              Every case study shows a real challenge, our exact approach, and the numbers that resulted. No
              before/after stock photos.
            </p>
          </div>
        </div>
      </section>

      {/* Studies */}
      <section className="section bg-[#F8FAFC]">
        <div className="container-default space-y-10">
          {studies.map((study) => (
            <div key={study.slug} className="card p-8 md:p-10 grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Left */}
              <div className="lg:col-span-3 flex flex-col">
                {study.image && (
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-5 bg-slate-100 border border-slate-100">
                    <Image
                      src={study.image}
                      alt={`${study.client} website screenshot after BazionWeb redesign`}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 1024px) 100vw, 60vw"
                    />
                  </div>
                )}
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${study.color} flex items-center justify-center text-white font-black text-lg shadow`}
                  >
                    {study.client[0]}
                  </div>
                  <div>
                    <div className="font-bold text-[#0F172A]">{study.client}</div>
                    <div className="text-xs text-slate-400">{study.industry}</div>
                  </div>
                  <span className="ml-auto badge-blue">{study.plan} Plan</span>
                </div>

                <h2 className="text-xl font-bold text-[#0F172A] mb-3">The challenge</h2>
                <p className="text-slate-500 leading-relaxed mb-6">{study.challenge}</p>

                <blockquote className="border-l-4 border-[#2563EB] pl-4 italic text-slate-600 text-sm leading-relaxed mb-5">
                  &ldquo;{study.quote}&rdquo;
                  <footer className="not-italic mt-2">
                    <span className="font-semibold text-[#0F172A]">{study.quoteName}</span>
                    <span className="text-slate-400"> — {study.quoteRole}</span>
                  </footer>
                </blockquote>

                <Link href={`/case-studies/${study.slug}`} className="btn-secondary inline-flex mt-auto">
                  Read full case study <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Results grid */}
              <div className="lg:col-span-2">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Results</h3>
                <div className="grid grid-cols-2 gap-3">
                  {study.results.map((r) => (
                    <div key={r.label} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                      <r.icon className="w-4 h-4 text-[#2563EB] mb-2" />
                      <div className="text-xl font-black text-[#0F172A]">{r.metric}</div>
                      <div className="text-xs text-slate-400">{r.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-[#0F172A]">
        <div className="container-default text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-4">Want results like these?</h2>
          <p className="text-slate-400 mb-8">
            Every client starts with a free website assessment. We identify the issues, estimate the improvement, and
            give you a plan — no commitment needed.
          </p>
          <Link href="/contact" className="btn-primary px-8 py-4">
            Get Your Free Assessment <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </>
  );
}

// ─── Case study detail (legacy app/(public)/case-studies/[slug]/page.tsx) ────

const studyDetails: Record<
  string,
  {
    client: string;
    industry: string;
    plan: string;
    website: string;
    challenge: string;
    approach: string[];
    results: { icon: React.ComponentType<{ className?: string }>; metric: string; label: string }[];
    quote: string;
    quoteName: string;
    quoteRole: string;
    timeline: string;
    teamSize: string;
    /** Screenshot under /public. Hero renders unchanged until set. */
    image?: string;
  }
> = {
  "acacia-healthcare": {
    client: "Acacia Healthcare Ltd",
    industry: "Healthcare & Clinics",
    plan: "Business",
    website: "acaciahealthcare.com",
    timeline: "3 weeks to full migration",
    teamSize: "6 managed sites",
    challenge:
      "A 6-site healthcare network with slow pages, three different hosting providers, no unified monitoring, and SSL certificates expiring without warning. Their IT manager had left, and the remaining staff had no technical capacity to manage the websites. Patients were complaining about the booking form being unreliable.",
    approach: [
      "Migrated all 6 sites to a unified cloud environment with zero downtime using a staged DNS cutover strategy.",
      "Deployed Cloudflare CDN across all domains — reducing average page load time from 4.8s to 1.3s.",
      "Implemented WAF rules, Fail2Ban, and malware scanning across the full estate.",
      "Set up continuous uptime monitoring for all 6 domains with alerting to our on-call team.",
      "Fixed the broken booking form and implemented end-to-end form testing in the monthly maintenance cycle.",
      "Enrolled all sites in monthly maintenance — all CMS and plugin updates applied to staging first.",
    ],
    results: [
      { icon: TrendingUp, metric: "3.7×", label: "Page load speed improvement" },
      { icon: Zap, metric: "97", label: "Average Lighthouse score" },
      { icon: Clock, metric: "1.3s", label: "Average page load time (was 4.8s)" },
      { icon: Shield, metric: "0", label: "Security incidents since migration" },
    ],
    quote:
      "BazionWeb took complete ownership. No more SSL errors, no more slow pages, no more juggling vendors. I don't even think about our websites anymore — and that's exactly what I needed.",
    quoteName: "Dr. Sarah K.",
    quoteRole: "Director, Acacia Healthcare Ltd",
  },
  "parkview-law": {
    client: "Parkview Law Associates",
    industry: "Professional Services",
    plan: "Growth",
    website: "parkviewlaw.com",
    timeline: "2 weeks to first results",
    teamSize: "1 main site + 2 practice area landing pages",
    challenge:
      "A law firm whose website had been untouched for 18 months. Outdated CMS with 14 unpatched plugins, a broken contact form that was silently dropping enquiries, a Lighthouse score of 42, and no backups. The firm had recently lost a major client pitch partly because their website looked untrustworthy.",
    approach: [
      "Emergency security audit: 14 plugin updates applied in staging, tested, then deployed to production within 48 hours.",
      "Fixed the broken contact form — a plugin conflict introduced by an auto-update 6 months prior.",
      "Rebuilt the site's performance: image optimisation, CDN configuration, and caching rules took Lighthouse from 42 to 96.",
      "Enrolled in monthly maintenance with content updates — 3 attorney profiles updated, 2 practice area pages refreshed.",
      "Implemented daily encrypted backups with 60-day retention.",
      "Monthly security scan showing clean bill of health included in monthly report.",
    ],
    results: [
      { icon: Zap, metric: "42 → 96", label: "Lighthouse performance score" },
      { icon: TrendingUp, metric: "3.2×", label: "Increase in enquiry form submissions" },
      { icon: Clock, metric: "2 weeks", label: "Time from onboarding to first measurable result" },
      { icon: Shield, metric: "100%", label: "Backup success rate (30 days)" },
    ],
    quote:
      "I used to juggle three vendors. Now it's one invoice, one team. I haven't thought about my website in months — and I'm getting more leads than ever.",
    quoteName: "Michael O.",
    quoteRole: "Managing Partner, Parkview Law Associates",
  },
  "grow-africa-ngo": {
    client: "GrowAfrica Initiative",
    industry: "NGO & Non-profit",
    plan: "Starter",
    website: "growafrica.org",
    timeline: "10 days to full deployment",
    teamSize: "1 donor-facing portal + campaign pages",
    challenge:
      "An NGO running donor campaigns on a site with no CDN, 8-second load times on mobile, and a broken donation form that had cost them three months of contributions. Global donors were abandoning the checkout page due to slow speeds and security warnings.",
    approach: [
      "Comprehensive performance overhaul: implemented modern responsive image compression and global CDN edge routing.",
      "Fixed and audited payment gateways: integrated smooth M-Pesa mobile giving alongside international card processing.",
      "Configured automated Let's Encrypt SSL rotation and strict transport security (HSTS) earning an A+ SSL Labs rating.",
      "Configured automated offsite cloud backups and continuous 24/7 uptime monitoring.",
      "Enrolled team in regular health checks and donor portal maintenance.",
    ],
    results: [
      { icon: Zap, metric: "8s → 1.3s", label: "Mobile load time" },
      { icon: TrendingUp, metric: "220%", label: "Increase in donor conversions" },
      { icon: Shield, metric: "A+", label: "SSL Labs security rating" },
      { icon: Clock, metric: "24/7", label: "Availability monitoring" },
    ],
    quote:
      "Our donation page finally works reliably. Within 30 days of partnering with BazionWeb, we had our best fundraising month ever.",
    quoteName: "Amara N.",
    quoteRole: "Executive Director, GrowAfrica Initiative",
  },
};

export function CaseStudyPage({ slug }: { slug: string }) {
  const s = studyDetails[slug];

  if (!s) {
    return (
      <section className="min-h-screen bg-[#0F172A] flex items-center justify-center px-4 pt-20">
        <div className="text-center max-w-lg">
          <div className="text-8xl font-black text-white/10 mb-2 leading-none">404</div>
          <h1 className="text-2xl font-bold text-white mb-3">Case study not found</h1>
          <p className="text-slate-400 mb-10 leading-relaxed">
            This case study doesn&apos;t exist — or has been moved. Let&apos;s get you back somewhere useful.
          </p>
          <Link href="/" className="btn-primary px-6 py-3">
            Back to home
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `How we transformed ${s.client}'s website management`,
          description: s.challenge.slice(0, 200),
          image: "https://bazionweb.com/og-image.png",
          author: {
            "@type": "Organization",
            "@id": "https://bazionweb.com/#organization",
            name: "BazionWeb",
            url: "https://bazionweb.com/",
          },
          publisher: {
            "@type": "Organization",
            "@id": "https://bazionweb.com/#organization",
            name: "BazionWeb",
            url: "https://bazionweb.com/",
            logo: "https://bazionweb.com/brand/logo.png",
          },
          mainEntityOfPage: `https://bazionweb.com/case-studies/${slug}`,
        }}
      />
      <section className="bg-[#0F172A] pt-32 pb-16">
        <div className="container-default max-w-4xl">
          <Breadcrumbs
            trail={[{ name: "Home", href: "/" }, { name: "Case Studies", href: "/case-studies" }, { name: s.client }]}
          />
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#14B8A6] flex items-center justify-center text-white font-black text-xl shadow">
              {s.client[0]}
            </div>
            <div>
              <div className="font-bold text-white">{s.client}</div>
              <div className="text-xs text-slate-400">{s.industry}</div>
            </div>
            <span className="ml-auto badge-blue">{s.plan} Plan</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-5 leading-snug">
            How we transformed {s.client}&apos;s website management
          </h1>
          <div className="flex flex-wrap gap-4 text-xs text-slate-400">
            <span>{s.timeline}</span>
            <span>·</span>
            <span>{s.teamSize}</span>
            <span>·</span>
            <a
              href={`https://${s.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#14B8A6] hover:underline"
            >
              {s.website}
            </a>
          </div>
          {s.image && (
            <figure className="mt-8 rounded-2xl overflow-hidden border border-white/10">
              <Image
                src={s.image}
                alt={`${s.client} website screenshot after BazionWeb redesign`}
                width={1600}
                height={900}
                className="w-full h-auto"
              />
              <figcaption className="sr-only">{s.client} website after redesign</figcaption>
            </figure>
          )}
        </div>
      </section>

      <section className="section bg-[#F8FAFC]">
        <div className="container-default max-w-4xl">
          {/* Results */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
            {s.results.map((r) => (
              <div key={r.label} className="card p-5 text-center">
                <r.icon className="w-5 h-5 text-[#2563EB] mx-auto mb-3" />
                <div className="text-2xl font-black text-[#0F172A] mb-1">{r.metric}</div>
                <div className="text-xs text-slate-400 leading-snug">{r.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            <div className="lg:col-span-3 space-y-8">
              <div>
                <h2 className="text-xl font-bold text-[#0F172A] mb-3">The challenge</h2>
                <p className="text-slate-600 leading-relaxed">{s.challenge}</p>
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#0F172A] mb-4">What we did</h2>
                <div className="space-y-3">
                  {s.approach.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <blockquote className="card p-6 border-l-4 border-[#2563EB]">
                <p className="text-slate-600 italic leading-relaxed mb-4">&ldquo;{s.quote}&rdquo;</p>
                <footer>
                  <div className="font-semibold text-[#0F172A] text-sm">{s.quoteName}</div>
                  <div className="text-xs text-slate-400">{s.quoteRole}</div>
                </footer>
              </blockquote>

              <div className="card p-6">
                <h3 className="font-bold text-[#0F172A] mb-3 text-sm">Services delivered</h3>
                {[
                  "Managed Cloud Hosting",
                  "Security Management",
                  "Monthly Maintenance",
                  "Performance Optimisation",
                  "24/7 Technical Support",
                ].map((svc) => (
                  <div
                    key={svc}
                    className="flex items-center gap-2 text-sm text-slate-600 py-1.5 border-b border-slate-50 last:border-0"
                  >
                    <Check className="w-3.5 h-3.5 text-[#22C55E] shrink-0" /> {svc}
                  </div>
                ))}
              </div>

              <div className="card p-6 bg-[#0F172A] text-white">
                <p className="text-sm text-slate-400 mb-3">Want results like these?</p>
                <Link href="/contact" className="btn-primary w-full justify-center text-sm">
                  Get free assessment <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
