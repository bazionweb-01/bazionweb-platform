"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { apiGet, apiPost, fmtDate, fmtDateTime, timeAgo } from "@/lib/api-client";
import { PageHeader, StatusPill, PriorityBadge, EmptyState } from "@/components/shared/bits";
import { ViewLoading, useResource, type TicketRow } from "@/components/app/client-views";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  LifeBuoy, Plus, Send, Loader2, Globe2, Mail, FileText, Image as ImageIcon, BarChart3,
  Users, KeyRound, Eye, EyeOff, MonitorSmartphone, ShieldCheck, Copy, Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

const handleErr = (err: unknown) => {
  const message = err instanceof Error ? err.message : "Something went wrong.";
  toast.error(message);
};

// ─── Support ─────────────────────────────────────────────────────────────────

type SupportData = {
  tickets: (TicketRow & { assignedTo: string | null; comments: { id: string; authorName: string; authorRole: string; body: string; internal: boolean; createdAt: string }[] })[];
};

export function SupportView() {
  const { data, loading, refetch } = useResource<SupportData>("/client/support");
  const [openId, setOpenId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [reply, setReply] = useState("");

  const ticket = data?.tickets.find((t) => t.id === openId) ?? null;

  const sendReply = async () => {
    if (!ticket || !reply.trim()) return;
    try {
      await apiPost("/client/support/comments", { ticketId: ticket.id, body: reply.trim() });
      setReply("");
      refetch();
    } catch (e) { handleErr(e); }
  };

  if (loading || !data) return <ViewLoading />;

  if (ticket) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Button variant="ghost" size="sm" className="mb-2 -ml-2 rounded-full" onClick={() => setOpenId(null)}>
              ← All tickets
            </Button>
            <h1 className="bz-display text-2xl font-semibold leading-tight">{ticket.subject}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusPill status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <Badge variant="secondary" className="rounded-full">{ticket.category.replace(/_/g, " ")}</Badge>
              {ticket.slaBreached ? <Badge className="rounded-full bg-rose-600 text-white">SLA breached</Badge> : null}
              <span className="text-xs text-muted-foreground">opened {timeAgo(ticket.createdAt)}</span>
            </div>
          </div>
        </div>

        <Card className="border shadow-xs">
          <CardContent className="bz-scroll max-h-[52vh] space-y-4 overflow-y-auto p-6">
            {ticket.comments.filter((c) => !c.internal).map((c) => (
              <div key={c.id} className={cn("flex gap-3", c.authorRole === "staff" && "flex-row-reverse")}>
                <span className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  c.authorRole === "staff" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
                )}>
                  {c.authorName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </span>
                <div className={cn(
                  "max-w-[80%] rounded-2xl border p-4",
                  c.authorRole === "staff" ? "bg-accent/40" : "bg-card"
                )}>
                  <p className="flex items-center gap-2 text-xs font-semibold">
                    {c.authorName}
                    <span className="font-normal text-muted-foreground">{c.authorRole === "staff" ? "· Bazion support" : "· you"} · {timeAgo(c.createdAt)}</span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed">{c.body}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Input
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") sendReply(); }}
            placeholder="Write a reply…"
            className="h-11 rounded-full"
          />
          <Button className="rounded-full" onClick={sendReply} disabled={!reply.trim()}>
            <Send size={15} /> Send
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">
      <PageHeader
        title="Support"
        description="SLA-tracked tickets. P1 targets a response within your plan window."
        actions={
          <Button className="rounded-full" onClick={() => setNewOpen(true)}>
            <Plus size={15} /> New ticket
          </Button>
        }
      />
      {data.tickets.length === 0 ? (
        <EmptyState icon={LifeBuoy} title="No tickets yet" description="Need help? Open a ticket and we'll be right there." />
      ) : (
        <div className="space-y-3">
          {data.tickets.map((t) => (
            <button
              key={t.id}
              onClick={() => { setOpenId(t.id); setReply(""); }}
              className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-5 text-left transition-colors hover:border-primary/40"
            >
              <div className="flex min-w-0 items-center gap-4">
                <PriorityBadge priority={t.priority} />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{t.subject}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t.category.replace(/_/g, " ")} · {t.comments.filter((c) => !c.internal).length} messages · {timeAgo(t.createdAt)}
                    {t.assignedTo ? ` · assigned to ${t.assignedTo}` : ""}
                  </p>
                </div>
              </div>
              <StatusPill status={t.status} />
            </button>
          ))}
        </div>
      )}

      <NewTicketDialog open={newOpen} onClose={() => { setNewOpen(false); refetch(); }} />
    </div>
  );
}

function NewTicketDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ subject: "", category: "HOSTING", priority: "P3", message: "" });

  const submit = async () => {
    setBusy(true);
    try {
      await apiPost("/client/support/tickets", form);
      toast.success("Ticket opened — we've notified the on-duty engineer.");
      onClose();
    } catch (e) { handleErr(e); } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><LifeBuoy size={17} /> Open a support ticket</DialogTitle>
          <DialogDescription>Priority guidance: P1 site down · P2 degraded · P3 feature help · P4 general.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="t-subject">Subject</Label>
            <Input id="t-subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Short summary of the issue" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["HOSTING", "DEVELOPMENT", "MAINTENANCE", "SECURITY", "BILLING", "PERFORMANCE", "OTHER"].map((c) => (
                    <SelectItem key={c} value={c}>{c.replace(/_/g, " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["P1", "P2", "P3", "P4"].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-message">Describe the issue</Label>
            <Textarea id="t-message" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="What happened? What did you expect? Since when?" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-full" onClick={onClose}>Cancel</Button>
          <Button className="rounded-full" disabled={busy || form.subject.length < 4 || form.message.length < 10} onClick={submit}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Submit ticket
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── My Site (CMS pages, enquiries, media, analytics) ────────────────────────

type SiteData = {
  pages: { id: string; key: string; title: string; content: string; status: string; publishedAt: string | null; updatedAt: string }[];
  media: { id: string; name: string; kind: string; sizeKb: number; url: string; altText: string | null; createdAt: string }[];
  analyticsDays: { date: string; views: number; clicks: number }[];
  enquiries: { id: string; name: string; email: string; phone: string | null; subject: string; message: string; status: string; createdAt: string }[];
};

export function SiteView() {
  const { data, loading, refetch } = useResource<SiteData>("/client/site");
  const [tab, setTab] = useState("pages");
  const [editPage, setEditPage] = useState<SiteData["pages"][number] | null>(null);

  if (loading || !data) return <ViewLoading />;

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">
      <PageHeader
        title="My Site"
        description="Your public site — pages, enquiries, media and analytics."
        actions={
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="rounded-full">
              <TabsTrigger value="pages" className="rounded-full"><FileText size={14} className="mr-1.5" />Pages</TabsTrigger>
              <TabsTrigger value="enquiries" className="rounded-full"><Mail size={14} className="mr-1.5" />Enquiries</TabsTrigger>
              <TabsTrigger value="media" className="rounded-full"><ImageIcon size={14} className="mr-1.5" />Media</TabsTrigger>
              <TabsTrigger value="analytics" className="rounded-full"><BarChart3 size={14} className="mr-1.5" />Analytics</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      {tab === "pages" ? (
        <Card className="border shadow-xs">
          <CardHeader className="pb-3"><CardTitle className="text-base">Pages</CardTitle></CardHeader>
          <CardContent className="space-y-2.5">
            {data.pages.length === 0 ? <EmptyState icon={Globe2} title="No pages yet" /> : data.pages.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">/{p.key === "home" ? "" : p.key}</p>
                    <StatusPill status={p.status} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    “{p.title}” · updated {timeAgo(p.updatedAt)}{p.publishedAt ? ` · published ${fmtDate(p.publishedAt)}` : " · draft"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {p.status === "PUBLISHED" ? (
                    <Button variant="outline" size="sm" className="rounded-full" onClick={() => setEditPage(p)}>Edit</Button>
                  ) : (
                    <Button size="sm" className="rounded-full" onClick={() => setEditPage(p)}>Continue draft</Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {tab === "enquiries" ? (
        <Card className="border shadow-xs">
          <CardHeader className="pb-3"><CardTitle className="text-base">Enquiry inbox</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {data.enquiries.length === 0 ? <EmptyState icon={Mail} title="No enquiries yet" /> : data.enquiries.map((e) => (
              <div key={e.id} className="rounded-xl border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{e.subject}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{e.name} · {e.email}{e.phone ? ` · ${e.phone}` : ""} · {timeAgo(e.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status={e.status} />
                    {["NEW", "READ"].includes(e.status) ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-full"
                        onClick={async () => {
                          try {
                            await apiPost("/client/site/enquiries/status", { enquiryId: e.id, status: "REPLIED" });
                            refetch();
                          } catch (err) { handleErr(err); }
                        }}
                      >
                        Mark replied
                      </Button>
                    ) : null}
                  </div>
                </div>
                <p className="mt-3 rounded-lg bg-muted/50 p-3 text-sm leading-relaxed text-muted-foreground">{e.message}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {tab === "media" ? (
        <Card className="border shadow-xs">
          <CardHeader className="pb-3"><CardTitle className="text-base">Media library</CardTitle></CardHeader>
          <CardContent>
            {data.media.length === 0 ? (
              <EmptyState icon={ImageIcon} title="No media yet" />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {data.media.map((m) => (
                  <div key={m.id} className="overflow-hidden rounded-xl border">
                    <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-accent to-muted text-muted-foreground">
                      {m.kind === "DOCUMENT" ? <FileText size={26} /> : <ImageIcon size={26} />}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-xs font-medium">{m.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{(m.sizeKb / 1024).toFixed(1)} MB</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}

      {tab === "analytics" ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border shadow-xs lg:col-span-2">
            <CardHeader className="pb-3"><CardTitle className="text-base">Traffic — last 14 days</CardTitle></CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.analyticsDays} margin={{ left: -18, right: 6, top: 6 }}>
                    <defs>
                      <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                    <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)", fontSize: 12 }}
                      labelFormatter={(d) => fmtDate(d as string)}
                    />
                    <Area type="monotone" dataKey="views" name="Page views" stroke="var(--chart-1)" strokeWidth={2} fill="url(#viewsFill)" />
                    <Area type="monotone" dataKey="clicks" name="Clicks" stroke="var(--chart-2)" strokeWidth={2} fill="none" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          <div className="space-y-4">
            {[
              { label: "Page views (14d)", value: data.analyticsDays.reduce((s, d) => s + d.views, 0).toLocaleString() },
              { label: "Clicks (14d)", value: data.analyticsDays.reduce((s, d) => s + d.clicks, 0).toLocaleString() },
              { label: "Best day", value: `${Math.max(...data.analyticsDays.map((d) => d.views))} views` },
              { label: "New enquiries", value: data.enquiries.filter((e) => e.status === "NEW").length.toString() },
            ].map((s) => (
              <Card key={s.label} className="border shadow-xs">
                <CardContent className="p-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{s.label}</p>
                  <p className="bz-display mt-1.5 text-2xl font-semibold">{s.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {/* key-reset: opening a different page remounts the dialog so title/
          content initialize from the freshly opened page (React "reset state
          via key"). */}
      <EditPageDialog key={editPage?.id ?? "closed"} page={editPage} onClose={() => { setEditPage(null); refetch(); }} />
    </div>
  );
}

function EditPageDialog({ page, onClose }: { page: SiteData["pages"][number] | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState(page?.title ?? "");
  const [content, setContent] = useState(page?.content ?? "");

  const save = async (publish: boolean) => {
    if (!page) return;
    setBusy(true);
    try {
      await apiPost("/client/site/pages/save", { pageId: page.id, title, content });
      if (publish) {
        await apiPost("/client/site/pages/publish", { pageId: page.id });
        toast.success(`“/${page.key}” published.`);
      } else {
        toast.success("Draft saved.");
      }
      onClose();
    } catch (e) { handleErr(e); } finally { setBusy(false); }
  };

  return (
    <Dialog open={!!page} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit /{page?.key === "home" ? "home" : page?.key}</DialogTitle>
          <DialogDescription>Saved instantly to your workspace; publishing is versioned and reversible by support.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="p-title">Page title</Label>
            <Input id="p-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-content">Content</Label>
            <Textarea id="p-content" rows={8} value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-full" disabled={busy} onClick={() => save(false)}>
            Save draft
          </Button>
          <Button className="rounded-full" disabled={busy} onClick={() => save(true)}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : null} Save & publish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Team ────────────────────────────────────────────────────────────────────

type TeamData = {
  members: { id: string; role: string; joinedAt: string; user: { id: string; name: string; email: string; lastLoginAt: string | null } }[];
  myRole: string;
};

export function TeamView() {
  const { data, loading, refetch } = useResource<TeamData>("/client/team");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [tempPass, setTempPass] = useState<string | null>(null);

  if (loading || !data) return <ViewLoading />;
  const canInvite = data.myRole === "OWNER" || data.myRole === "ADMIN";

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-6">
      <PageHeader
        title="Team"
        description="Invite and manage access to this workspace. Roles: Owner · Admin · Editor · Viewer."
        actions={canInvite ? (
          <Button className="rounded-full" onClick={() => { setTempPass(null); setInviteOpen(true); }}>
            <Plus size={15} /> Invite member
          </Button>
        ) : undefined}
      />

      <Card className="border shadow-xs">
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last active</TableHead>
                <TableHead className="pr-6">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.members.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="pl-6">
                    <p className="font-medium">{m.user.name}</p>
                    <p className="text-xs text-muted-foreground">{m.user.email}</p>
                  </TableCell>
                  <TableCell><StatusPill status={m.role} /></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{m.user.lastLoginAt ? timeAgo(m.user.lastLoginAt) : "never"}</TableCell>
                  <TableCell className="pr-6 text-sm text-muted-foreground">{fmtDate(m.joinedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <InviteDialog
        open={inviteOpen}
        tempPass={tempPass}
        onInvited={(pass) => { setTempPass(pass); refetch(); }}
        onClose={() => setInviteOpen(false)}
      />
    </div>
  );
}

function InviteDialog({ open, tempPass, onInvited, onClose }: { open: boolean; tempPass: string | null; onInvited: (pass: string | null) => void; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "EDITOR" });
  const [copied, setCopied] = useState(false);

  const invite = async () => {
    setBusy(true);
    try {
      const res = await apiPost<{ tempPassword: string | null }>("/client/team/invite", form);
      onInvited(res.tempPassword);
      if (!res.tempPassword) toast.success(`${form.email} already has an account — they've been added.`);
    } catch (e) { handleErr(e); } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Users size={17} /> Invite a team member</DialogTitle>
          <DialogDescription>New users get a starter password they should change at first sign-in.</DialogDescription>
        </DialogHeader>
        {tempPass ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
              <p className="text-sm font-semibold">Member added</p>
              <p className="mt-1 text-xs text-muted-foreground">Share this one-time starter password securely:</p>
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-card px-3 py-2.5 font-mono text-sm">
                <span>{tempPass}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() => {
                    navigator.clipboard.writeText(tempPass);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                >
                  {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                </Button>
              </div>
            </div>
            <Button className="w-full rounded-full" onClick={onClose}>Done</Button>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div className="grid gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="i-name">Full name</Label>
                  <Input id="i-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Mary Wanjiku" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="i-email">Email</Label>
                  <Input id="i-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="mary@company.co.ke" />
                </div>
                <div className="space-y-1.5">
                  <Label>Role</Label>
                  <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">Admin — manage billing & team</SelectItem>
                      <SelectItem value="EDITOR">Editor — edit site & content</SelectItem>
                      <SelectItem value="VIEWER">Viewer — read-only access</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" className="rounded-full" onClick={onClose}>Cancel</Button>
              <Button className="rounded-full" disabled={busy || !form.name || !form.email} onClick={invite}>
                {busy ? <Loader2 size={15} className="animate-spin" /> : null} Send invite
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Vault ───────────────────────────────────────────────────────────────────

type VaultData = {
  secrets: { id: string; label: string; category: string; username: string | null; maskedHint: string; lastRevealedAt: string | null; createdAt: string }[];
};

export function VaultView() {
  const { data, loading, refetch } = useResource<VaultData>("/client/vault");
  const [addOpen, setAddOpen] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, string>>({});

  const reveal = async (secretId: string) => {
    try {
      const res = await apiPost<{ value: string }>("/client/vault/reveal", { secretId });
      setRevealed((r) => ({ ...r, [secretId]: res.value }));
      refetch();
    } catch (e) { handleErr(e); }
  };

  if (loading || !data) return <ViewLoading />;

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-6">
      <PageHeader
        title="Credential vault"
        description="AES-256-GCM encrypted at rest. Every reveal is audit-logged."
        actions={
          <Button className="rounded-full" onClick={() => setAddOpen(true)}>
            <Plus size={15} /> Add secret
          </Button>
        }
      />

      {data.secrets.length === 0 ? (
        <EmptyState icon={KeyRound} title="Vault is empty" description="Store registrar logins, API keys and payment credentials here — encrypted, with audited reveals." />
      ) : (
        <div className="space-y-3">
          {data.secrets.map((s) => (
            <Card key={s.id} className="border shadow-xs">
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-3.5">
                  <span className="rounded-xl bg-accent p-2.5 text-accent-foreground"><KeyRound size={17} /></span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{s.label}</p>
                      <Badge variant="secondary" className="rounded-full text-[10px]">{s.category.replace(/_/g, " ")}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {s.username ? `${s.username} · ` : ""}
                      {revealed[s.id] ? <span className="font-mono text-primary">{revealed[s.id]}</span> : s.maskedHint}
                      {s.lastRevealedAt ? ` · last revealed ${timeAgo(s.lastRevealedAt)}` : ""}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => (revealed[s.id] ? setRevealed((r) => { const n = { ...r }; delete n[s.id]; return n; }) : reveal(s.id))}>
                  {revealed[s.id] ? <><EyeOff size={13} /> Hide</> : <><Eye size={13} /> Reveal</>}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AddSecretDialog open={addOpen} onClose={() => { setAddOpen(false); refetch(); }} />
    </div>
  );
}

function AddSecretDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ label: "", category: "API_KEY", username: "", secret: "" });

  const submit = async () => {
    setBusy(true);
    try {
      await apiPost("/client/vault/secrets", { ...form, username: form.username || null });
      toast.success("Secret encrypted and stored.");
      onClose();
    } catch (e) { handleErr(e); } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><ShieldCheck size={17} /> Add vault secret</DialogTitle>
          <DialogDescription>Encrypted with AES-256-GCM before it touches the database.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="v-label">Label</Label>
            <Input id="v-label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Registrar login — company.co.ke" />
          </div>
          <div className="grid gap-4">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["DOMAIN_REGISTRAR", "HOSTING_SSH", "API_KEY", "PAYMENT_GATEWAY", "DATABASE", "CMS_ADMIN", "OTHER"].map((c) => (
                    <SelectItem key={c} value={c}>{c.replace(/_/g, " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="v-user">Username / identifier (optional)</Label>
              <Input id="v-user" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="v-secret">Secret value</Label>
              <Input id="v-secret" type="password" value={form.secret} onChange={(e) => setForm({ ...form, secret: e.target.value })} placeholder="The password / key — hidden as you type" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-full" onClick={onClose}>Cancel</Button>
          <Button className="rounded-full" disabled={busy || form.label.length < 2 || form.secret.length < 4} onClick={submit}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : null} Encrypt & store
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Account ─────────────────────────────────────────────────────────────────

type AccountData = {
  profile: { name: string; email: string; phone: string | null; role: string; workspaceRole: string; mfaEnabled: boolean; memberSince: string };
  sessions: { id: string; current: boolean; sandbox: boolean; impersonatedBy: string | null; userAgent: string | null; createdAt: string; expiresAt: string }[];
};

export function AccountView() {
  const { data, loading, refetch } = useResource<AccountData>("/client/account");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState(false);

  if (loading || !data) return <ViewLoading />;

  const changePassword = async () => {
    setBusy(true);
    try {
      await apiPost("/client/account/password", pw);
      toast.success("Password changed. Other sessions remain signed in.");
      setPw({ currentPassword: "", newPassword: "" });
    } catch (e) { handleErr(e); } finally { setBusy(false); }
  };

  const revoke = async (sessionId: string) => {
    try {
      await apiPost("/client/account/sessions/revoke", { sessionId });
      toast.success("Session revoked.");
      refetch();
    } catch (e) { handleErr(e); }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-6">
      <PageHeader title="Account" description="Your profile, sign-in security and active sessions." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border shadow-xs">
          <CardHeader className="pb-3"><CardTitle className="text-base">Profile</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-foreground">
                {data.profile.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </span>
              <div>
                <p className="font-semibold">{data.profile.name}</p>
                <p className="text-sm text-muted-foreground">{data.profile.email}</p>
                <div className="mt-1.5 flex gap-1.5">
                  <StatusPill status={data.profile.workspaceRole} />
                  {data.profile.mfaEnabled ? (
                    <Badge variant="secondary" className="rounded-full"><ShieldCheck size={11} className="mr-1" /> MFA on</Badge>
                  ) : null}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 border-t pt-4 text-sm">
              <div><p className="text-xs text-muted-foreground">Member since</p><p className="mt-0.5 font-medium">{fmtDate(data.profile.memberSince)}</p></div>
              <div><p className="text-xs text-muted-foreground">Workspace role</p><p className="mt-0.5 font-medium">{data.profile.workspaceRole}</p></div>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-xs">
          <CardHeader className="pb-3"><CardTitle className="text-base">Change password</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cp-current">Current password</Label>
              <Input id="cp-current" type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cp-new">New password</Label>
              <Input id="cp-new" type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} placeholder="Minimum 8 characters" />
            </div>
            <Button className="w-full rounded-full" disabled={busy || !pw.currentPassword || pw.newPassword.length < 8} onClick={changePassword}>
              {busy ? <Loader2 size={15} className="animate-spin" /> : null} Update password
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border shadow-xs">
        <CardHeader className="pb-3"><CardTitle className="text-base">Active sessions</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {data.sessions.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-accent p-2 text-accent-foreground"><MonitorSmartphone size={15} /></span>
                <div>
                  <p className="text-sm font-semibold">
                    {s.current ? "This device" : "Signed-in device"}
                    {s.sandbox ? <Badge className="ml-2 rounded-full bg-amber-500 text-white">SANDBOX</Badge> : null}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {s.userAgent ? s.userAgent.replace(/\([^)]*\)/g, "").slice(0, 48) : "Unknown client"} · started {fmtDateTime(s.createdAt)}
                    {s.impersonatedBy ? ` · by ${s.impersonatedBy}` : ""}
                  </p>
                </div>
              </div>
              {s.current ? (
                <Badge variant="secondary" className="rounded-full">Current</Badge>
              ) : (
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => revoke(s.id)}>Revoke</Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
