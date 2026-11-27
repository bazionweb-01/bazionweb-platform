"use client";

import { useEffect } from "react";
import { useHashRoute, useSession } from "@/lib/store";
import { PublicShell } from "@/components/site/site-shell";
import { Home } from "@/components/site/home";
import { Pricing } from "@/components/site/pricing";
import { Solutions } from "@/components/site/solutions";
import { About } from "@/components/site/about";
import { Contact } from "@/components/site/contact";
import { Login, Register } from "@/components/site/auth-views";
import { ClientApp } from "@/components/app/client-shell";
import { AdminApp } from "@/components/admin/admin-shell";

export default function Page() {
  const route = useHashRoute();
  const { refresh, loading, user } = useSession();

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

  // Public site
  let view = <Home />;
  if (route === "#/pricing") view = <Pricing />;
  else if (route === "#/solutions") view = <Solutions />;
  else if (route === "#/about") view = <About />;
  else if (route === "#/contact") view = <Contact />;

  return (
    <PublicShell>
      <div key={route} className="bz-rise">
        {view}
      </div>
    </PublicShell>
  );
}
