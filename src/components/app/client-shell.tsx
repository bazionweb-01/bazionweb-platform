"use client";

import { useEffect } from "react";
import { useHashRoute, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BrandLock } from "@/components/shared/bits";
import {
  OverviewView, BillingView, ProjectsView, HostingView,
} from "@/components/app/client-views";
import {
  SupportView, SiteView, TeamView, VaultView, AccountView,
} from "@/components/app/client-views-2";
import {
  LayoutDashboard, CreditCard, FolderKanban, ServerCog, LifeBuoy, Globe2,
  Users, KeyRound, UserCog, LogOut, Bell, Building2, ChevronDown, ShieldAlert, Check,
} from "lucide-react";
import { timeAgo } from "@/lib/api-client";

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "hosting", label: "Hosting", icon: ServerCog },
  { id: "support", label: "Support", icon: LifeBuoy },
  { id: "site", label: "My Site", icon: Globe2 },
  { id: "team", label: "Team", icon: Users },
  { id: "vault", label: "Vault", icon: KeyRound },
  { id: "account", label: "Account", icon: UserCog },
];

export function ClientApp() {
  const route = useHashRoute();
  const { user, memberships, notifications, logout, refresh, loading } = useSession();

  useEffect(() => {
    if (!loading && !user) window.location.hash = "#/login";
  }, [loading, user]);

  // clients only (platform staff landing here are redirected to admin)
  useEffect(() => {
    if (!loading && user && user.role !== "CLIENT") window.location.hash = "#/admin";
  }, [loading, user]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <BrandLock />
          <p className="text-sm">Loading your workspace…</p>
        </div>
      </div>
    );
  }

  const current = route.replace("#/app", "").replace(/^\//, "") || "overview";
  const active = memberships.find((m) => m.tenantId === (window.localStorage.getItem("bz_tenant") ?? memberships[0]?.tenantId)) ?? memberships[0];

  const setTenant = (tenantId: string) => {
    window.localStorage.setItem("bz_tenant", tenantId);
    refresh();
  };
  const View =
    current === "billing" ? BillingView :
    current === "projects" ? ProjectsView :
    current === "hosting" ? HostingView :
    current === "support" ? SupportView :
    current === "site" ? SiteView :
    current === "team" ? TeamView :
    current === "vault" ? VaultView :
    current === "account" ? AccountView :
    OverviewView;

  const navLabel = NAV.find((n) => n.id === current)?.label ?? "Overview";

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-sidebar lg:flex">
        <div className="flex h-16 items-center border-b px-5">
          <a href="#/"><BrandLock /></a>
        </div>

        {/* Workspace switcher */}
        <div className="border-b p-3">
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex w-full items-center gap-2.5 rounded-xl border bg-card px-3 py-2.5 text-left transition-colors hover:border-primary/40">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-xs font-bold text-accent-foreground">
                  {active?.tenant.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{active?.tenant.name}</span>
                  <span className="block text-[11px] text-muted-foreground">{active?.role} · {active?.tenant.planTier ?? ""}</span>
                </span>
                <ChevronDown size={14} className="shrink-0 text-muted-foreground" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-64 p-2">
              <p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Your workspaces</p>
              {memberships.map((m) => (
                <button
                  key={m.tenantId}
                  onClick={() => setTenant(m.tenantId)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-secondary",
                    m.tenantId === active?.tenantId && "bg-accent"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-secondary text-[10px] font-bold">
                      {m.tenant.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="truncate">{m.tenant.name}</span>
                  </span>
                  {m.tenantId === active?.tenantId ? <Check size={14} className="text-primary" /> : null}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>

        <nav className="bz-scroll flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Client navigation">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#/app/${item.id}`}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                current === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon size={17} strokeWidth={1.8} />
              {item.label}
            </a>
          ))}
        </nav>

        <div className="border-t p-3">
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
            <Avatar className="h-9 w-9 border">
              <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                {user.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => logout()} aria-label="Sign out">
              <LogOut size={15} />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <span className="lg:hidden"><BrandLock /></span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{active?.tenant.name}</p>
              <h2 className="bz-display text-lg font-semibold leading-tight">{navLabel}</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="icon" className="relative rounded-full" aria-label="Notifications">
                  <Bell size={16} />
                  {notifications.some((n) => !n.read) ? (
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-primary" />
                  ) : null}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-2">
                <p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Notifications</p>
                <div className="bz-scroll max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-2 py-6 text-center text-sm text-muted-foreground">You&apos;re all caught up.</p>
                  ) : (
                    notifications.map((n) => (
                      <a
                        key={n.id}
                        href={n.actionUrl ?? "#/app"}
                        className={cn("block rounded-lg px-2.5 py-2.5 hover:bg-secondary", !n.read && "bg-accent/40")}
                      >
                        <p className="text-sm font-medium leading-snug">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.message}</p>
                        <p className="mt-1 text-[11px] text-muted-foreground/70">{timeAgo(n.createdAt)}</p>
                      </a>
                    ))
                  )}
                </div>
              </PopoverContent>
            </Popover>
            <Button asChild size="sm" className="hidden rounded-full sm:inline-flex" variant="outline">
              <a href="#/app/support">Get help</a>
            </Button>
          </div>
        </header>

        {/* Sandbox banner */}
        {user.sandbox ? <SandboxBanner /> : null}
        {active?.tenant.maintenanceMode && !user.sandbox ? (
          <div className="border-b bg-amber-50 px-4 py-2.5 text-sm text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
            <span className="inline-flex items-center gap-2">
              <Building2 size={14} /> This workspace is in maintenance mode — visitors see a maintenance notice.
            </span>
          </div>
        ) : null}

        {/* Mobile nav */}
        <nav className="bz-scroll flex gap-1 overflow-x-auto border-b bg-sidebar px-3 py-2 lg:hidden" aria-label="Client navigation mobile">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#/app/${item.id}`}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium",
                current === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
              )}
            >
              <item.icon size={15} strokeWidth={1.9} />
              {item.label}
            </a>
          ))}
        </nav>

        <main className="bz-scroll flex-1 overflow-y-auto">
          {/* Keyed by the selected workspace so switching tenants remounts the
              view and refetches every resource with the new x-tenant-id
              selector (verified server-side per request). */}
          <View key={active?.tenantId ?? "workspace"} />
        </main>
      </div>
    </div>
  );
}

function SandboxBanner() {
  const { user, exitSandbox } = useSession();
  return (
    <div className="bz-sandbox flex flex-wrap items-center justify-between gap-3 border-b border-primary/40 bg-primary/10 px-4 py-2.5 sm:px-6">
      <div className="flex items-center gap-2.5 text-sm">
        <ShieldAlert size={16} className="text-primary" />
        <span>
          <span className="font-semibold">Read-only sandbox</span> — you are viewing as{" "}
          <span className="font-medium">{user?.name}</span>. Audited by{" "}
          <span className="font-medium">{user?.impersonatedBy}</span>.
        </span>
      </div>
      <Button size="sm" variant="outline" className="rounded-full" onClick={() => exitSandbox()}>
        Exit sandbox
      </Button>
    </div>
  );
}
