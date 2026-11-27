"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Reveal, SectionHead } from "@/components/site/motion";
import { apiPost } from "@/lib/api-client";
import { toast } from "sonner";
import { CheckCircle2, Mail, MapPin, Phone, Send, Loader2, MessageCircle, Clock, ShieldCheck } from "lucide-react";

const SERVICES = [
  "Website — Launch (KSh 29,500)",
  "Website — Business (KSh 59,500)",
  "Website — Professional (KSh 99,500)",
  "Website — Corporate / custom (from KSh 195,000)",
  "E-commerce — Store Launch (KSh 110,000)",
  "E-commerce — Store Growth (KSh 195,000)",
  "E-commerce — Store Scale (custom)",
  "Custom system — Discovery Blueprint",
  "Custom system — portal / CRM",
  "Custom system — school / church / NGO",
  "Custom system — SaaS / platform",
  "Existing site takeover (free audit)",
  "Hosting & care — ongoing",
  "Add-on / one-off service",
  "Something else",
];

const BUDGETS = ["Under KSh 50,000", "KSh 50,000–100,000", "KSh 100,000–350,000", "KSh 350,000+", "Ongoing (hosting/care)"];

export function Contact() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "", email: "", company: "", phone: "", country: "Kenya",
    serviceInterest: SERVICES[1], budget: BUDGETS[1], message: "",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const budgetKes =
        form.budget === "Under KSh 50,000" ? 50000 :
        form.budget === "KSh 50,000–100,000" ? 100000 :
        form.budget === "KSh 100,000–350,000" ? 350000 :
        form.budget === "KSh 350,000+" ? 350000 : 50000;
      const res = await apiPost<{ reference: string }>("/public/leads", {
        name: form.name,
        email: form.email,
        company: form.company || null,
        phone: form.phone || null,
        country: form.country,
        serviceInterest: form.serviceInterest,
        budgetKes,
        message: form.message,
        source: "contact-page",
      });
      setSent(res.reference);
      toast.success("Request received — we'll be in touch within one business day.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <section className="bz-noise relative overflow-hidden border-b border-border/70 pb-14 pt-14 sm:pb-20 sm:pt-20">
        <div className="bz-aurora" aria-hidden />
        <div className="absolute inset-0 bz-grid" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <Reveal>
              <span className="bz-kicker">Contact</span>
              <h1 className="bz-display mt-3 text-4xl font-semibold sm:text-5xl">
                Tell us what you <span className="bz-text-gradient">need.</span>
              </h1>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Share a few details and we&apos;ll reply within one business day with a scoped quote —
                no endless discovery calls. Valid 30 days, locked to the price book.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <SectionHead kicker="Reach us" title="Direct lines" />
          <div className="mt-8 space-y-4">
            <InfoCard icon={Mail} title="hello@bazionweb.com" text="General & quotes — replies within 1 business day" />
            <InfoCard icon={Phone} title="+254 700 123 456" text="Mon–Fri, 8:00–18:00 EAT" />
            <InfoCard icon={MapPin} title="Nairobi, Kenya" text="Kilimani · serving clients worldwide" />
            <InfoCard icon={MessageCircle} title="WhatsApp desk" text="Quick questions — 15–30 min engineer triage" />
          </div>
          <Reveal className="mt-6">
            <div className="rounded-2xl border border-bz-green/25 bg-bz-green/8 p-5 text-sm">
              <p className="flex items-center gap-2 font-semibold">
                <Clock size={15} className="text-bz-green" /> Our response promise
              </p>
              <ul className="mt-2.5 space-y-1.5 text-muted-foreground">
                <li>· Quotes & enquiries — within 1 business day</li>
                <li>· Support tickets (SLA) — P1 from 5 minutes</li>
                <li>· Emergency site rescue — triage in under 4 hours</li>
              </ul>
            </div>
          </Reveal>
          <Reveal className="mt-4">
            <div className="rounded-2xl border border-border/80 bg-card/70 p-5 text-sm text-muted-foreground">
              <p className="flex items-center gap-2 font-medium text-foreground">
                <ShieldCheck size={15} className="text-bz-azure" /> Existing client?
              </p>
              <p className="mt-1">
                Raise a ticket from your dashboard for SLA-tracked response —{" "}
                <a href="#/login" className="font-medium text-bz-azure hover:underline">sign in here</a>.
              </p>
            </div>
          </Reveal>
        </div>

        <Card className="bz-glow-card border-transparent shadow-none">
          <CardContent className="p-7">
            {sent ? (
              <div className="flex flex-col items-center py-14 text-center">
                <CheckCircle2 size={44} className="text-bz-green" />
                <h3 className="bz-display mt-4 text-2xl font-semibold">Request received</h3>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Your reference is <span className="font-semibold text-foreground">{sent}</span>. We&apos;ll reply
                  within one business day with a scoped quote.
                </p>
                <Button variant="outline" className="mt-6 rounded-full" onClick={() => setSent(null)}>
                  Send another request
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="c-name">
                    <Input id="c-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Wanjiru" />
                  </Field>
                  <Field label="Email" htmlFor="c-email">
                    <Input id="c-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@company.co.ke" />
                  </Field>
                  <Field label="Company / organization" htmlFor="c-company">
                    <Input id="c-company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Optional" />
                  </Field>
                  <Field label="Phone" htmlFor="c-phone">
                    <Input id="c-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+254 7XX XXX XXX" />
                  </Field>
                  <Field label="What do you need?" htmlFor="c-service">
                    <Select value={form.serviceInterest} onValueChange={(v) => setForm({ ...form, serviceInterest: v })}>
                      <SelectTrigger id="c-service"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {SERVICES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Budget range" htmlFor="c-budget">
                    <Select value={form.budget} onValueChange={(v) => setForm({ ...form, budget: v })}>
                      <SelectTrigger id="c-budget"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {BUDGETS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <Field label="Tell us more" htmlFor="c-message">
                  <Textarea id="c-message" required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="What are you building? What does success look like?" />
                </Field>
                <Button
                  type="submit"
                  size="lg"
                  className="bz-shine w-full rounded-full bg-gradient-to-r from-bz-royal to-bz-azure text-white hover:opacity-90"
                  disabled={loading}
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  {loading ? "Sending…" : "Send request"}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  By submitting you agree to our processing of this enquiry to prepare your quote. We never share your details.
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium">{label}</Label>
      {children}
    </div>
  );
}

function InfoCard({ icon: Icon, title, text }: { icon: typeof Mail; title: string; text: string }) {
  return (
    <div className="bz-card-hover flex items-start gap-4 rounded-2xl border border-border/80 bg-card/70 p-5">
      <span className="rounded-xl bg-gradient-to-br from-bz-royal/25 to-bz-cyan/15 p-2.5 text-bz-azure ring-1 ring-bz-azure/25">
        <Icon size={18} strokeWidth={1.8} />
      </span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
