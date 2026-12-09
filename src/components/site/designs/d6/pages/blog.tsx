"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — BLOG (legacy app/(public)/blog/page.tsx + blog/[slug]/page.tsx).
// Posts are inline static page data (source behaviour); next/link → D6Link and
// notFound() → an in-page NotFound screen with a D6Link home.
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from "react";
import { ArrowRight, Clock } from "lucide-react";
import { D6Link as Link } from "../router";
import { Breadcrumbs, JsonLd } from "../ui";
import { apiPost } from "@/lib/api-client";

const posts = [
  {
    slug: "why-smes-need-managed-website-services",
    title: "Why SMEs Need Managed Website Services (Not Just Hosting)",
    excerpt:
      "Most small businesses think hosting is the end of website management. Here's why the real work starts after you go live — and how managed services change everything.",
    category: "Managed Services",
    readTime: "6 min read",
    date: "June 5, 2025",
    featured: true,
    published: true,
    tags: ["Managed Services", "SME", "Hosting"],
  },
  {
    slug: "core-web-vitals-guide-2025",
    title: "Core Web Vitals in 2025: What Every Business Website Owner Needs to Know",
    excerpt:
      "Google's page experience signals directly affect your search rankings. We break down LCP, CLS, and INP — and what you can actually do about them.",
    category: "Performance",
    readTime: "8 min read",
    date: "May 28, 2025",
    featured: false,
    published: true,
    tags: ["Performance", "SEO", "Core Web Vitals"],
  },
  {
    slug: "ssl-certificate-management-guide",
    title: "SSL Certificate Management: The Complete Guide for Non-Technical Business Owners",
    excerpt:
      "SSL expiry is one of the most avoidable causes of website downtime. Here's everything you need to know — without the technical jargon.",
    category: "Security",
    readTime: "5 min read",
    date: "May 15, 2025",
    featured: false,
    published: true,
    tags: ["Security", "SSL", "Uptime"],
  },
  {
    slug: "website-maintenance-checklist",
    title: "The 12-Point Monthly Website Maintenance Checklist",
    excerpt:
      "Neglecting monthly maintenance is how websites go from fast and secure to slow and vulnerable. Here's what should happen every single month.",
    category: "Maintenance",
    readTime: "7 min read",
    date: "May 2, 2025",
    featured: false,
    published: false,
    tags: ["Maintenance", "Checklist", "Best Practices"],
  },
  {
    slug: "waf-explained",
    title: "What is a WAF and Why Does Your Website Need One?",
    excerpt:
      "Web Application Firewalls are standard on enterprise sites — yet most SME websites have zero protection. We explain what a WAF does and how we deploy one for every client.",
    category: "Security",
    readTime: "5 min read",
    date: "April 18, 2025",
    featured: false,
    published: false,
    tags: ["Security", "WAF", "Infrastructure"],
  },
  {
    slug: "choosing-managed-web-services-provider",
    title: "7 Questions to Ask Before Choosing a Managed Web Services Provider",
    excerpt:
      "Not all managed services are created equal. These are the questions that separate a genuine managed provider from a basic hosting reseller.",
    category: "Managed Services",
    readTime: "6 min read",
    date: "April 5, 2025",
    featured: false,
    published: false,
    tags: ["Managed Services", "Buying Guide"],
  },
];

const categories = ["All", "Managed Services", "Security", "Performance", "Maintenance"];

export function BlogPage() {
  const [featured, ...rest] = posts;
  const [email, setEmail] = useState("");
  const [subState, setSubState] = useState<"idle" | "busy" | "done">("idle");

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setSubState("busy");
    try {
      await apiPost("/public/newsletter", { email });
      setSubState("done");
      setEmail("");
    } catch {
      setSubState("idle");
    }
  };

  const staticPosts = posts.filter((p) =>
    [
      "why-smes-need-managed-website-services",
      "core-web-vitals-guide-2025",
      "ssl-certificate-management-guide",
    ].includes(p.slug),
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          "@id": "https://bazionweb.com/blog",
          name: "BazionWeb Engineering Blog",
          description:
            "Practical guides on website maintenance, security, performance, and managed web services for business owners in Kenya and worldwide.",
          url: "https://bazionweb.com/blog",
          publisher: {
            "@type": "Organization",
            "@id": "https://bazionweb.com/#organization",
            name: "BazionWeb",
          },
          blogPost: staticPosts.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            description: p.excerpt,
            url: `https://bazionweb.com/blog/${p.slug}`,
            keywords: p.tags.join(", "),
          })),
        }}
      />
      {/* Header */}
      <section className="section bg-[#0F172A] pt-32">
        <div className="container-default">
          <div className="max-w-2xl">
            <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Blog" }]} />
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">
              Blog
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-5">
              Insights on managed web services
            </h1>
            <p className="text-lg text-slate-400">
              Practical guides for business owners who want to stop worrying about their website.
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-[#F8FAFC]">
        <div className="container-default">
          {/* Category filters */}
          <div className="flex flex-wrap gap-2 mb-12">
            {categories.map((c) => (
              <button
                key={c}
                className={
                  c === "All"
                    ? "badge bg-[#2563EB] text-white text-xs px-4 py-1.5"
                    : "badge-slate text-xs px-4 py-1.5 cursor-pointer hover:bg-slate-200 transition-colors"
                }
              >
                {c}
              </button>
            ))}
          </div>

          {/* Featured post */}
          <div className="card-interactive p-8 md:p-10 mb-10 grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3">
              <div className="flex items-center gap-2 mb-4">
                <span className="badge-blue">{featured.category}</span>
                <span className="badge-slate">Featured</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-[#0F172A] mb-3 leading-snug">
                {featured.title}
              </h2>
              <p className="text-slate-500 leading-relaxed mb-6">{featured.excerpt}</p>
              <div className="flex items-center gap-4 text-xs text-slate-400 mb-6">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {featured.readTime}
                </span>
                <span>{featured.date}</span>
              </div>
              <Link href={`/blog/${featured.slug}`} className="btn-primary inline-flex">
                Read article <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="lg:col-span-2 bg-gradient-to-br from-[#0F172A] to-[#1e3a5f] rounded-2xl flex items-center justify-center min-h-[200px]">
              <div className="text-center px-6">
                <div className="text-5xl font-black text-white/10 mb-2">01</div>
                <div className="text-white/40 text-sm">Featured Post</div>
              </div>
            </div>
          </div>

          {/* Post grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.map((post) =>
              post.published ? (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="card-interactive p-6 flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <span
                      className={`badge ${
                        post.category === "Security"
                          ? "badge-red"
                          : post.category === "Performance"
                            ? "badge-yellow"
                            : post.category === "Maintenance"
                              ? "badge-teal"
                              : "badge-blue"
                      }`}
                    >
                      {post.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#0F172A] mb-2 leading-snug group-hover:text-[#2563EB] transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed mb-5 flex-1">{post.excerpt}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {post.readTime}
                    </span>
                    <span>{post.date}</span>
                  </div>
                </Link>
              ) : (
                <div key={post.slug} className="card p-6 flex flex-col opacity-60">
                  <div className="flex items-center gap-2 mb-4">
                    <span
                      className={`badge ${
                        post.category === "Security"
                          ? "badge-red"
                          : post.category === "Performance"
                            ? "badge-yellow"
                            : post.category === "Maintenance"
                              ? "badge-teal"
                              : "badge-blue"
                      }`}
                    >
                      {post.category}
                    </span>
                    <span className="badge-slate text-xs">Coming soon</span>
                  </div>
                  <h3 className="font-bold text-[#0F172A] mb-2 leading-snug">{post.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-5 flex-1">{post.excerpt}</p>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {post.readTime}
                    </span>
                    <span>{post.date}</span>
                  </div>
                </div>
              ),
            )}
          </div>

          {/* CMS note */}
          <p className="text-center text-xs text-slate-400 mt-10">
            Content powered by Strapi CMS — articles managed without code deployments (FR-11)
          </p>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="section-sm bg-[#0F172A]">
        <div className="container-default max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-white mb-3">Get practical web insights monthly</h2>
          <p className="text-slate-400 text-sm mb-6">
            No spam. One email a month with actionable tips for business website owners.
          </p>
          {subState === "done" ? (
            <p className="text-sm font-medium text-[#2DD4BF]" role="status">
              Subscribed — see you in the next issue.
            </p>
          ) : (
            <form className="flex gap-3" onSubmit={subscribe}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                aria-label="Email for newsletter"
                className="input flex-1 bg-white/5 border-white/10 text-white placeholder-slate-500"
              />
              <button type="submit" disabled={subState === "busy"} className="btn-primary shrink-0">
                {subState === "busy" ? "Subscribing…" : "Subscribe"}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

// ─── Blog post (legacy app/(public)/blog/[slug]/page.tsx) ─────────────────────

const postDetails: Record<
  string,
  {
    title: string;
    category: string;
    date: string;
    readTime: string;
    tags: string[];
    excerpt: string;
    content: string;
  }
> = {
  "why-smes-need-managed-website-services": {
    title: "Why SMEs Need Managed Website Services (Not Just Hosting)",
    category: "Managed Services",
    date: "June 5, 2025",
    readTime: "6 min read",
    tags: ["Managed Services", "SME", "Hosting"],
    excerpt:
      "Most small businesses think hosting is the end of website management. Here's why the real work starts after you go live — and how managed services change everything.",
    content: `
When a business owner signs up for a hosting plan, they usually think the hard part is over. The website is live, the invoice is paid, and the domain is pointed at the right server. Job done.

Except it isn't.

## The hosting illusion

Hosting gives you a place for your website to live. It does not maintain it. It does not update your CMS plugins when a critical vulnerability is discovered. It does not monitor your SSL certificate and automatically renew it. It does not scan for malware. It does not answer your support ticket at 8pm on a Friday when your contact form stops working.

Hosting is infrastructure. Infrastructure is a commodity. What growing businesses actually need is *management*.

## What happens after launch

In the first 12 months after a website goes live, a typical SME will need:

**Monthly:** CMS core update, plugin updates, theme updates, security patch review, uptime monitoring check, backup verification, content changes (team member added, pricing updated, blog post published).

**Quarterly:** Performance review, broken link audit, form testing, mobile render check, Google Search Console review.

**Ad-hoc:** Something breaks. A plugin conflict. An SSL expiry. A DDoS spike. A hacked contact form. A Google Core Update that tanked the rankings.

None of this comes with hosting. All of it requires a human being with technical skills, time, and accountability.

## The multi-vendor trap

Most SMEs solve this by hiring:

- A web developer (freelance, Upwork, or agency) for build work
- A hosting provider (cPanel, WP Engine, or a cloud VPS) for infrastructure
- Nobody for ongoing maintenance — hoping nothing breaks

When something breaks, the web developer blames the host. The host says it's a code problem. The business owner is stuck in the middle with a broken website and no clear owner.

## What managed services actually means

A managed web services provider takes full ownership of the lifecycle:

1. **Build** the website to a defined standard
2. **Host** it on reliable, monitored infrastructure
3. **Maintain** it with regular updates and content changes
4. **Secure** it proactively before threats become incidents
5. **Optimise** it for performance continuously
6. **Support** it with SLA-backed response times

One provider. One invoice. One throat to grab if anything goes wrong.

## Is it more expensive?

On a line-item comparison, yes — managed services cost more than raw hosting.

But the real question is: what does it cost when something breaks and nobody owns it?

A site down for 4 hours during a product launch. A hacked website that Google blacklists. An SSL expiry that Chrome marks as "Not Secure" for three days. These are real costs — in lost revenue, in reputation, in the time you spend chasing vendors instead of running your business.

Managed services aren't an upgrade. They're the actual product.
    `.trim(),
  },
  "core-web-vitals-guide-2025": {
    title: "Core Web Vitals in 2025: What Every Business Website Owner Needs to Know",
    category: "Performance",
    date: "May 28, 2025",
    readTime: "8 min read",
    tags: ["Performance", "SEO", "Core Web Vitals"],
    excerpt:
      "Google's page experience signals directly affect your search rankings. We break down LCP, CLS, and INP — and what you can actually do about them.",
    content: `
Google's Core Web Vitals have been a ranking signal since 2021. In 2025, they're more important than ever — and more businesses are still failing them than you'd expect.

## What are Core Web Vitals?

Core Web Vitals are three metrics Google uses to measure the real-world experience of your website:

**LCP — Largest Contentful Paint** measures how long it takes for the main content of a page to load. Good: under 2.5 seconds. Poor: over 4 seconds.

**INP — Interaction to Next Paint** (replaced FID in 2024) measures how quickly your page responds to user interaction. Good: under 200ms. Poor: over 500ms.

**CLS — Cumulative Layout Shift** measures visual stability — how much the page "jumps" as it loads. Good: under 0.1. Poor: over 0.25.

## Why they matter beyond rankings

Core Web Vitals aren't just an SEO signal. They directly affect:

- **Conversion rates**: A 1-second improvement in page load time increases mobile conversions by 27% (Google, 2023)
- **Bounce rates**: 53% of mobile users abandon a site that takes more than 3 seconds to load
- **Ad performance**: Google Ads Quality Score is partly based on landing page experience, which includes page speed

## How to diagnose your site

Three free tools give you the full picture:

1. **Google Search Console** → Core Web Vitals report (real-user data from Chrome users)
2. **PageSpeed Insights** → Field data + lab data for any URL
3. **Lighthouse** (in Chrome DevTools) → Detailed technical audit

The most important distinction: *field data* (real users) vs *lab data* (simulated). Field data is what Google uses for rankings. Lab data tells you where to fix things.

## The most common culprits

**For LCP:** Large images not properly sized or formatted. No lazy loading. Render-blocking CSS/JS. Slow server response. Missing CDN.

**For INP:** Heavy JavaScript executing on the main thread. Long tasks blocking input response. Too many third-party scripts (analytics, chat widgets, social embeds).

**For CLS:** Images without explicit width/height attributes. Late-loading web fonts causing text shifts. Dynamically injected content (banners, ads) above the fold.

## What actually moves the needle

After auditing dozens of business websites, the highest-ROI fixes are almost always:

1. Convert images to WebP/AVIF and add explicit dimensions
2. Add proper cache headers and a CDN in front of your server
3. Move non-critical JavaScript to load after the main thread is free
4. Self-host your Google Fonts (or use font-display: optional)
5. Set aspect-ratio on all media elements to prevent layout shifts

None of these require a full rebuild. They require someone who knows what they're doing to implement them correctly.
    `.trim(),
  },
  "ssl-certificate-management-guide": {
    title: "SSL Certificate Management: The Complete Guide for Non-Technical Business Owners",
    category: "Security",
    date: "May 15, 2025",
    readTime: "5 min read",
    tags: ["Security", "SSL", "HTTPS"],
    excerpt:
      "SSL expiry is one of the most avoidable causes of website downtime. Here's everything you need to know — without the technical jargon.",
    content: `
Every day, thousands of business websites go dark or display terrifying browser security warnings because of a single overlooked detail: an expired SSL certificate.

When your SSL expires, modern browsers like Google Chrome and Safari don't gently suggest that something might be wrong. They present full-screen, red warnings saying **"Your connection is not private"** or **"Potential Security Risk Ahead"**. For an e-commerce store or corporate brand, this instantly destroys conversion and trust.

## What is an SSL Certificate?

SSL (Secure Sockets Layer), now technically TLS, is a cryptographic protocol that creates an encrypted link between a visitor's web browser and your website's server.

It ensures that sensitive information — credit card details, passwords, contact forms, and client enquiries — cannot be intercepted by eavesdroppers on public Wi-Fi or compromised networks.

## Why Certificates Expire

Certificates are deliberately given short lifespans (currently 90 days for Let's Encrypt certificates, and typically 1 year for commercial paid certificates) to ensure that cryptographic keys are rotated regularly and rogue certificates can be revoked.

The problem isn't the lifespan; it's **manual management**. When businesses rely on someone remembering a calendar reminder 12 months down the road, failure is practically guaranteed.

## How to Guarantee Zero SSL Downtime

To ensure your website never drops its HTTPS lock icon:

1. **Automate Certificate Issuance**: Use ACME protocol bots (such as Let's Encrypt with Certbot or cloud providers) that automatically request and renew certificates 30 days before expiration.
2. **Dual-Layer CDN Termination**: Employing Cloudflare Universal SSL in front of your origin server provides seamless SSL termination with zero manual certificate swapping.
3. **Continuous 24/7 Certificate Telemetry**: Automated monitoring tools should check certificate expiration dates every 24 hours and trigger alerts if a renewal hasn't registered 14 days prior to expiration.
4. **Enforce Strict Transport Security (HSTS)**: Configure HTTP Strict Transport Security headers so browsers never attempt an insecure connection.

## Complete Peace of Mind

At BazionWeb, SSL management is never an optional extra or manual task. Every client site under our care is provisioned with automated renewal, redundant SSL termination, and proactive uptime alerts.
    `.trim(),
  },
};

/** Simple markdown-to-HTML: converts ## headings and **bold** (legacy renderer). */
function renderPostHtml(content: string): string {
  return content
    .replace(/^## (.+)$/gm, '<h2 class="text-2xl font-bold text-[#0F172A] mt-10 mb-4">$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-[#0F172A]">$1</strong>')
    .split("\n\n")
    .map((para) =>
      para.startsWith("<h2") || para.startsWith("<ul") || para.startsWith("<ol")
        ? para
        : `<p class="text-slate-600 leading-relaxed mb-5">${para}</p>`,
    )
    .join("\n");
}

export function BlogPostPage({ slug }: { slug: string }) {
  const post = postDetails[slug];

  if (!post) {
    return (
      <section className="min-h-screen bg-[#0F172A] flex items-center justify-center px-4 pt-20">
        <div className="text-center max-w-lg">
          <div className="text-8xl font-black text-white/10 mb-2 leading-none">404</div>
          <h1 className="text-2xl font-bold text-white mb-3">Article not found</h1>
          <p className="text-slate-400 mb-10 leading-relaxed">
            This article doesn&apos;t exist — or has been moved. Let&apos;s get you back somewhere useful.
          </p>
          <Link href="/" className="btn-primary px-6 py-3">
            Back to home
          </Link>
        </div>
      </section>
    );
  }

  const html = renderPostHtml(post.content);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          image: "https://bazionweb.com/og-image.png",
          datePublished: new Date(post.date).toISOString(),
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
          mainEntityOfPage: `https://bazionweb.com/blog/${slug}`,
          keywords: post.tags.join(", "),
        }}
      />
      <section className="bg-[#0F172A] pt-32 pb-16">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }, { name: post.title }]} />
          <span
            className={`badge mb-4 ${
              post.category === "Security"
                ? "badge-red"
                : post.category === "Performance"
                  ? "badge-yellow"
                  : "badge-blue"
            }`}
          >
            {post.category}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-5 leading-snug">{post.title}</h1>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {post.readTime}
            </span>
            <span>{post.date}</span>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container-default max-w-3xl">
          <p className="text-lg text-slate-500 leading-relaxed mb-10 border-l-4 border-[#2563EB] pl-5">
            {post.excerpt}
          </p>
          <div dangerouslySetInnerHTML={{ __html: html }} />

          <div className="mt-12 pt-8 border-t border-slate-100">
            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map((t) => (
                <span key={t} className="badge-slate text-xs">
                  {t}
                </span>
              ))}
            </div>
            <div className="card p-6 flex flex-col sm:flex-row gap-4 items-start">
              <div className="flex-1">
                <p className="font-bold text-[#0F172A] mb-1">Need help with this?</p>
                <p className="text-sm text-slate-500">
                  BazionWeb handles all of this for managed clients — from performance audits to monthly maintenance.
                  Get a free assessment.
                </p>
              </div>
              <Link href="/contact" className="btn-primary shrink-0">
                Free assessment <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
