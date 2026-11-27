"use client";

import { useEffect } from "react";
import { useHashRoute, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BrandLock } from "@/components/shared/bits";
import {
  AdminOverview, AdminTenants, AdminSales, AdminBilling, AdminUsers, AdminProjects,
} from "@/components/admin/admin-views";
import {
  AdminHosting, AdminSupport, AdminTroubleshooting, AdminProvisioning, AdminAudit, AdminSettings,
} from "@/components/admin/admin-views-2";
import {
  LayoutDashboard, Building2, Target, CreditCard, Users, FolderKanban, ServerCog,
  LifeBuoy, Stethoscope, Workflow, ScrollText, Settings, LogOut, Bell, ShieldCheck,
} from "lucide-react";
import { timeAgo } from "@/lib/api-client";

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tenants", label: "Tenants", icon: Building2 },
  { id: "sales", label: "Sales", icon: Target },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "users", label: "Users", icon: Users },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "hosting", label: "Hosting", icon: ServerCog },
  { id: "support", label: "Support", icon: LifeBuoy },
  { id: "troubleshooting", label: "Troubleshooting", icon: Stethoscope },
  { id: "provisioning", label: "Provisioning", icon: Workflow },
  { id: "audit", label: "Audit", icon: ScrollText },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AdminApp() {
  const route = useHashRoute();
  const { user, notifications, logout, refresh, loading } = useSession();

  useEffect(() => {
    if (!loading && !user) window.location.hash = "#/login";
  }, [loading, user]);

  // clients never enter the console
  useEffect(() => {
    if (!loading && user && !["PLATFORM_OWNER", "PLATFORM_ADMIN", "PLATFORM_SUPPORT"].includes(user.role)) {
      window.location.hash = "#/app";
    }
  }, [loading, user]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <BrandLock />
          <p className="text-sm">Authenticating…</p>
        </div>
      </div>
    );
  }

  const current = route.replace("#/admin", "").replace(/^\//, "") || "overview";
  const View =
    current === "tenants" ? AdminTenants :
    current === "sales" ? AdminSales :
    current === "billing" ? AdminBilling :
    current === "users" ? AdminUsers :
    current === "projects" ? AdminProjects :
    current === "hosting" ? AdminHosting :
    current === "support" ? AdminSupport :
    current === "troubleshooting" ? AdminTroubleshooting :
    current === "provisioning" ? AdminProvisioning :
    current === "audit" ? AdminAudit :
    current === "settings" ? AdminSettings :
    AdminOverview;

  const navLabel = NAV.find((n) => n.id === current)?.label ?? "Overview";

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-sidebar lg:flex">
        <div className="flex h-16 items-center border-b px-5">
          <a href="#/" className="flex items-center gap-2">
            <BrandLock />
          </a>
          <span className="bz-kicker ml-auto !text-[10px]">Console</span>
        </div>

        <div className="border-b p-3">
          <div className="flex items-center gap-2.5 rounded-xl bg-card px-3 py-2.5">
            <span className="rounded-lg bg-primary p-1.5 text-primary-foreground"><ShieldCheck size={13} /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="text-[11px] text-muted-foreground">{user.role.replace("PLATFORM_", "Platform ")}</p>
            </div>
          </div>
        </div>

        <nav className="bz-scroll flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Admin navigation">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#/admin/${item.id}`}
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

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <span className="lg:hidden"><BrandLock /></span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Bazion Console</p>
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
                    <p className="px-2 py-6 text-center text-sm text-muted-foreground">Nothing new.</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className={cn("rounded-lg px-2.5 py-2.5", !n.read && "bg-accent/40")}>
                        <p className="text-sm font-medium leading-snug">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.message}</p>
                        <p className="mt-1 text-[11px] text-muted-foreground/70">{timeAgo(n.createdAt)}</p>
                      </div>
                    ))
                  )}
                </div>
              </PopoverContent>
            </Popover>
            <Button asChild size="sm" variant="outline" className="hidden rounded-full sm:inline-flex">
              <a href="#/">View public site</a>
            </Button>
          </div>
        </header>

        <nav className="bz-scroll flex gap-1 overflow-x-auto border-b bg-sidebar px-3 py-2 lg:hidden" aria-label="Admin navigation mobile">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#/admin/${item.id}`}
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
          <View />
        </main>
      </div>
    </div>
  );
}
