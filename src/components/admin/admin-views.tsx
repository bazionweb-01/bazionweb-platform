"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { toast } from "sonner";
import { apiPost, fmtDate, fmtMoney, timeAgo } from "@/lib/api-client";
import { KpiCard, PageHeader, StatusPill, EmptyState } from "@/components/shared/bits";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  TrendingUp, Building2, Target, Wallet, AlertTriangle, ChevronRight, Search, Loader2,
  ExternalLink, ShieldAlert, Ban, PlayCircle, RotateCcw, Globe, RefreshCcw, Users, UserX, FolderKanban,
} from "lucide-react";
import { cn } from "@/lib/utils";

async function handleErr(err: unknown) {
  const message = err instanceof Error ? err.message : "Something went wrong.";
  toast.error(message);
}

export function useAdminResource<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const refetch = () => {
    fetch(`/api/v1${path}`)
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok || body.ok === false) throw new Error(body.message ?? "Failed");
        return body as T;
      })
      .then((body) => setData(body))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    refetch();
  }, [path]);
  return { data, loading, refetch };
}

export async function adminPost<T = unknown>(path: string, body: unknown): Promise<T | null> {
  try {
    const res = await fetch(`/api/v1${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok || json.ok === false) throw new Error(json.message ?? "Request failed");
    return json as T;
  } catch (e) {
    await handleErr(e);
    return null;
  }
}

export function AdminLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <RefreshCcw size={20} className="animate-spin" />
        <p className="text-sm">Loading…</p>
      </div>
    </div>
  );
}

// ─── Overview ────────────────────────────────────────────────────────────────

type OverviewData = {
  kpis: {
    activeTenants: number; totalTenants: number; mrr: number; arr: number; collected: number;
    outstanding: number; overdueCount: number; openTickets: number; newLeads: number; pastDue: number; churned: number; churnRate: number;
  };
  charts: {
    revenue: { month: string; revenue: number; invoices: number }[];
    growth: { month: string; tenants: number }[];
    subscriptionStatus: { status: string; count: number }[];
  };
  alerts: { id: string; severity: string; title: string; description: string }[];
  audit: { id: string; actorName: string; action: string; description: string; createdAt: string; tenant: { name: string } | null }[];
  provisioning: { id: string; offerCode: string; externalOrder: string; status: string; updatedAt: string }[];
};

export function AdminOverview() {
  const { data, loading } = useAdminResource<OverviewData>("/admin/overview");

  if (loading || !data) return <AdminLoading />;
  const k = data.kpis;
  const pieColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">
      <PageHeader title="Platform overview" description="Revenue, tenants and system health at a glance." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="MRR (KES)" value={fmtMoney(k.mrr)} sub={`ARR ${fmtMoney(k.arr)}`} icon={TrendingUp} tone="positive" />
        <KpiCard label="Active tenants" value={`${k.activeTenants}/${k.totalTenants}`} sub="on shared-RLS isolation" icon={Building2} />
        <KpiCard label="Outstanding" value={fmtMoney(k.outstanding)} sub={`${k.overdueCount} overdue · ${k.pastDue} past due`} icon={Wallet} tone={k.outstanding > 0 ? "warning" : "positive"} />
        <KpiCard label="Open tickets" value={k.openTickets} sub={`${k.newLeads} new leads waiting`} icon={Target} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="border shadow-xs lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Revenue collected — 12 months</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.charts.revenue} margin={{ left: -8, right: 8, top: 6 }}>
                  <defs>
                    <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)", fontSize: 12 }}
                    formatter={(v: number) => [fmtMoney(v), "Collected"]}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="var(--chart-1)" strokeWidth={2.2} fill="url(#revFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-xs lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Subscriptions by status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.charts.subscriptionStatus.filter((s) => s.count > 0)}
                    dataKey="count"
                    nameKey="status"
                    innerRadius="58%"
                    outerRadius="82%"
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {data.charts.subscriptionStatus.filter((s) => s.count > 0).map((_, i) => (
                      <Cell key={i} fill={pieColors[i % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)", fontSize: 12 }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={(v: string) => <span style={{ fontSize: 11 }}>{v.replace(/_/g, " ")}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="border shadow-xs lg:col-span-2">
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><AlertTriangle size={16} className="text-primary" /> Health alerts</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {data.alerts.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                All clear — no anomalies detected.
              </div>
            ) : (
              data.alerts.map((a) => (
                <div
                  key={a.id}
                  className={cn(
                    "rounded-xl border p-4",
                    a.severity === "CRITICAL" ? "border-rose-300 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40"
                      : a.severity === "WARNING" ? "border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40"
                      : "border-border bg-card"
                  )}
                >
                  <p className="text-sm font-semibold">{a.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{a.description}</p>
                </div>
              ))
            )}
            <Button asChild variant="outline" size="sm" className="w-full rounded-full">
              <a href="#/admin/troubleshooting">Open troubleshooting suite</a>
            </Button>
          </CardContent>
        </Card>

        <Card className="border shadow-xs lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Tenant growth</CardTitle>
            <Badge variant="secondary" className="rounded-full">churn {k.churnRate}%</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.growth} margin={{ left: -22, right: 8, top: 6 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)", fontSize: 12 }} />
                  <Bar dataKey="tenants" name="Tenants" fill="var(--chart-2)" radius={[6, 6, 0, 0]} maxBarSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Recent audit activity</CardTitle>
          <Button asChild variant="ghost" size="sm" className="rounded-full text-primary">
            <a href="#/admin/audit">Full log <ChevronRight size={14} /></a>
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="pr-6 text-right">When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.audit.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="pl-6 font-medium">{a.actorName}</TableCell>
                  <TableCell><Badge variant="secondary" className="rounded-full font-mono text-[11px]">{a.action}</Badge></TableCell>
                  <TableCell className="max-w-sm truncate text-muted-foreground">
                    {a.tenant ? <span className="font-medium text-foreground">{a.tenant.name} · </span> : null}
                    {a.description}
                  </TableCell>
                  <TableCell className="pr-6 text-right text-muted-foreground">{timeAgo(a.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Tenants ─────────────────────────────────────────────────────────────────

type TenantRow = {
  id: string; slug: string; name: string; type: string; status: string; planTier: string;
  ownerName: string; contactEmail: string; country: string; maintenanceMode: boolean; createdAt: string;
  members: { id: string; role: string; user: { name: string; email: string; lastLoginAt: string | null } }[];
  domains: { id: string; hostname: string; verified: boolean; status: string; verificationToken: string | null }[];
  entitlements: { id: string; moduleId: string; enabled: boolean }[];
  subscription: { id: string; status: string; amount: number; renewalDate: string; plan: { name: string } } | null;
  recentInvoices: { id: string; number: string; amount: number; status: string; dueDate: string }[];
  counts: { projects: number; tickets: number; hosting: number; mediaAssets: number };
};

type TenantsData = {
  tenants: TenantRow[];
  modules: { id: string; name: string; description: string; required: boolean; tenantAssignable: boolean; defaultEnabled: boolean; group: string }[];
};

export function AdminTenants() {
  const { data, loading, refetch } = useAdminResource<TenantsData>("/admin/tenants");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (loading || !data) return <AdminLoading />;

  const selected = selectedId ? data.tenants.find((t) => t.id === selectedId) ?? null : null;

  const filtered = data.tenants.filter((t) => {
    const q = search.toLowerCase();
    const matchQ = !q || t.name.toLowerCase().includes(q) || t.slug.includes(q) || t.contactEmail.toLowerCase().includes(q) || t.ownerName.toLowerCase().includes(q);
    const matchS = statusFilter === "ALL" || t.status === statusFilter;
    return matchQ && matchS;
  });

  const act = async (body: Record<string, unknown>) => {
    const res = await adminPost("/admin/tenants/action", body);
    if (res) {
      refetch();
    }
  };

  const openSandbox = async (tenantId: string) => {
    const res = await adminPost("/admin/tenants/impersonate", { tenantId });
    if (res) {
      window.location.hash = "#/app";
      window.location.reload();
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader
        title="Tenants"
        description="Every workspace on the platform — lifecycle, entitlements, domains and maintenance."
        actions={
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tenants…" className="h-9 w-52 rounded-full pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 w-36 rounded-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["ALL", "ACTIVE", "PROVISIONING", "SUSPENDED", "CLOSED"].map((s) => (
                  <SelectItem key={s} value={s}>{s === "ALL" ? "All statuses" : s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <Card className="border shadow-xs">
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">Tenant</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Subscription</TableHead>
                <TableHead>Domains</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 text-right">Manage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.id} className="cursor-pointer" onClick={() => setSelectedId(t.id)}>
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-[11px] font-bold text-accent-foreground">
                        {t.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <p className="font-semibold">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.ownerName} · {t.country}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="secondary" className="rounded-full">{t.type}</Badge></TableCell>
                  <TableCell className="text-sm">{t.planTier}</TableCell>
                  <TableCell className="text-sm">
                    {t.subscription ? (
                      <div className="flex flex-col gap-1">
                        <StatusPill status={t.subscription.status} />
                        <span className="text-xs text-muted-foreground">{fmtMoney(t.subscription.amount)}/mo</span>
                      </div>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {t.domains.filter((d) => d.verified).length}/{t.domains.length} verified
                  </TableCell>
                  <TableCell><StatusPill status={t.status} /></TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={(e) => { e.stopPropagation(); setSelectedId(t.id); }}
                    >
                      Open <ChevronRight size={14} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length === 0 ? <div className="p-6"><EmptyState icon={Building2} title="No tenants match" /></div> : null}
        </CardContent>
      </Card>

      <TenantDetailSheet
        tenant={selected}
        modules={data.modules}
        onClose={() => setSelectedId(null)}
        onAction={act}
        onSandbox={openSandbox}
      />
    </div>
  );
}

function TenantDetailSheet({
  tenant, modules, onClose, onAction, onSandbox,
}: {
  tenant: TenantRow | null;
  modules: TenantsData["modules"];
  onClose: () => void;
  onAction: (body: Record<string, unknown>) => Promise<void>;
  onSandbox: (tenantId: string) => Promise<void>;
}) {
  const [addDomain, setAddDomain] = useState("");
  const [busy, setBusy] = useState(false);

  if (!tenant) return null;

  return (
    <Sheet open={!!tenant} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent className="bz-scroll w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-xs font-bold text-accent-foreground">
              {tenant.name.slice(0, 2).toUpperCase()}
            </span>
            {tenant.name}
            <StatusPill status={tenant.status} />
          </SheetTitle>
          <SheetDescription>
            {tenant.slug} · {tenant.type} · owner {tenant.ownerName} · joined {fmtDate(tenant.createdAt)}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-7 pb-10">
          {/* Lifecycle */}
          <section>
            <p className="bz-kicker">Lifecycle</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" className="rounded-full" disabled={tenant.status === "ACTIVE" || busy} onClick={async () => { setBusy(true); await onAction({ action: "set-status", tenantId: tenant.id, status: "ACTIVE" }); setBusy(false); }}>
                <PlayCircle size={14} /> Activate
              </Button>
              <Button size="sm" variant="outline" className="rounded-full" disabled={tenant.status === "SUSPENDED" || busy} onClick={async () => { setBusy(true); await onAction({ action: "set-status", tenantId: tenant.id, status: "SUSPENDED" }); setBusy(false); }}>
                <Ban size={14} /> Suspend
              </Button>
              <Button size="sm" variant="outline" className="rounded-full" disabled={busy} onClick={async () => { setBusy(true); await onAction({ action: "set-status", tenantId: tenant.id, status: "CLOSED" }); setBusy(false); }}>
                Close workspace
              </Button>
              <Button size="sm" variant="outline" className="rounded-full" disabled={busy} onClick={() => onAction({ action: "toggle-maintenance", tenantId: tenant.id })}>
                {tenant.maintenanceMode ? "Disable maintenance" : "Enable maintenance"}
              </Button>
              <Button size="sm" variant="outline" className="rounded-full border-primary/50 text-primary" onClick={() => onSandbox(tenant.id)}>
                <ExternalLink size={14} /> Open read-only sandbox
              </Button>
            </div>
            <p className="mt-2.5 text-xs text-muted-foreground">
              Sandbox opens the client dashboard as {tenant.members[0]?.user.email ?? "the owner"} — read-only, audited, 30-min expiry.
            </p>
          </section>

          {/* Domains */}
          <section>
            <p className="bz-kicker">Domains</p>
            <div className="mt-3 space-y-2">
              {tenant.domains.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <Globe size={13} className="text-muted-foreground" /> {d.hostname}
                    </p>
                    {d.verificationToken && !d.verified ? (
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">TXT @ {d.verificationToken}</p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status={d.verified ? "VERIFIED" : "PENDING"} />
                    {!d.verified ? (
                      <Button size="sm" variant="outline" className="rounded-full" onClick={() => onAction({ action: "verify-domain", tenantId: tenant.id, domainId: d.id })}>
                        Verify
                      </Button>
                    ) : null}
                    {d.status === "ACTIVE" ? (
                      <Button size="sm" variant="ghost" className="rounded-full text-muted-foreground" onClick={() => onAction({ action: "disable-domain", tenantId: tenant.id, domainId: d.id })}>
                        Disable
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Input value={addDomain} onChange={(e) => setAddDomain(e.target.value)} placeholder="client-domain.co.ke" className="h-9" />
              <Button
                size="sm"
                variant="outline"
                className="rounded-full"
                disabled={!addDomain.includes(".")}
                onClick={async () => {
                  await onAction({ action: "add-domain", tenantId: tenant.id, hostname: addDomain.trim().toLowerCase() });
                  setAddDomain("");
                }}
              >
                Add
              </Button>
            </div>
          </section>

          {/* Module entitlements */}
          <section>
            <p className="bz-kicker">Module entitlements</p>
            <div className="mt-3 space-y-2">
              {modules.map((m) => {
                const ent = tenant.entitlements.find((e) => e.moduleId === m.id);
                const enabled = m.required || !!ent?.enabled;
                return (
                  <div key={m.id} className="flex items-center justify-between gap-3 rounded-xl border p-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-medium">
                        {m.name}
                        {m.required ? <Badge variant="secondary" className="rounded-full text-[10px]">required</Badge> : null}
                        {!m.tenantAssignable && !m.required ? <Badge variant="secondary" className="rounded-full text-[10px]">platform</Badge> : null}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{m.description}</p>
                    </div>
                    <Switch
                      checked={enabled}
                      disabled={m.required || !m.tenantAssignable || busy}
                      onCheckedChange={() => onAction({ action: "toggle-entitlement", tenantId: tenant.id, moduleId: m.id })}
                      aria-label={`Toggle ${m.name}`}
                    />
                  </div>
                );
              })}
            </div>
          </section>

          {/* Snapshot */}
          <section>
            <p className="bz-kicker">Workspace snapshot</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[
                { label: "Projects", value: tenant.counts.projects },
                { label: "Tickets", value: tenant.counts.tickets },
                { label: "Hosting deployments", value: tenant.counts.hosting },
                { label: "Media assets", value: tenant.counts.mediaAssets },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border p-3.5">
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="bz-display mt-1 text-xl font-semibold">{s.value}</p>
                </div>
              ))}
            </div>
            {tenant.recentInvoices.length ? (
              <div className="mt-3 space-y-1.5">
                {tenant.recentInvoices.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                    <span className="font-mono text-xs">{inv.number}</span>
                    <span className="flex items-center gap-2">
                      {fmtMoney(inv.amount)}
                      <StatusPill status={inv.status} />
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          {/* Members */}
          <section>
            <p className="bz-kicker">Members</p>
            <div className="mt-3 space-y-2">
              {tenant.members.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-xl border p-3">
                  <div>
                    <p className="text-sm font-semibold">{m.user.name}</p>
                    <p className="text-xs text-muted-foreground">{m.user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status={m.role} />
                    <span className="text-[11px] text-muted-foreground">{m.user.lastLoginAt ? timeAgo(m.user.lastLoginAt) : "never"}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ─── Sales (leads pipeline) ──────────────────────────────────────────────────

type LeadsData = {
  leads: { id: string; name: string; email: string; company: string | null; phone: string | null; country: string; serviceInterest: string; budgetKes: number | null; message: string | null; status: string; createdAt: string }[];
  byStatus: { status: string; count: number }[];
};

const LEAD_STAGES = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST"];

export function AdminSales() {
  const { data, loading, refetch } = useAdminResource<LeadsData>("/admin/leads");
  const [stage, setStage] = useState("ALL");

  if (loading || !data) return <AdminLoading />;

  const leads = stage === "ALL" ? data.leads : data.leads.filter((l) => l.status === stage);
  const pipelineValue = data.leads.filter((l) => !["WON", "LOST"].includes(l.status)).reduce((s, l) => s + (l.budgetKes ?? 0), 0);

  const setLead = async (leadId: string, status: string) => {
    await adminPost("/admin/leads/action", { leadId, status });
    refetch();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader
        title="Sales pipeline"
        description="Enquiries from the public site — from first contact to won."
        actions={
          <div className="flex gap-1.5">
            {LEAD_STAGES.map((s) => (
              <button
                key={s}
                onClick={() => setStage(stage === s ? "ALL" : s)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  stage === s ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40"
                )}
              >
                {s} {data.byStatus.find((b) => b.status === s)?.count ?? 0}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Open pipeline value" value={fmtMoney(pipelineValue)} icon={Target} tone="positive" />
        <KpiCard label="New this week" value={data.leads.filter((l) => Date.now() - new Date(l.createdAt).getTime() < 7 * 86400000).length} icon={TrendingUp} />
        <KpiCard label="Won" value={data.byStatus.find((b) => b.status === "WON")?.count ?? 0} icon={Building2} tone="positive" />
      </div>

      {leads.length === 0 ? (
        <EmptyState icon={Target} title="No leads in this stage" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {leads.map((l) => (
            <Card key={l.id} className="bz-card-hover border shadow-xs">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{l.name}{l.company ? ` · ${l.company}` : ""}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{l.email} · {l.country} · {timeAgo(l.createdAt)}</p>
                  </div>
                  <StatusPill status={l.status} />
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge variant="secondary" className="rounded-full">{l.serviceInterest}</Badge>
                  {l.budgetKes ? <Badge variant="secondary" className="rounded-full">{fmtMoney(l.budgetKes)}</Badge> : null}
                </div>
                {l.message ? <p className="mt-3 rounded-lg bg-muted/50 p-3 text-sm leading-relaxed text-muted-foreground">{l.message}</p> : null}
                <div className="mt-4 flex items-center justify-between border-t pt-3">
                  <p className="text-xs text-muted-foreground">Move to:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {LEAD_STAGES.filter((s) => s !== l.status).map((s) => (
                      <button
                        key={s}
                        onClick={() => setLead(l.id, s)}
                        className="rounded-full border px-2.5 py-1 text-[11px] font-semibold hover:border-primary/50 hover:bg-accent"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Billing ─────────────────────────────────────────────────────────────────

type BillingData = {
  subscriptions: { id: string; status: string; billingCycle: string; amount: number; currency: string; renewalDate: string; dunningAttempts: number; tenant: { id: string; name: string; slug: string; status: string }; plan: { name: string; family: string } }[];
  invoices: { id: string; number: string; amount: number; currency: string; status: string; dueDate: string; paidAt: string | null; tenant: { id: string; name: string } }[];
  payments: { id: string; provider: string; method: string; amount: number; currency: string; status: string; reference: string | null; createdAt: string; tenant: { name: string } | null }[];
};

export function AdminBilling() {
  const { data, loading, refetch } = useAdminResource<BillingData>("/admin/billing");
  const [tab, setTab] = useState("subscriptions");
  const [refund, setRefund] = useState<BillingData["invoices"][number] | null>(null);
  const [reason, setReason] = useState("");

  if (loading || !data) return <AdminLoading />;

  const act = async (body: Record<string, unknown>) => {
    const res = await adminPost("/admin/billing/action", body);
    if (res) refetch();
    return res;
  };

  const mrr = data.subscriptions.filter((s) => ["ACTIVE", "TRIAL"].includes(s.status)).reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader
        title="Billing operations"
        description="Subscriptions, invoices and settlements across every tenant."
        actions={
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="rounded-full">
              <TabsTrigger value="subscriptions" className="rounded-full">Subscriptions</TabsTrigger>
              <TabsTrigger value="invoices" className="rounded-full">Invoices</TabsTrigger>
              <TabsTrigger value="payments" className="rounded-full">Payments</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="MRR (KES)" value={fmtMoney(mrr)} icon={TrendingUp} tone="positive" />
        <KpiCard label="Past due" value={data.subscriptions.filter((s) => s.status === "PAST_DUE").length} icon={Wallet} tone="warning" />
        <KpiCard label="Overdue invoices" value={data.invoices.filter((i) => i.status === "OVERDUE").length} icon={AlertTriangle} tone="danger" />
      </div>

      {tab === "subscriptions" ? (
        <>
          <div className="flex justify-end">
            <Button
              variant="outline"
              className="rounded-full"
              onClick={async () => {
                const res = await act({ action: "run-dunning" });
                if (res) toast.success("Dunning sequence executed.");
              }}
            >
              <RotateCcw size={14} /> Run dunning sequence
            </Button>
          </div>
          <Card className="border shadow-xs">
            <CardContent className="px-0 pb-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Tenant</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Renews</TableHead>
                    <TableHead>Dunning</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-6 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.subscriptions.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="pl-6">
                        <p className="font-semibold">{s.tenant.name}</p>
                        <p className="text-xs text-muted-foreground">{s.billingCycle} · {s.plan.name} {s.plan.family.toLowerCase()}</p>
                      </TableCell>
                      <TableCell className="text-sm">{fmtMoney(s.amount)}/mo</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{fmtDate(s.renewalDate)}</TableCell>
                      <TableCell>
                        {s.dunningAttempts > 0 ? (
                          <Badge variant="secondary" className="rounded-full">{s.dunningAttempts} reminders</Badge>
                        ) : <span className="text-xs text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell><StatusPill status={s.status} /></TableCell>
                      <TableCell className="pr-6">
                        <Select
                          value={s.status}
                          onValueChange={async (v) => {
                            await act({ action: "subscription-status", subscriptionId: s.id, status: v });
                            toast.success(`Subscription set to ${v}.`);
                          }}
                        >
                          <SelectTrigger className="h-8 w-36 rounded-full text-xs"><StatusPill status={s.status} /></SelectTrigger>
                          <SelectContent>
                            {["TRIAL", "ACTIVE", "PAST_DUE", "SUSPENDED", "CANCELLED"].map((st) => (
                              <SelectItem key={st} value={st}>{st}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      ) : null}

      {tab === "invoices" ? (
        <Card className="border shadow-xs">
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">Invoice</TableHead>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.invoices.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="pl-6 font-mono text-xs font-semibold">{inv.number}</TableCell>
                    <TableCell className="text-sm">{inv.tenant.name}</TableCell>
                    <TableCell className="text-sm">{fmtMoney(inv.amount)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{fmtDate(inv.dueDate)}</TableCell>
                    <TableCell><StatusPill status={inv.status} /></TableCell>
                    <TableCell className="pr-6 text-right">
                      {inv.status === "PAID" ? (
                        <Button size="sm" variant="ghost" className="rounded-full text-rose-600" onClick={() => { setRefund(inv); setReason(""); }}>
                          Refund
                        </Button>
                      ) : ["SENT", "OVERDUE"].includes(inv.status) ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={async () => {
                            await act({ action: "invoice-mark-paid", invoiceId: inv.id, note: "Bank transfer confirmed" });
                            toast.success(`${inv.number} settled.`);
                          }}
                        >
                          Mark paid
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      {tab === "payments" ? (
        <Card className="border shadow-xs">
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">Reference</TableHead>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>When</TableHead>
                  <TableHead className="pr-6 text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="pl-6 font-mono text-xs">{p.reference ?? "—"}</TableCell>
                    <TableCell className="text-sm">{p.tenant?.name ?? "—"}</TableCell>
                    <TableCell className="text-sm">
                      {p.method === "MPESA" ? "M-Pesa" : p.method === "CARD" ? "Card" : p.method === "BANK_TRANSFER" ? "Bank" : "Manual"}
                      <span className="ml-1.5 text-xs text-muted-foreground">{p.provider}</span>
                    </TableCell>
                    <TableCell className={cn("text-sm font-semibold", p.amount < 0 && "text-rose-600")}>{fmtMoney(Math.abs(p.amount))}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{fmtDate(p.createdAt)}</TableCell>
                    <TableCell className="pr-6 text-right"><StatusPill status={p.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      <Dialog open={!!refund} onOpenChange={(o) => { if (!o) setRefund(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ShieldAlert size={17} /> Refund {refund?.number}</DialogTitle>
            <DialogDescription>
              {fmtMoney(refund?.amount ?? 0)} to {refund?.tenant.name}. The invoice will be cancelled and a refund payment log recorded.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Refund reason (required, min 4 chars)" />
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setRefund(null)}>Cancel</Button>
            <Button
              variant="destructive"
              className="rounded-full"
              disabled={reason.length < 4}
              onClick={async () => {
                if (!refund) return;
                const res = await act({ action: "invoice-refund", invoiceId: refund.id, reason });
                if (res) {
                  toast.success("Refund processed and logged.");
                  setRefund(null);
                }
              }}
            >
              Process refund
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Users ──────────────────────────────────────────────────────────────────

type UsersData = {
  users: { id: string; name: string; email: string; role: string; lastLoginAt: string | null; createdAt: string; workspaces: { tenant: { name: string; slug: string }; role: string }[]; activeSessions: number }[];
};

export function AdminUsers() {
  const { data, loading, refetch } = useAdminResource<UsersData>("/admin/users");
  const [search, setSearch] = useState("");

  if (loading || !data) return <AdminLoading />;

  const users = data.users.filter((u) => {
    const q = search.toLowerCase();
    return !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const act = async (body: Record<string, unknown>) => {
    const res = await adminPost("/admin/users/action", body);
    if (res) refetch();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader
        title="Users"
        description="Every account on the platform — clients, staff and their sessions."
        actions={
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users…" className="h-9 w-56 rounded-full pl-9" />
          </div>
        }
      />

      <Card className="border shadow-xs">
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">User</TableHead>
                <TableHead>Platform role</TableHead>
                <TableHead>Workspaces</TableHead>
                <TableHead>Sessions</TableHead>
                <TableHead>Last login</TableHead>
                <TableHead className="pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="pl-6">
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </TableCell>
                  <TableCell><StatusPill status={u.role} /></TableCell>
                  <TableCell className="max-w-56">
                    {u.workspaces.length ? (
                      <div className="flex flex-wrap gap-1">
                        {u.workspaces.map((w) => (
                          <Badge key={w.tenant.slug} variant="secondary" className="rounded-full text-[10px] font-normal">
                            {w.tenant.name} · {w.role}
                          </Badge>
                        ))}
                      </div>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-sm">{u.activeSessions}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{u.lastLoginAt ? timeAgo(u.lastLoginAt) : "never"}</TableCell>
                  <TableCell className="pr-6 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="ghost" className="rounded-full text-rose-600" disabled={u.activeSessions === 0} onClick={() => act({ action: "revoke-sessions", userId: u.id })}>
                        <UserX size={13} /> Revoke
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Projects ────────────────────────────────────────────────────────────────

type AdminProjectsData = {
  projects: { id: string; name: string; description: string | null; status: string; completionPct: number; dueDate: string | null; tenant: { name: string; slug: string }; taskCount: number; doneTasks: number }[];
};

export function AdminProjects() {
  const { data, loading } = useAdminResource<AdminProjectsData>("/admin/projects");

  if (loading || !data) return <AdminLoading />;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader title="Delivery" description="Every build across the studio — progress and pacing." />
      <div className="grid gap-4 lg:grid-cols-2">
        {data.projects.map((p) => (
          <Card key={p.id} className="bz-card-hover border shadow-xs">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{p.tenant.name} · due {fmtDate(p.dueDate)}</p>
                </div>
                <StatusPill status={p.status} />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span>{p.doneTasks}/{p.taskCount} tasks</span>
                <span className="bz-display text-sm font-semibold text-foreground">{p.completionPct}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${p.completionPct}%` }} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {data.projects.length === 0 ? <EmptyState icon={FolderKanban} title="No projects yet" /> : null}
    </div>
  );
}
