"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

// ─── Brand ───────────────────────────────────────────────────────────────────

export function BazionMark({ className, size = 34 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden>
      <rect x="2" y="2" width="36" height="36" rx="11" fill="currentColor" className="text-primary" />
      <path
        d="M13 28.5V12h7.1c3.9 0 6.6 2 6.6 5.2 0 2.3-1.4 3.9-3.5 4.5 2.6.5 4.3 2.3 4.3 5 0 3.4-2.8 5.8-7.1 5.8H13Zm4-9.6h2.7c2 0 3.2-1 3.2-2.6 0-1.6-1.2-2.5-3.2-2.5H17v5.1Zm0 3.4v5.7h3c2.1 0 3.4-1.1 3.4-2.9 0-1.8-1.3-2.8-3.4-2.8h-3Z"
        fill="currentColor"
        className="text-primary-foreground"
      />
    </svg>
  );
}

export function BrandLock({ name = "Bazion", tag }: { name?: string; tag?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BazionMark size={30} />
      <span className="bz-display text-xl font-semibold tracking-tight">{name}</span>
      {tag ? <span className="bz-kicker ml-1 hidden sm:inline">{tag}</span> : null}
    </span>
  );
}

// ─── Status pills ───────────────────────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  TRIAL: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  PROVISIONING: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  PAST_DUE: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  SUSPENDED: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  CANCELLED: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  CLOSED: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  MIGRATING: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  DECOMMISSIONED: "bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-400",
  DRAFT: "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400",
  SENT: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  PAID: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  OVERDUE: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  REFUNDED: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  FAILED: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  SUCCESS: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  PROCESSING: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  OPEN: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  IN_PROGRESS: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  PENDING_CLIENT: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  RESOLVED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  NEW: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  CONTACTED: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  QUALIFIED: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  PROPOSAL: "bg-primary/15 text-primary",
  WON: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  LOST: "bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-400",
  PLATFORM_OWNER: "bg-primary/15 text-primary",
  PLATFORM_ADMIN: "bg-primary/15 text-primary",
  PLATFORM_SUPPORT: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  OWNER: "bg-primary/15 text-primary",
  CLIENT: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  VERIFIED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  READ: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  REPLIED: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  ARCHIVED: "bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-400",
  PUBLISHED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  READY: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  VALIDATING: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  CONFIGURING_INSTALLATION: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  BINDING_DOMAIN: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  PROVISIONING_TENANT: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  PROVISIONING_HOSTING: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  VERIFYING: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  COMPENSATED: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
};

export function StatusPill({ status, className }: { status: string | null | undefined; className?: string }) {
  if (!status) return <span className="bz-pill bg-stone-100 text-stone-500">—</span>;
  const style = STATUS_STYLES[status] ?? "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400";
  return <span className={cn("bz-pill", style, className)}>{status.replace(/_/g, " ")}</span>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    P1: "bg-rose-600 text-white",
    P2: "bg-orange-500 text-white",
    P3: "bg-amber-400 text-amber-950",
    P4: "bg-stone-300 text-stone-800",
    CRITICAL: "bg-rose-600 text-white",
    HIGH: "bg-orange-500 text-white",
    MEDIUM: "bg-amber-400 text-amber-950",
    LOW: "bg-stone-300 text-stone-800",
  };
  return <span className={cn("bz-pill", styles[priority] ?? "bg-stone-200 text-stone-700")}>{priority}</span>;
}

// ─── KPI card ────────────────────────────────────────────────────────────────

export function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  trend,
  tone = "default",
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: LucideIcon;
  trend?: number;
  tone?: "default" | "positive" | "warning" | "danger";
}) {
  const toneClasses = {
    default: "text-foreground",
    positive: "text-emerald-600 dark:text-emerald-400",
    warning: "text-amber-600 dark:text-amber-400",
    danger: "text-rose-600 dark:text-rose-400",
  };
  return (
    <Card className="bz-card-hover border shadow-xs">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
            <p className={cn("bz-display mt-1.5 text-2xl font-semibold", toneClasses[tone])}>{value}</p>
            {sub ? <p className="mt-1 text-xs text-muted-foreground">{sub}</p> : null}
          </div>
          {Icon ? (
            <span className="rounded-xl bg-accent p-2.5 text-accent-foreground">
              <Icon size={18} strokeWidth={1.8} />
            </span>
          ) : null}
        </div>
        {trend !== undefined ? (
          <div className="mt-3 flex items-center gap-1 text-xs font-medium">
            {trend >= 0 ? (
              <ArrowUpRight size={14} className="text-emerald-600" />
            ) : (
              <ArrowDownRight size={14} className="text-rose-600" />
            )}
            <span className={trend >= 0 ? "text-emerald-600" : "text-rose-600"}>{Math.abs(trend)}%</span>
            <span className="text-muted-foreground">vs last month</span>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

// ─── Page header (dashboards) ────────────────────────────────────────────────

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="bz-display text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description }: { icon?: LucideIcon; title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-14 text-center">
      {Icon ? <Icon size={26} strokeWidth={1.5} className="mb-3 text-muted-foreground" /> : null}
      <p className="font-medium">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p> : null}
    </div>
  );
}
