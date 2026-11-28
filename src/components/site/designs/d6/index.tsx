"use client";

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN 6 — "LEGACY" · the bazionweb.com public-site clone.
// Root composition: d6 theme scope + fonts, fixed navbar, hash-driven page
// router, footer, back-to-top, floating WhatsApp chat and cookie banner.
// Registered as design 6 in the platform design switcher (see src/app/page.tsx).
// ─────────────────────────────────────────────────────────────────────────────

import React, { useEffect } from "react";
import { useWizard } from "@/components/site/wizard-v2";
import { d6Inter, d6Outfit } from "../fonts";
import "./theme.css";
import { D6ScrollManager, useD6Path, navigateD6 } from "./router";
import { D6Navbar, D6Footer } from "./shell";
import { BackToTop, WhatsAppFloatingChat, CookieBanner } from "./ui";
import { HomePage } from "./pages/home";
import { PricingPage } from "./pages/pricing";
import { ServicesPage, ServiceDetailPage } from "./pages/services";
import { SolutionsPage, SolutionDetailPage } from "./pages/solutions";
import { AboutPage } from "./pages/about";
import { ProcessPage } from "./pages/process";
import { ContactPage } from "./pages/contact";
import { FaqPage } from "./pages/faq";
import { StorePage } from "./pages/store";
import { BlogPage, BlogPostPage } from "./pages/blog";
import { CaseStudiesPage, CaseStudyPage } from "./pages/cases";
import { CareersPage } from "./pages/careers";
import { LegalPage } from "./pages/legal";
import { NotFoundPage } from "./pages/not-found";

/** Removed legacy flows: every entry redirects home and opens the platform wizard. */
const WIZARD_REDIRECTS = new Set([
  "/quote",
  "/cart",
  "/checkout",
  "/verify",
  "/checkout/verify",
]);

function D6PageRouter() {
  const path = useD6Path();
  const openWizard = useWizard((s) => s.openWizard);

  // Legacy provisioning flows no longer exist as pages — route home + open the wizard.
  useEffect(() => {
    if (WIZARD_REDIRECTS.has(path)) {
      navigateD6("/");
      openWizard();
    }
  }, [path, openWizard]);

  const segments = path.split("/").filter(Boolean);

  if (path === "/" || WIZARD_REDIRECTS.has(path)) {
    return <HomePage />;
  }

  if (path === "/pricing") return <PricingPage />;
  if (path === "/services") return <ServicesPage />;
  if (segments[0] === "services" && segments[1]) {
    return <ServiceDetailPage slug={segments.slice(1).join("/")} />;
  }
  if (path === "/solutions") return <SolutionsPage />;
  if (segments[0] === "solutions" && segments[1]) {
    return <SolutionDetailPage slug={segments.slice(1).join("/")} />;
  }
  if (path === "/about") return <AboutPage />;
  if (path === "/process") return <ProcessPage />;
  if (path === "/contact") return <ContactPage />;
  if (path === "/faq") return <FaqPage />;
  if (path === "/store") return <StorePage />;
  if (path === "/blog") return <BlogPage />;
  if (segments[0] === "blog" && segments[1]) {
    return <BlogPostPage slug={segments.slice(1).join("/")} />;
  }
  if (path === "/case-studies") return <CaseStudiesPage />;
  if (segments[0] === "case-studies" && segments[1]) {
    return <CaseStudyPage slug={segments.slice(1).join("/")} />;
  }
  if (path === "/careers") return <CareersPage />;
  if (segments[0] === "legal" && segments[1]) {
    return <LegalPage slug={segments[1]} />;
  }

  return <NotFoundPage />;
}

export default function D6Legacy() {
  return (
    <div className={`d6-scope ${d6Inter.variable} ${d6Outfit.variable}`}>
      <D6Navbar />
      {/* Legacy public layout: <main> carries no padding — every page adds its
          own top padding (e.g. hero `pt-32`) to clear the fixed h-20 header. */}
      <main>
        <D6PageRouter />
        <D6ScrollManager />
      </main>
      <D6Footer />
      <BackToTop />
      <WhatsAppFloatingChat source="floating_widget" className="bottom-6 left-6 right-auto" />
      <CookieBanner />
    </div>
  );
}
