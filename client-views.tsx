"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { apiGet, apiPost, fmtMoney, fmtDate, timeAgo } from "@/lib/api-client";
import { KpiCard, PageHeader, StatusPill, EmptyState } from "@/components/shared/bits";
import {
  Wallet, LifeBuoy, FolderKanban, Eye, Inbox, Play, MoreHorizontal, RefreshCcw,
  CalendarClock, Server, ShieldCheck, Download, ExternalLink, FileCheck2, Loader2, Phone, Smartphone, CreditCard, Landmark,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Data helpers ────────────────────────────────────────────────────────────

export function useResource<T>(path: string, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(() => {
    apiGet<T>(path)
      .then((res) => {
        setData(res);
        setError(null);
      })
      .catch((e) => setError(e.message));
  }, [path]);

  useEffect(() => {
    refetch();
  }, [refetch, ...deps]);

  // stale-while-revalidate: spinner only on first load
  const loading = data === null && error === null;
  return { data, loading, error, refetch };
}

const handleErr = (err: unknown) => {
  const message = err instanceof Error ? err.message : "Something went wrong.";
  toast.error(message);
  return message;
};

// ─── Overview ───────────────────────────────────────────────────────────────

type OverviewData = {
  tenant: { name: string; type: string; status: string; planTier: string; currency: string };
  role: string;
  subscription: { status: string; renewalDate: string; daysToRenewal: number; amount: number; currency: string; plan: { name: string; uptimeSla: string; p1ResponseMinutes: number } } | null;
  kpis: { outstanding: number; openTickets: number; activeProjects: number; pageViews: number; newEnquiries: number; mediaAssets: number };
  invoices: Invoice[];
  projects: ProjectRow[];
  tickets: TicketRow[];
  hosting: HostingRow[];
  enquiries: { id: string; name: string; email: string; subject: string; status: string; createdAt: string }[];
  notifications: { id: string; title: string; message: string; read: boolean; createdAt: string }[];
};

export type Invoice = { id: string; number: string; amount: number; currency: string; status: string; dueDate: string; paidAt: string | null; createdAt: string };
export type ProjectRow = { id: string; name: string; status: string; completionPct: number; dueDate: string | null; stagingUrl: string | null; taskCount: number; doneTasks: number };
export type TicketRow = { id: string; subject: string; category: string; priority: string; status: string; createdAt: string; slaBreached: boolean };
export type HostingRow = { id: string; domain: string; server: string; plan: string; status: string; sslExpiry: string | null; diskUsageMb: number; diskQuotaMb: number; backups: BackupRow[] };
export type BackupRow = { id: string; type: string; status: string; sizeMb: number | null; createdAt: string };

export function OverviewView() {
  const { data, loading } = useResource<OverviewData>("/client/overview");

  if (loading || !data) return <ViewLoading />;
  const k = data.kpis;

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">
      <PageHeader
        title={`Welcome back, ${data.tenant.name.split(" ")[0]}`}
        description={`Your ${data.tenant.type.toLowerCase()} workspace at a glance.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Outstanding" value={fmtMoney(k.outstanding, "KES")} icon={Wallet} tone={k.outstanding > 0 ? "warning" : "positive"} sub="invoices due & overdue" />
        <KpiCard label="Open tickets" value={k.openTickets} icon={LifeBuoy} sub="SLA-tracked support" />
        <KpiCard label="Active projects" value={k.activeProjects} icon={FolderKanban} sub="in build & review" />
        <KpiCard label="Page views (all)" value={k.pageViews.toLocaleString()} icon={Eye} sub={`${k.newEnquiries} new enquiries`} />
      </div>

      {/* Subscription */}
      {data.subscription ? (
        <Card className="border shadow-xs">
          <CardContent className="flex flex-wrap items-center justify-between gap-5 p-6">
            <div className="flex items-center gap-4">
              <span className="rounded-2xl bg-accent p-3 text-accent-foreground">
                <CalendarClock size={22} strokeWidth={1.7} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="bz-display text-lg font-semibold">{data.subscription.plan.name} hosting</p>
                  <StatusPill status={data.subscription.status} />
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {fmtMoney(data.subscription.amount, "KES")}/mo · renews {fmtDate(data.subscription.renewalDate)} ({data.subscription.daysToRenewal >= 0 ? `${data.subscription.daysToRenewal} days` : `${Math.abs(data.subscription.daysToRenewal)} days overdue`}) · {data.subscription.plan.uptimeSla} SLA
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" className="rounded-full" size="sm">
                <a href="#/app/billing">Manage plan</a>
              </Button>
              <Button asChild size="sm" className="rounded-full">
                <a href="#/app/billing">Pay now</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Grid: invoices + projects */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent invoices</CardTitle>
            <Button asChild variant="ghost" size="sm" className="rounded-full text-primary">
              <a href="#/app/billing">View all</a>
            </Button>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            {data.invoices.length === 0 ? <EmptyState title="No invoices yet" /> : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Invoice</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead className="pr-6 text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.invoices.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="pl-6 font-medium">{inv.number}</TableCell>
                      <TableCell>{fmtMoney(inv.amount, "KES")}</TableCell>
                      <TableCell className="text-muted-foreground">{fmtDate(inv.dueDate)}</TableCell>
                      <TableCell className="pr-6 text-right"><StatusPill status={inv.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Projects</CardTitle>
            <Button asChild variant="ghost" size="sm" className="rounded-full text-primary">
              <a href="#/app/projects">View all</a>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.projects.length === 0 ? <EmptyState title="No projects yet" /> : data.projects.map((p) => (
              <div key={p.id}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium">{p.name}</span>
                  <span className="shrink-0 text-muted-foreground">{p.doneTasks}/{p.taskCount} · {p.completionPct}%</span>
                </div>
                <Progress value={p.completionPct} className="mt-2 h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Grid: tickets + enquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Support tickets</CardTitle>
            <Button asChild variant="ghost" size="sm" className="rounded-full text-primary">
              <a href="#/app/support">Open desk</a>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.tickets.length === 0 ? <EmptyState title="No tickets — that's good news" /> : data.tickets.map((t) => (
              <a key={t.id} href={`#/app/support?t=${t.id}`} className="flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors hover:border-primary/40">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{t.subject}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{t.category.replace(/_/g, " ")} · {timeAgo(t.createdAt)}</p>
                </div>
                <StatusPill status={t.status} />
              </a>
            ))}
          </CardContent>
        </Card>

        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Latest enquiries</CardTitle>
            <Badge variant="secondary" className="rounded-full">{k.newEnquiries} new</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.enquiries.length === 0 ? <EmptyState title="No enquiries yet" /> : data.enquiries.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 rounded-xl border p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{e.subject}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{e.name} · {e.email}</p>
                </div>
                <StatusPill status={e.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ─── Billing ─────────────────────────────────────────────────────────────────

type BillingData = {
  subscription: { id: string; status: string; billingCycle: string; amount: number; currency: string; renewalDate: string; dunningAttempts: number; plan: { id: string; name: string; uptimeSla: string } } | null;
  invoices: Invoice[];
  payments: { id: string; provider: string; method: string; amount: number; currency: string; status: string; reference: string | null; createdAt: string }[];
  plans: { id: string; name: string; tier: string; priceMonthlyKes: number; uptimeSla: string; p1ResponseMinutes: number; maxBackupRetention: number; hasMaintenance: boolean; hasSecurityMgmt: boolean }[];
};

export function BillingView() {
  const { data, loading, refetch } = useResource<BillingData>("/client/billing");
  const [payInv, setPayInv] = useState<Invoice | null>(null);

  if (loading || !data) return <ViewLoading />;

  const changePlan = async (planId: string) => {
    try {
      await apiPost("/client/billing/change-plan", { planId });
      toast.success("Plan updated — changes are effective immediately.");
      refetch();
    } catch (e) { handleErr(e); }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">
      <PageHeader title="Billing" description="Your plan, invoices and payment history." />

      {/* Subscription + change plan */}
      <Card className="border shadow-xs">
        <CardContent className="flex flex-wrap items-center justify-between gap-5 p-6">
          {data.subscription ? (
            <>
              <div>
                <div className="flex items-center gap-2">
                  <p className="bz-display text-lg font-semibold">{data.subscription.plan.name} hosting</p>
                  <StatusPill status={data.subscription.status} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {fmtMoney(data.subscription.amount, "KES")}/{data.subscription.billingCycle === "ANNUAL" ? "yr" : "mo"} · renews {fmtDate(data.subscription.renewalDate)} · {data.subscription.plan.uptimeSla} uptime SLA
                  {data.subscription.dunningAttempts > 0 ? ` · ${data.subscription.dunningAttempts} dunning reminder${data.subscription.dunningAttempts > 1 ? "s" : ""} sent` : ""}
                </p>
              </div>
              <ChangePlanDialog plans={data.plans} current={data.subscription.plan.id} onConfirm={changePlan} />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No subscription on this workspace yet.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Invoices */}
        <Card className="border shadow-xs lg:col-span-3">
          <CardHeader className="pb-3"><CardTitle className="text-base">Invoices</CardTitle></CardHeader>
          <CardContent className="px-0 pb-0">
            {data.invoices.length === 0 ? (
              <div className="pb-6"><EmptyState title="No invoices yet" /></div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Invoice</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-6 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.invoices.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="pl-6 font-medium">{inv.number}</TableCell>
                      <TableCell>{fmtMoney(inv.amount, "KES")}</TableCell>
                      <TableCell className="text-muted-foreground">{fmtDate(inv.dueDate)}</TableCell>
                      <TableCell><StatusPill status={inv.status} /></TableCell>
                      <TableCell className="pr-6 text-right">
                        {inv.status === "PAID" ? (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><FileCheck2 size={13} /> Paid {fmtDate(inv.paidAt)}</span>
                        ) : inv.status === "CANCELLED" ? (
                          <span className="text-xs text-muted-foreground">—</span>
                        ) : (
                          <Button size="sm" className="rounded-full" onClick={() => setPayInv(inv)}>
                            Pay now
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Payments */}
        <Card className="border shadow-xs lg:col-span-2">
          <CardHeader className="pb-3"><CardTitle className="text-base">Payment history</CardTitle></CardHeader>
          <CardContent className="bz-scroll max-h-[430px] space-y-3 overflow-y-auto">
            {data.payments.length === 0 ? <EmptyState title="No payments yet" /> : data.payments.map((p) => (
              <div key={p.id} className="rounded-xl border p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{fmtMoney(p.amount, "KES")}</span>
                  <StatusPill status={p.status} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {p.method === "MPESA" ? "M-Pesa" : p.method === "CARD" ? "Card" : "Bank transfer"} · {p.reference} · {fmtDate(p.createdAt)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* key-reset: opening a different invoice remounts the dialog so its
          method/phone state initializes fresh (React "reset state via key"). */}
      <PayInvoiceDialog key={payInv?.id ?? "closed"} invoice={payInv} onClose={() => { setPayInv(null); refetch(); }} />
    </div>
  );
}

function ChangePlanDialog({ plans, current, onConfirm }: { plans: BillingData["plans"]; current: string; onConfirm: (id: string) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(current);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-full">Change plan</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Change hosting plan</DialogTitle>
          <DialogDescription>Plan changes apply immediately; your next invoice is pro-rated.</DialogDescription>
        </DialogHeader>
        <div className="bz-scroll max-h-80 space-y-3 overflow-y-auto py-1">
          {plans.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelected(p.id)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors",
                selected === p.id ? "border-primary bg-accent/50" : "hover:border-primary/40"
              )}
            >
              <div>
                <p className="font-semibold">{p.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {p.uptimeSla} SLA · P1 in {p.p1ResponseMinutes} min · {p.maxBackupRetention}-day backups
                </p>
              </div>
              <p className="bz-display shrink-0 text-lg font-semibold">{fmtMoney(p.priceMonthlyKes, "KES")}<span className="text-xs font-normal text-muted-foreground">/mo</span></p>
            </button>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-full" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            className="rounded-full"
            disabled={busy || selected === current}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm(selected);
                setOpen(false);
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? <Loader2 size={15} className="animate-spin" /> : null}
            Confirm change
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PayInvoiceDialog({ invoice, onClose }: { invoice: Invoice | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<"MPESA" | "CARD" | "BANK_TRANSFER">("MPESA");
  const [phone, setPhone] = useState("");

  const pay = async () => {
    if (!invoice) return;
    if (method === "MPESA" && !/^(\+?254|0)7\d{8}$/.test(phone.replace(/\s/g, ""))) {
      toast.error("Enter a valid Safaricom number (e.g. 0712 345 678).");
      return;
    }
    setBusy(true);
    try {
      await apiPost("/client/invoices/pay", { invoiceId: invoice.id, method, phone });
      toast.success(`Invoice ${invoice.number} settled via ${method === "MPESA" ? "M-Pesa" : method === "CARD" ? "card" : "bank transfer"}.`);
      onClose();
    } catch (e) { handleErr(e); } finally { setBusy(false); }
  };

  return (
    <Dialog open={!!invoice} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Pay invoice {invoice?.number}</DialogTitle>
          <DialogDescription>{fmtMoney(invoice?.amount ?? 0, "KES")} · choose how you&apos;d like to pay.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {[
            { id: "MPESA", icon: Smartphone, title: "M-Pesa STK Push", text: "Enter your Safaricom number; we push a prompt to your phone." },
            { id: "CARD", icon: CreditCard, title: "Card (Visa / Mastercard)", text: "Secure card checkout, local & international." },
            { id: "BANK_TRANSFER", icon: Landmark, title: "Bank transfer", text: "We generate a payment reference and confirm on clearance." },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id as typeof method)}
              className={cn(
                "flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                method === m.id ? "border-primary bg-accent/50" : "hover:border-primary/40"
              )}
            >
              <span className="rounded-lg bg-accent p-2 text-accent-foreground"><m.icon size={16} /></span>
              <span>
                <span className="block text-sm font-semibold">{m.title}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{m.text}</span>
              </span>
            </button>
          ))}
        </div>

        {method === "MPESA" ? (
          <div className="space-y-1.5">
            <Label htmlFor="pay-phone" className="text-sm font-medium">M-Pesa number</Label>
            <Input id="pay-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712 345 678" inputMode="tel" />
          </div>
        ) : null}

        <DialogFooter>
          <Button className="w-full rounded-full" size="lg" disabled={busy} onClick={pay}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Phone size={15} />}
            {method === "MPESA" ? "Send STK prompt" : method === "CARD" ? "Continue to card checkout" : "Generate payment reference"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Projects ────────────────────────────────────────────────────────────────

type ProjectsData = { projects: (ProjectRow & { description: string | null; productionUrl: string | null; tasks: { id: string; title: string; status: string; priority: string }[] })[] };

export function ProjectsView() {
  const { data, loading, refetch } = useResource<ProjectsData>("/client/projects");

  if (loading || !data) return <ViewLoading />;

  const toggleTask = async (taskId: string, status: string) => {
    const next = status === "DONE" ? "TODO" : status === "TODO" ? "IN_PROGRESS" : "DONE";
    try {
      await apiPost("/client/projects/tasks/toggle", { taskId, status: next });
      refetch();
    } catch (e) { handleErr(e); }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">
      <PageHeader title="Projects" description="Your builds — milestones, tasks and approvals, tracked in the open." />
      {data.projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" description="Projects appear here once your build kicks off." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {data.projects.map((p) => (
            <Card key={p.id} className="bz-card-hover border shadow-xs">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="bz-display text-lg font-semibold leading-snug">{p.name}</h3>
                    {p.description ? <p className="mt-1 text-sm text-muted-foreground">{p.description}</p> : null}
                  </div>
                  <StatusPill status={p.status} />
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{p.doneTasks} of {p.taskCount} tasks done</span>
                    <span className="bz-display text-sm font-semibold text-foreground">{p.completionPct}%</span>
                  </div>
                  <Progress value={p.completionPct} className="mt-1.5 h-2" />
                </div>

                <ul className="mt-5 space-y-1.5">
                  {p.tasks.slice(0, 6).map((t) => (
                    <li key={t.id}>
                      <button
                        onClick={() => toggleTask(t.id, t.status)}
                        className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-secondary"
                      >
                        <span
                          className={cn(
                            "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2",
                            t.status === "DONE" ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40"
                          )}
                        >
                          {t.status === "DONE" ? <Play size={7} className="rotate-90" /> : null}
                        </span>
                        <span className={cn("flex-1 truncate", t.status === "DONE" && "text-muted-foreground line-through")}>{t.title}</span>
                        <Badge variant="secondary" className="rounded-full px-2 py-0 text-[10px]">{t.priority}</Badge>
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex items-center justify-between border-t pt-4">
                  <p className="text-xs text-muted-foreground">
                    {p.dueDate ? `Target: ${fmtDate(p.dueDate)}` : ""}
                  </p>
                  <div className="flex gap-3 text-xs">
                    {p.stagingUrl ? (
                      <a href="#" onClick={(e) => e.preventDefault()} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                        <ExternalLink size={12} /> Staging
                      </a>
                    ) : null}
                    {p.productionUrl ? (
                      <a href="#" onClick={(e) => e.preventDefault()} className="inline-flex items-center gap-1 text-primary hover:underline">
                        <ExternalLink size={12} /> Production
                      </a>
                    ) : null}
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

// ─── Hosting ─────────────────────────────────────────────────────────────────

type HostingData = {
  hosting: HostingRow[];
  domains: { id: string; hostname: string; verified: boolean; status: string }[];
};

export function HostingView() {
  const { data, loading } = useResource<HostingData>("/client/hosting");

  if (loading || !data) return <ViewLoading />;

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">
      <PageHeader title="Hosting" description="Your deployments, certificates, backups and domains." />

      <div className="grid gap-6 lg:grid-cols-2">
        {data.hosting.map((h) => {
          const sslDays = h.sslExpiry ? Math.ceil((new Date(h.sslExpiry).getTime() - Date.now()) / 86400000) : null;
          const diskPct = Math.round((h.diskUsageMb / Math.max(1, h.diskQuotaMb)) * 100);
          return (
            <Card key={h.id} className="bz-card-hover border shadow-xs">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="rounded-xl bg-accent p-2.5 text-accent-foreground"><Server size={18} strokeWidth={1.8} /></span>
                    <div>
                      <p className="font-semibold">{h.domain}</p>
                      <p className="text-xs text-muted-foreground">{h.server} · {h.plan} plan</p>
                    </div>
                  </div>
                  <StatusPill status={h.status} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className={cn("rounded-xl border p-3.5", sslDays !== null && sslDays <= 7 ? "border-rose-300 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40" : "")}>
                    <p className="text-xs font-medium text-muted-foreground">SSL certificate</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                      <ShieldCheck size={14} className={sslDays !== null && sslDays <= 7 ? "text-rose-500" : "text-emerald-500"} />
                      {sslDays !== null ? `${sslDays} days left` : "—"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">auto-renews via Let&apos;s Encrypt</p>
                  </div>
                  <div className="rounded-xl border p-3.5">
                    <p className="text-xs font-medium text-muted-foreground">Disk usage</p>
                    <p className="mt-1 text-sm font-semibold">{(h.diskUsageMb / 1024).toFixed(1)} GB / {(h.diskQuotaMb / 10240).toFixed(0)} GB</p>
                    <Progress value={diskPct} className="mt-2 h-1" />
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-medium text-muted-foreground">Recent backups</p>
                  <div className="mt-2 space-y-1.5">
                    {h.backups.slice(0, 3).map((b) => (
                      <div key={b.id} className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs">
                        <span className="font-medium">{b.type.replace(/_/g, " ")}</span>
                        <span className="flex items-center gap-2 text-muted-foreground">
                          {b.sizeMb ? `${(b.sizeMb / 1024).toFixed(1)} GB · ` : ""}{fmtDate(b.createdAt)}
                          <StatusPill status={b.status} />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border shadow-xs">
        <CardHeader className="pb-3"><CardTitle className="text-base">Domains</CardTitle></CardHeader>
        <CardContent className="space-y-2.5">
          {data.domains.map((d) => (
            <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3.5">
              <div className="flex items-center gap-2.5">
                <span className="font-medium">{d.hostname}</span>
                <StatusPill status={d.verified ? "VERIFIED" : "PENDING"} />
              </div>
              <span className="text-xs text-muted-foreground">{d.status === "ACTIVE" ? "Routing traffic" : "Disabled"}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Shared ──────────────────────────────────────────────────────────────────

export function ViewLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <RefreshCcw size={20} className="animate-spin" />
        <p className="text-sm">Loading…</p>
      </div>
    </div>
  );
}
