"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { fmtDate, fmtMoney, timeAgo } from "@/lib/api-client";
import { KpiCard, PageHeader, StatusPill, PriorityBadge, EmptyState } from "@/components/shared/bits";
import { useAdminResource, adminPost, AdminLoading } from "@/components/admin/admin-views";
import {
  ServerCog, ShieldCheck, HardDrive, Stethoscope, ShieldAlert, Wrench, Zap, Search,
  Workflow, Activity, CheckCircle2, Loader2, RefreshCcw, ChevronRight, ExternalLink, Send, Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Hosting ────────────────────────────────────────────────────────────────

type AdminHostingData = {
  hosting: { id: string; domain: string; server: string; plan: string; status: string; sslExpiry: string | null; diskUsageMb: number; diskQuotaMb: number; tenant: { name: string; slug: string }; backups: { id: string; type: string; status: string; createdAt: string }[] }[];
  provisioning: { id: string; offerCode: string; externalOrder: string; status: string; currentStep: string | null; updatedAt: string }[];
};

export function AdminHosting() {
  const { data, loading, refetch } = useAdminResource<AdminHostingData>("/admin/hosting");
  const [confirm, setConfirm] = useState<{ id: string; domain: string; action: string } | null>(null);

  if (loading || !data) return <AdminLoading />;

  const act = async (deploymentId: string, action: string) => {
    const res = await adminPost<{ status: string }>("/admin/hosting/action", { deploymentId, action });
    if (res) {
      toast.success(`Deployment ${action} request recorded (intent audited before provider call).`);
      refetch();
    }
    setConfirm(null);
  };

  const sslSoon = data.hosting.filter((h) => h.sslExpiry && new Date(h.sslExpiry).getTime() - Date.now() < 7 * 86400000);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader title="Hosting fleet" description="Deployments, certificates and backups across every tenant." />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Active deployments" value={data.hosting.filter((h) => h.status === "ACTIVE").length} icon={ServerCog} />
        <KpiCard label="SSL expiring < 7 days" value={sslSoon.length} icon={ShieldCheck} tone={sslSoon.length ? "warning" : "positive"} />
        <KpiCard label="Verified backups (latest)" value={data.hosting.filter((h) => h.backups.some((b) => b.status === "VERIFIED")).length} icon={HardDrive} />
      </div>

      <Card className="border shadow-xs">
        <CardHeader className="pb-3"><CardTitle className="text-base">Deployments</CardTitle></CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">Domain</TableHead>
                <TableHead>Tenant</TableHead>
                <TableHead>Server · Plan</TableHead>
                <TableHead>SSL</TableHead>
                <TableHead>Disk</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.hosting.map((h) => {
                const sslDays = h.sslExpiry ? Math.ceil((new Date(h.sslExpiry).getTime() - Date.now()) / 86400000) : null;
                return (
                  <TableRow key={h.id}>
                    <TableCell className="pl-6 font-semibold">{h.domain}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{h.tenant.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{h.server} · {h.plan}</TableCell>
                    <TableCell>
                      <span className={cn("text-sm font-medium", sslDays !== null && sslDays <= 7 ? "text-rose-600" : "text-emerald-600")}>
                        {sslDays !== null ? `${sslDays}d` : "—"}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{(h.diskUsageMb / 1024).toFixed(1)} GB</TableCell>
                    <TableCell><StatusPill status={h.status} /></TableCell>
                    <TableCell className="pr-6">
                      <div className="flex justify-end gap-1.5">
                        {[
                          { id: "start", label: "Start", show: h.status !== "ACTIVE" },
                          { id: "stop", label: "Stop", show: h.status === "ACTIVE" },
                          { id: "redeploy", label: "Redeploy", show: h.status === "ACTIVE" || h.status === "SUSPENDED" },
                          { id: "remove", label: "Remove", show: h.status !== "DECOMMISSIONED" },
                        ].filter((a) => a.show).map((a) => (
                          <Button
                            key={a.id}
                            size="sm"
                            variant={a.id === "remove" ? "ghost" : "outline"}
                            className={cn("rounded-full", a.id === "remove" && "text-rose-600")}
                            onClick={() => setConfirm({ id: h.id, domain: h.domain, action: a.id })}
                          >
                            {a.label}
                          </Button>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!confirm} onOpenChange={(o) => { if (!o) setConfirm(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert size={17} /> {confirm?.action ? confirm.action[0].toUpperCase() + confirm.action.slice(1) : ""} deployment
            </DialogTitle>
            <DialogDescription>
              This will {confirm?.action} the workload for <span className="font-semibold text-foreground">{confirm?.domain}</span>. The intent is audited before the provider call.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button
              className="rounded-full"
              variant={confirm?.action === "remove" ? "destructive" : "default"}
              onClick={() => confirm && act(confirm.id, confirm.action)}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Support ────────────────────────────────────────────────────────────────

type AdminSupportData = {
  tickets: { id: string; subject: string; category: string; priority: string; status: string; assignedTo: string | null; slaBreached: boolean; createdAt: string; tenant: { id: string; name: string; slug: string; planTier: string }; comments: { id: string; authorName: string; authorRole: string; body: string; internal: boolean; createdAt: string }[] }[];
  staff: string[];
};

export function AdminSupport() {
  const { data, loading, refetch } = useAdminResource<AdminSupportData>("/admin/support");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [internal, setInternal] = useState(true);

  if (loading || !data) return <AdminLoading />;
  const ticket = data.tickets.find((t) => t.id === openId) ?? null;

  const act = async (body: Record<string, unknown>) => {
    const res = await adminPost("/admin/support/action", body);
    if (res) refetch();
    return res;
  };

  if (ticket) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
        <div>
          <Button variant="ghost" size="sm" className="mb-2 -ml-2 rounded-full" onClick={() => setOpenId(null)}>← All tickets</Button>
          <h1 className="bz-display text-2xl font-semibold leading-tight">{ticket.subject}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusPill status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
            <Badge variant="secondary" className="rounded-full">{ticket.category.replace(/_/g, " ")}</Badge>
            <Badge variant="secondary" className="rounded-full">{ticket.tenant.name} · {ticket.tenant.planTier}</Badge>
            {ticket.slaBreached ? <Badge className="rounded-full bg-rose-600 text-white">SLA breached</Badge> : null}
            <span className="text-xs text-muted-foreground">opened {timeAgo(ticket.createdAt)}</span>
          </div>
        </div>

        <Card className="border shadow-xs">
          <CardContent className="bz-scroll max-h-[50vh] space-y-4 overflow-y-auto p-6">
            {ticket.comments.map((c) => (
              <div key={c.id} className={cn("flex gap-3", c.authorRole === "staff" && "flex-row-reverse")}>
                <span className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  c.authorRole === "staff" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
                )}>
                  {c.authorName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </span>
                <div className={cn("max-w-[80%] rounded-2xl border p-4", c.authorRole === "staff" ? "bg-accent/40" : "bg-card")}>
                  <p className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    {c.authorName}
                    {c.internal ? <Badge variant="secondary" className="rounded-full text-[10px]">internal</Badge> : null}
                    <span className="font-normal text-muted-foreground">{timeAgo(c.createdAt)}</span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed">{c.body}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} placeholder="Write a reply or internal note…" className="rounded-2xl" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
              Internal note (not visible to client)
            </label>
            <div className="flex gap-2">
              <Select
                value={ticket.assignedTo ?? ""}
                onValueChange={(v) => act({ action: "assign", ticketId: ticket.id, assignee: v })}
              >
                <SelectTrigger className="h-9 w-52 rounded-full text-xs">
                  <SelectValue placeholder={ticket.assignedTo ?? "Assign to…"} />
                </SelectTrigger>
                <SelectContent>
                  {data.staff.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button
                className="rounded-full"
                disabled={!reply.trim()}
                onClick={async () => {
                  await act({ action: "comment", ticketId: ticket.id, body: reply.trim(), internal });
                  setReply("");
                }}
              >
                <Send size={14} /> Post
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t pt-4">
          {["IN_PROGRESS", "PENDING_CLIENT", "RESOLVED", "CLOSED"].map((s) => (
            <Button
              key={s}
              size="sm"
              variant={s === "RESOLVED" ? "default" : "outline"}
              className="rounded-full"
              onClick={() => act({ action: "set-status", ticketId: ticket.id, status: s })}
            >
              Mark {s.replace(/_/g, " ").toLowerCase()}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader title="Support desk" description="All tickets across the platform — priority, SLA and assignment." />

      <div className="grid gap-4 sm:grid-cols-4">
        <KpiCard label="Open" value={data.tickets.filter((t) => t.status === "OPEN").length} icon={Stethoscope} tone="warning" />
        <KpiCard label="In progress" value={data.tickets.filter((t) => t.status === "IN_PROGRESS").length} icon={Wrench} />
        <KpiCard label="SLA breached" value={data.tickets.filter((t) => t.slaBreached).length} icon={ShieldAlert} tone="danger" />
        <KpiCard label="Resolved (all time)" value={data.tickets.filter((t) => t.status === "RESOLVED" || t.status === "CLOSED").length} icon={CheckCircle2} tone="positive" />
      </div>

      <Card className="border shadow-xs">
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">Ticket</TableHead>
                <TableHead>Tenant</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Opened</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.tickets.map((t) => (
                <TableRow key={t.id} className="cursor-pointer" onClick={() => { setOpenId(t.id); setReply(""); }}>
                  <TableCell className="pl-6">
                    <p className="max-w-sm truncate font-semibold">{t.subject}</p>
                    <p className="text-xs text-muted-foreground">{t.category.replace(/_/g, " ")}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{t.tenant.name}</TableCell>
                  <TableCell><PriorityBadge priority={t.priority} /></TableCell>
                  <TableCell className="text-sm">{t.assignedTo ?? <span className="text-muted-foreground">unassigned</span>}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{timeAgo(t.createdAt)}</TableCell>
                  <TableCell className="space-x-1">
                    <StatusPill status={t.status} />
                    {t.slaBreached ? <Badge className="rounded-full bg-rose-600 text-[10px] text-white">SLA</Badge> : null}
                  </TableCell>
                  <TableCell className="pr-6 text-right"><ChevronRight size={15} className="text-muted-foreground" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {data.tickets.length === 0 ? <div className="p-6"><EmptyState title="No tickets" /></div> : null}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Troubleshooting (diagnostics + proactive scan + impersonation) ─────────

type DiagnosticsData = {
  scannedAt: string;
  summary: { total: number; critical: number; warning: number; info: number };
  anomalies: { id: string; rule: string; severity: string; title: string; description: string; resourceId: string; remediation: string }[];
};

export function AdminTroubleshooting() {
  const { data, loading, refetch } = useAdminResource<DiagnosticsData>("/admin/diagnostics");
  const [scanning, setScanning] = useState(false);
  const [remediating, setRemediating] = useState<string | null>(null);

  if (loading || !data) return <AdminLoading />;

  const runScan = () => {
    setScanning(true);
    setTimeout(() => {
      refetch();
      setScanning(false);
      toast.success("Proactive health scan complete.");
    }, 700);
  };

  const remediate = async (anomaly: DiagnosticsData["anomalies"][number]) => {
    setRemediating(anomaly.id);
    const res = await adminPost<{ detail?: string }>("/admin/diagnostics/remediate", {
      remediation: anomaly.remediation,
      resourceId: anomaly.resourceId,
    });
    if (res) {
      toast.success(res.detail ?? "Remediation applied.");
      refetch();
    }
    setRemediating(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader
        title="Troubleshooting & proactive health"
        description="Six diagnostic domains with one-click remediation — every action audit-logged."
        actions={
          <Button className="rounded-full" onClick={runScan} disabled={scanning}>
            {scanning ? <Loader2 size={15} className="animate-spin" /> : <Zap size={15} />}
            {scanning ? "Scanning…" : "Run health scan"}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <KpiCard label="Total anomalies" value={data.summary.total} icon={Activity} tone={data.summary.total ? "warning" : "positive"} />
        <KpiCard label="Critical" value={data.summary.critical} icon={ShieldAlert} tone={data.summary.critical ? "danger" : "positive"} />
        <KpiCard label="Warnings" value={data.summary.warning} icon={Wrench} tone="warning" />
        <KpiCard label="Info" value={data.summary.info} icon={Search} />
      </div>

      {data.anomalies.length === 0 ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950/40">
          <CheckCircle2 size={22} className="text-emerald-500" />
          <div>
            <p className="font-semibold text-emerald-800 dark:text-emerald-300">All clear</p>
            <p className="mt-0.5 text-sm text-emerald-700 dark:text-emerald-400">No anomalies across payments, SSL, invoices, webhooks or tenant state. Last scan {timeAgo(data.scannedAt)}.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {data.anomalies.map((a) => (
            <Card key={a.id} className={cn(
              "border shadow-xs",
              a.severity === "CRITICAL" ? "border-rose-300 dark:border-rose-900" : a.severity === "WARNING" ? "border-amber-300 dark:border-amber-900" : ""
            )}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className={cn(
                    "rounded-xl p-2.5",
                    a.severity === "CRITICAL" ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                      : a.severity === "WARNING" ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                      : "bg-muted text-muted-foreground"
                  )}>
                    <ShieldAlert size={17} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{a.title}</p>
                      <Badge variant="secondary" className="rounded-full font-mono text-[10px]">{a.rule}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="rounded-full"
                  disabled={remediating === a.id}
                  onClick={() => remediate(a)}
                >
                  {remediating === a.id ? <Loader2 size={13} className="animate-spin" /> : <Wrench size={13} />}
                  {a.remediation === "run-dunning" ? "Run dunning" : a.remediation === "reissue-ssl" ? "Reissue SSL" : "Remediate"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="border shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2"><ExternalLink size={16} /> Client view-as sandbox</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Open any client workspace exactly as they see it — in a read-only, audited sandbox with a 30-minute expiry.
            All client mutations are blocked while sandboxed.{" "}
            <a href="#/admin/tenants" className="font-medium text-primary hover:underline">Go to tenants →</a> and pick
            &ldquo;Open read-only sandbox&rdquo;.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Provisioning (saga operations) ────────────────────────────────────────

type ProvisioningData = {
  operations: { id: string; offerCode: string; externalOrder: string; status: string; currentStep: string | null; requestedDomain: string | null; createdAt: string; updatedAt: string; tenant: { name: string; slug: string; status: string } | null }[];
};

const SAGA_STEPS = ["VALIDATING", "PROVISIONING_TENANT", "CONFIGURING_INSTALLATION", "BINDING_DOMAIN", "PROVISIONING_HOSTING", "VERIFYING", "READY"];

export function AdminProvisioning() {
  const { data, loading, refetch } = useAdminResource<ProvisioningData>("/admin/provisioning");

  if (loading || !data) return <AdminLoading />;

  const act = async (operationId: string, action: string) => {
    const res = await adminPost("/admin/provisioning/action", { operationId, action });
    if (res) refetch();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader
        title="Provisioning operations"
        description="The commercial-order saga — validate, provision tenant, configure installation, bind domain, provision hosting, verify."
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <KpiCard label="Operations" value={data.operations.length} icon={Workflow} />
        <KpiCard label="Ready" value={data.operations.filter((o) => o.status === "READY").length} icon={CheckCircle2} tone="positive" />
        <KpiCard label="In flight" value={data.operations.filter((o) => !["READY", "FAILED", "COMPENSATED"].includes(o.status)).length} icon={Loader2} />
        <KpiCard label="Failed" value={data.operations.filter((o) => o.status === "FAILED").length} icon={ShieldAlert} tone="danger" />
      </div>

      <div className="space-y-3">
        {data.operations.map((op) => {
          const stepIdx = SAGA_STEPS.indexOf(op.status);
          return (
            <Card key={op.id} className="bz-card-hover border shadow-xs">
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-sm font-semibold">{op.externalOrder}</p>
                      <StatusPill status={op.status} />
                      <Badge variant="secondary" className="rounded-full">{op.offerCode}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {op.tenant ? `${op.tenant.name} · ` : "no tenant yet "}
                      {op.requestedDomain ? `· ${op.requestedDomain} · ` : ""}updated {timeAgo(op.updatedAt)}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {op.status !== "READY" && op.status !== "COMPENSATED" ? (
                      <>
                        <Button size="sm" variant="outline" className="rounded-full" onClick={() => act(op.id, "advance")}>
                          <RefreshCcw size={13} /> Advance
                        </Button>
                        <Button size="sm" variant="ghost" className="rounded-full text-rose-600" onClick={() => act(op.id, "compensate")}>
                          Compensate
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>

                {/* Saga timeline */}
                <div className="mt-4 flex items-center gap-1">
                  {SAGA_STEPS.map((step, i) => {
                    const done = stepIdx >= i && stepIdx !== -1;
                    return (
                      <div key={step} className="flex-1">
                        <div className={cn("h-1.5 rounded-full", done ? "bg-primary" : "bg-muted")} />
                        <p className={cn("mt-1.5 hidden text-[9px] font-semibold uppercase tracking-wide sm:block", done ? "text-primary" : "text-muted-foreground/60")}>
                          {step.replace(/_/g, " ")}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {data.operations.length === 0 ? <EmptyState icon={Workflow} title="No provisioning operations" /> : null}
      </div>
    </div>
  );
}

// ─── Audit ──────────────────────────────────────────────────────────────────

type AuditData = {
  logs: { id: string; actorName: string; action: string; resourceType: string; description: string; ip: string | null; createdAt: string; tenant: { name: string } | null }[];
};

export function AdminAudit() {
  const [search, setSearch] = useState("");
  const [logs, setLogs] = useState<AuditData["logs"]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = search ? `?action=${encodeURIComponent(search)}` : "";
    fetch(`/api/v1/admin/audit${q}`)
      .then((r) => r.json())
      .then((res) => setLogs(res.logs ?? []))
      .catch(() => toast.error("Could not load audit log"))
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader
        title="Audit trail"
        description="Append-only log of every action across the platform — retention: 7 years."
        actions={
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter by action e.g. tenant, invoice…" className="h-9 w-64 rounded-full pl-9" />
          </div>
        }
      />

      {loading ? <AdminLoading /> : (
        <Card className="border shadow-xs">
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">When</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="pr-6">IP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="pl-6 whitespace-nowrap text-sm text-muted-foreground">{timeAgo(l.createdAt)}</TableCell>
                    <TableCell className="text-sm font-medium">{l.actorName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{l.tenant?.name ?? "—"}</TableCell>
                    <TableCell><Badge variant="secondary" className="rounded-full font-mono text-[11px]">{l.action}</Badge></TableCell>
                    <TableCell className="max-w-md text-sm text-muted-foreground">{l.description}</TableCell>
                    <TableCell className="pr-6 font-mono text-xs text-muted-foreground">{l.ip ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {logs.length === 0 ? <div className="p-6"><EmptyState title="No matching audit entries" /></div> : null}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── Settings ──────────────────────────────────────────────────────────────

type SettingsData = {
  modules: { id: string; name: string; description: string; required: boolean; tenantAssignable: boolean; defaultEnabled: boolean; group: string; enabledTenants: number }[];
  platform: { name: string; release: string; regions: string[]; payments: string[] };
};

export function AdminSettings() {
  const { data, loading } = useAdminResource<SettingsData>("/admin/settings");

  if (loading || !data) return <AdminLoading />;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <PageHeader title="Platform settings" description="The unified module catalog and platform configuration." />

      <div className="grid gap-4 sm:grid-cols-4">
        <KpiCard label="Modules in catalog" value={data.modules.length} icon={Layers} />
        <KpiCard label="Required (always on)" value={data.modules.filter((m) => m.required).length} icon={ShieldCheck} />
        <KpiCard label="Tenant-assignable" value={data.modules.filter((m) => m.tenantAssignable).length} icon={ServerCog} />
        <KpiCard label="Release" value={data.platform.release} icon={Activity} />
      </div>

      <Card className="border shadow-xs">
        <CardHeader className="pb-3"><CardTitle className="text-base">Module catalog</CardTitle></CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">Module</TableHead>
                <TableHead>Group</TableHead>
                <TableHead>Default</TableHead>
                <TableHead>Assignable</TableHead>
                <TableHead className="pr-6 text-right">Enabled tenants</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.modules.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="pl-6">
                    <p className="font-semibold">{m.name}</p>
                    <p className="max-w-md text-xs text-muted-foreground">{m.description}</p>
                  </TableCell>
                  <TableCell><Badge variant="secondary" className="rounded-full">{m.group}</Badge></TableCell>
                  <TableCell>{m.defaultEnabled ? <Badge className="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">on</Badge> : <Badge variant="secondary" className="rounded-full">off</Badge>}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{m.required ? "platform-required" : m.tenantAssignable ? "tenant" : "platform"}</TableCell>
                  <TableCell className="pr-6 text-right bz-display text-sm font-semibold">{m.enabledTenants}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border shadow-xs">
          <CardHeader className="pb-3"><CardTitle className="text-base">Deployment</CardTitle></CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Platform</span><span className="font-medium">{data.platform.name}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Release</span><span className="font-mono text-xs font-semibold">{data.platform.release}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Regions</span><span className="font-medium">{data.platform.regions.join(" · ")}</span></div>
          </CardContent>
        </Card>
        <Card className="border shadow-xs">
          <CardHeader className="pb-3"><CardTitle className="text-base">Payments</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {data.platform.payments.map((p) => (
              <Badge key={p} variant="secondary" className="rounded-full px-3 py-1">{p}</Badge>
            ))}
            <p className="mt-2 w-full text-xs leading-relaxed text-muted-foreground">
              All settlement state transitions are idempotent and webhook-driven; refunds require a written reason and are audit-logged.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
