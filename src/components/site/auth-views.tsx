"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiPost } from "@/lib/api-client";
import { useSession } from "@/lib/store";
import { toast } from "sonner";
import { BazionLogo, BazionMark, BrandLock } from "@/components/shared/bits";
import { Loader2, ShieldCheck, LayoutDashboard, Headset, ArrowRight, LockKeyhole } from "lucide-react";

// ─── Login ──────────────────────────────────────────────────────────────────

export function Login() {
  const { refresh } = useSession();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e: React.FormEvent, creds?: { email: string; password: string }) => {
    e.preventDefault();
    const em = creds?.email ?? email;
    const pw = creds?.password ?? password;
    setLoading(true);
    try {
      await apiPost("/auth/login", { email: em, password: pw });
      const me = await refresh();
      const role = me?.user?.role;
      toast.success("Welcome back.");
      window.location.hash = role === "CLIENT" ? "#/app" : "#/admin";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  const quick = [
    { label: "Platform admin", email: "admin@bazionweb.com", password: "Admin!2026" },
    { label: "Client (GMFC)", email: "owner@gmfc.org", password: "Client!2026" },
    { label: "Support staff", email: "support@bazionweb.com", password: "Support!2026" },
  ];

  return (
    <AuthLayout
      title="Welcome back"
      sub="Sign in to your client dashboard or the Bazion console."
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="l-email" className="text-sm font-medium">Email</Label>
          <Input id="l-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.co.ke" />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="l-pass" className="text-sm font-medium">Password</Label>
            <span className="text-xs text-muted-foreground">Min 8 characters</span>
          </div>
          <Input id="l-pass" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" />
        </div>
        <Button
          type="submit"
          size="lg"
          className="bz-shine w-full rounded-full bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90"
          disabled={loading}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <LockKeyhole size={15} />}
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-border/80 bg-secondary/30 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <ShieldCheck size={13} className="text-bz-azure" /> DEMO QUICK-ACCESS
        </p>
        <div className="mt-3 grid gap-2">
          {quick.map((q) => (
            <button
              key={q.email}
              onClick={(e) => submit(e, q)}
              className="flex items-center justify-between rounded-xl border border-border/80 bg-card px-3.5 py-2.5 text-left text-xs transition-colors hover:border-bz-azure/50 hover:bg-accent/40"
            >
              <span>
                <span className="font-semibold">{q.label}</span>
                <span className="ml-2 text-muted-foreground">{q.email}</span>
              </span>
              <ArrowRight size={13} className="text-bz-azure" />
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Bazion?{" "}
        <a href="#/register" className="font-semibold text-bz-azure hover:underline">Create your workspace</a>
      </p>
    </AuthLayout>
  );
}

// ─── Register ────────────────────────────────────────────────────────────────

export function Register() {
  const { refresh } = useSession();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", businessName: "", businessType: "SME", country: "Kenya",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiPost("/auth/register", form);
      await refresh();
      toast.success("Workspace created — welcome to Bazion.");
      window.location.hash = "#/app";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your workspace"
      sub="Your dashboard, projects, billing and support — provisioned in seconds."
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="r-name" className="text-sm font-medium">Your name</Label>
            <Input id="r-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Wanjiru" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="r-email" className="text-sm font-medium">Work email</Label>
            <Input id="r-email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@company.co.ke" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="r-business" className="text-sm font-medium">Business / organization name</Label>
          <Input id="r-business" required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="Wanjiru & Co. Ltd" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="r-type" className="text-sm font-medium">Organization type</Label>
            <Select value={form.businessType} onValueChange={(v) => setForm({ ...form, businessType: v })}>
              <SelectTrigger id="r-type"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="SME">Business / SME</SelectItem>
                <SelectItem value="ECOMMERCE">Online store</SelectItem>
                <SelectItem value="CHURCH">Church / ministry</SelectItem>
                <SelectItem value="EDUCATION">School / institute</SelectItem>
                <SelectItem value="NGO">NGO / membership</SelectItem>
                <SelectItem value="PROFESSIONAL">Professional services</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="r-country" className="text-sm font-medium">Country</Label>
            <Select value={form.country} onValueChange={(v) => setForm({ ...form, country: v })}>
              <SelectTrigger id="r-country"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Kenya", "Uganda", "Tanzania", "Rwanda", "Nigeria", "United States", "United Kingdom", "Germany", "Other"].map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="r-pass" className="text-sm font-medium">Password</Label>
            <span className="text-xs text-muted-foreground">min 8 characters</span>
          </div>
          <Input id="r-pass" type="password" required autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Create a strong password" />
        </div>
        <Button
          type="submit"
          size="lg"
          className="bz-shine w-full rounded-full bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90"
          disabled={loading}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={15} />}
          {loading ? "Provisioning…" : "Create workspace"}
        </Button>
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          Your workspace starts on a 14-day trial with the Launch feature set. No card required.
        </p>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <a href="#/login" className="font-semibold text-bz-azure hover:underline">Sign in</a>
      </p>
    </AuthLayout>
  );
}

// ─── Shared layout ──────────────────────────────────────────────────────────

function AuthLayout({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <div className="bz-noise relative hidden flex-col justify-between overflow-hidden p-12 lg:flex">
        <div className="bz-aurora" aria-hidden />
        <div className="absolute inset-0 bz-grid" aria-hidden />
        <a href="#/" className="relative flex items-center gap-2.5">
          <BrandLock tone="dark" />
        </a>
        <div className="relative max-w-md">
          <BazionLogo tone="dark" height={112} className="opacity-95" />
          <h2 className="bz-display mt-8 text-3xl font-semibold leading-tight">
            One dashboard for your website, systems and care.
          </h2>
          <ul className="mt-8 space-y-4">
            {[
              { icon: LayoutDashboard, text: "Projects, invoices, hosting, tickets and analytics in one place" },
              { icon: ShieldCheck, text: "Your data isolated and every action audit-logged" },
              { icon: Headset, text: "SLA-tracked support with a real human on the other side" },
            ].map((f) => (
              <li key={f.text} className="flex items-start gap-3">
                <span className="mt-0.5 rounded-lg bg-bz-azure/15 p-2 text-bz-azure ring-1 ring-bz-azure/25">
                  <f.icon size={16} strokeWidth={1.8} />
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground">{f.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-muted-foreground/60">© 2026 BazionWeb Technologies Ltd · Nairobi · Frankfurt</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <a href="#/">
              <BazionMark size={34} tone="dark" />
            </a>
            <span className="bz-display text-lg font-semibold">
              Bazion<span className="text-bz-red">Web</span>
            </span>
          </div>
          <h1 className="bz-display text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{sub}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
