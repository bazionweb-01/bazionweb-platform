"use client";

import { useEffect } from "react";
import { useHashRoute, useSession } from "@/lib/store";
import { PublicShell } from "@/components/site/site-shell";
import { Login, Register } from "@/components/site/auth-views";
import { ClientApp } from "@/components/app/client-shell";
import { AdminApp } from "@/components/admin/admin-shell";
import { DesignSwitcher, useDesign } from "@/components/site/design-switcher";
import { WizardHost, useWizard } from "@/components/site/wizard-v2";
import AtelierDesign from "@/components/site/designs/d1-atelier";
import AuroraDesign from "@/components/site/designs/d2-aurora";
import MeridianDesign from "@/components/site/designs/d3-meridian";
import PulseDesign from "@/components/site/designs/d4-pulse";
import TerminalDesign from "@/components/site/designs/d5-terminal";
import D6Legacy from "@/components/site/designs/d6";
import { navigateD6 } from "@/components/site/designs/d6/router";

const DESIGNS = [AtelierDesign, AuroraDesign, MeridianDesign, PulseDesign, TerminalDesign, D6Legacy];

// Old hash routes now alias to in-page sections of the current design — or, for
// the multi-page design 6 (bazionweb.com clone), to the matching page.
const SECTION_ALIASES: Record<string, string> = {
  "#/pricing": "pricing",
  "#/solutions": "services",
  "#/about": "about",
  "#/contact": "contact",
};

// Design 6 is a multi-page site: aliases become internal page routes.
const D6_ALIAS_ROUTES: Record<string, string> = {
  pricing: "/pricing",
  services: "/services",
  about: "/about",
  contact: "/contact",
};

export default function Page() {
  const route = useHashRoute();
  const { refresh, loading, user } = useSession();
  const designId = useDesign((s) => s.id);
  const wizardOpen = useWizard((s) => s.open);
  const Design = DESIGNS[designId - 1] ?? DESIGNS[0];

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Route guards
  useEffect(() => {
    if (loading) return;
    const isClientArea = route.startsWith("#/app");
    const isAdminArea = route.startsWith("#/admin");
    if ((isClientArea || isAdminArea) && !user) {
      window.location.hash = "#/login";
    }
  }, [route, loading, user]);

  // Old hash routes scroll to the matching section of the active design;
  // design 6 navigates to the matching page instead of scrolling.
  useEffect(() => {
    const target = SECTION_ALIASES[route];
    if (!target) return;
    if (designId === 6) {
      navigateD6(D6_ALIAS_ROUTES[target] ?? "/");
      return;
    }
    const t = setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => clearTimeout(t);
  }, [route, designId]);

  // Dashboards
  if (route.startsWith("#/app")) {
    return <ClientApp />;
  }
  if (route.startsWith("#/admin")) {
    return <AdminApp />;
  }

  // Auth pages (bare, no site chrome)
  if (route === "#/login") {
    return (
      <PublicShell bare>
        <Login />
      </PublicShell>
    );
  }
  if (route === "#/register") {
    return (
      <PublicShell bare>
        <Register />
      </PublicShell>
    );
  }

  // Public site — one of the five designs, with the shared wizard + switcher
  return (
    <>
      <Design />
      <WizardHost />
      {!wizardOpen && <DesignSwitcher />}
    </>
  );
}
