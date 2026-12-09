"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — CONTACT PAGE (legacy src/app/(public)/contact/page.tsx +
// components/sections/ContactForm.tsx, exact UI port).
// Adaptations: the form submits to OUR /api/public/leads contract
// (reference "LEAD-XXXX" on success); plan options + prices come from the
// d6 catalog; useSearchParams → useD6SearchParams.
// ─────────────────────────────────────────────────────────────────────────────

import { Suspense, useState, useEffect } from "react";
import { Mail, Phone, MapPin, Clock, Calendar, Send, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useD6SearchParams } from "../router";
import { Breadcrumbs, JsonLd, WhatsAppIcon } from "../ui";
import { buildWhatsAppLink, SITE_CONTACT, useD6Market } from "../lib";
import { useD6Catalog } from "../catalog";

const contactMethods = [
  {
    icon: WhatsAppIcon,
    iconClass: "text-[#25D366]",
    label: "Chat on WhatsApp",
    value: SITE_CONTACT.whatsappDisplay,
    href: buildWhatsAppLink("Hello BazionWeb, I'd like to ask about a project."),
    sub: "Fastest response · Mon–Sat",
  },
  {
    icon: Mail,
    iconClass: "text-[#2563EB]",
    label: "Email us",
    value: SITE_CONTACT.email,
    href: `mailto:${SITE_CONTACT.email}`,
    sub: "We reply within 24 hours",
  },
  {
    icon: Phone,
    iconClass: "text-[#2563EB]",
    label: "Call us",
    value: SITE_CONTACT.phoneDisplay,
    href: SITE_CONTACT.phoneHref,
    sub: "Mon–Fri, 8am–6pm (UTC+3)",
  },
];

// ─── ContactForm (legacy components/sections/ContactForm.tsx) ────────────────

type FormState = "idle" | "submitting" | "success" | "error";

interface FormData {
  name: string;
  email: string;
  company: string;
  phone: string;
  plan: string;
  service: string;
  message: string;
  urgent: boolean;
}

const initialData: FormData = {
  name: "",
  email: "",
  company: "",
  phone: "",
  plan: "",
  service: "",
  message: "",
  urgent: false,
};

function ContactForm() {
  const { market, marketDef } = useD6Market();
  const isKe = market === "kenya";
  const { carePlans } = useD6Catalog();
  const searchParams = useD6SearchParams();
  const [form, setForm] = useState<FormData>(initialData);
  const [state, setState] = useState<FormState>("idle");
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    const serviceParam = searchParams.get("service");
    const planParam = searchParams.get("plan") || searchParams.get("package");
    if (serviceParam || planParam) {
      setForm(prev => ({
        ...prev,
        service: serviceParam ? serviceParam : prev.service,
        plan: planParam ? planParam : prev.plan,
      }));
    }
  }, [searchParams]);

  function validate(): boolean {
    const e: Partial<FormData> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.message.trim()) e.message = "Tell us a bit about your website or needs";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setState("submitting");
    try {
      const res = await fetch("/api/v1/public/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          company: form.company.trim() || null,
          phone: form.phone.trim() || null,
          country: marketDef.shortName,
          serviceInterest: form.service || form.plan || "General Inquiry",
          budgetKes: null,
          message: `${form.urgent ? "[URGENT] " : ""}${form.message}${form.plan ? ` (Plan: ${form.plan})` : ""}`,
          source: "d6-contact",
        }),
      });

      const data = (await res.json()) as { ok?: boolean; reference?: string };

      if (!res.ok || !data.ok) {
        throw new Error("Failed to submit message");
      }

      setReference(data.reference ?? null);
      setState("success");
    } catch {
      setState("error");
    }
  }

  function field(id: keyof FormData) {
    return {
      value: form[id] as string,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm(prev => ({ ...prev, [id]: e.target.value })),
      className: `input${errors[id] ? " input-error" : ""}`,
    };
  }

  if (state === "success") {
    return (
      <div className="card p-10 text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-[#22C55E]" />
        </div>
        <h3 className="text-xl font-bold text-[#0F172A]">Message received!</h3>
        {reference && (
          <p className="text-sm font-bold text-[#2563EB]">
            Reference: {reference}
          </p>
        )}
        <p className="text-slate-500 max-w-sm">
          We&apos;ll review your submission and get back to you within 24 hours (usually faster).
        </p>
        <button
          onClick={() => { setForm(initialData); setReference(null); setState("idle"); }}
          className="btn-secondary mt-2"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className="card p-8">
      <h2 className="text-xl font-bold text-[#0F172A] mb-2">Request a free assessment</h2>
      <p className="text-sm text-slate-500 mb-8">
        Fill in what you know — we&apos;ll follow up with any questions.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Name + Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="label">Full name <span className="text-red-400">*</span></label>
            <input id="name" type="text" placeholder="Your name" {...field("name")} />
            {errors.name && <p className="text-xs text-[#EF4444] mt-1">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="email" className="label">Email address <span className="text-red-400">*</span></label>
            <input id="email" type="email" placeholder="you@company.com" {...field("email")} />
            {errors.email && <p className="text-xs text-[#EF4444] mt-1">{errors.email}</p>}
          </div>
        </div>

        {/* Company + Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="company" className="label">Company / organisation</label>
            <input id="company" type="text" placeholder="Your business name" {...field("company")} />
          </div>
          <div>
            <label htmlFor="phone" className="label">Phone number</label>
            <input id="phone" type="tel" placeholder="+1 555 123 4567" {...field("phone")} />
          </div>
        </div>

        {/* Plan + Service interest */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="plan" className="label">Plan interest</label>
            <select id="plan" {...field("plan")}>
              <option value="">Select a plan…</option>
              {carePlans.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} — {isKe ? p.kenyaPrice : p.intlPrice}
                </option>
              ))}
              <option value="unsure">Not sure yet</option>
            </select>
          </div>
          <div>
            <label htmlFor="service" className="label">Primary service needed</label>
            <select id="service" {...field("service")}>
              <option value="">Select a service…</option>
              <option value="new-website">Build a new website</option>
              <option value="hosting">Hosting & management only</option>
              <option value="migration">Migrate existing website</option>
              <option value="security">Security audit/fix</option>
              <option value="performance">Performance optimization</option>
              <option value="maintenance">Ongoing maintenance</option>
              <option value="other">Something else</option>
            </select>
          </div>
        </div>

        {/* Message */}
        <div>
          <label htmlFor="message" className="label">Tell us about your website <span className="text-red-400">*</span></label>
          <textarea
            id="message"
            rows={5}
            placeholder="What does your website do? What problems are you running into? What would success look like?"
            {...field("message")}
          />
          {errors.message && <p className="text-xs text-[#EF4444] mt-1">{errors.message}</p>}
        </div>

        {/* Urgent flag */}
        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={form.urgent}
            onChange={e => setForm(prev => ({ ...prev, urgent: e.target.checked }))}
            className="w-4 h-4 accent-[#2563EB] rounded"
          />
          <span className="text-sm text-slate-600 group-hover:text-[#0F172A] transition-colors">
            This is urgent — I need a response within 4 hours
          </span>
        </label>

        {state === "error" && (
          <div className="flex items-center gap-2 p-4 bg-red-50 rounded-xl text-sm text-red-600">
            <AlertCircle className="w-4 h-4 shrink-0" />
            Something went wrong. Please try again or email us directly at hello@bazionweb.com
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={state === "submitting"}
            className="btn-primary w-full py-3.5 text-base disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {state === "submitting" ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                Send message
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
          <p className="text-xs text-slate-400 text-center mt-3">
            By submitting, you agree to our Privacy Policy. We never share your data.
          </p>
        </div>
      </form>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export function ContactPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact BazionWeb",
          url: "https://bazionweb.com/contact",
          description: "Get in touch for a free website assessment, custom software consultation, or e-commerce quote.",
          mainEntity: {
            "@type": "Organization",
            name: "BazionWeb",
            email: SITE_CONTACT.email,
            telephone: SITE_CONTACT.phoneE164,
            contactPoint: {
              "@type": "ContactPoint",
              email: SITE_CONTACT.email,
              telephone: SITE_CONTACT.phoneE164,
              contactType: "customer support and sales",
              availableLanguage: ["English", "Swahili"],
            },
          },
        }}
      />
      {/* Header */}
      <section className="section bg-[#0F172A] pt-32">
        <div className="container-default">
          <div className="max-w-2xl">
            <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Contact" }]} />
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">
              Get In Touch
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Let&apos;s talk about your website
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              Whether you need a new website, better hosting, or full lifecycle management —
              we&apos;ll give you an honest assessment and a clear plan. No sales pressure.
            </p>
          </div>
        </div>
      </section>

      {/* Main content */}
      <section className="section bg-[#F8FAFC]">
        <div className="container-default">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Sidebar */}
            <div className="space-y-6">
              {/* Contact methods */}
              <div className="card p-6">
                <h2 className="font-bold text-[#0F172A] mb-5">Contact options</h2>
                <div className="space-y-5">
                  {contactMethods.map(m => (
                    <a
                      key={m.label}
                      href={m.href}
                      className="flex items-start gap-3 group"
                    >
                      <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
                        <m.icon className={`w-4 h-4 ${m.iconClass ?? "text-[#2563EB]"}`} />
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 mb-0.5">{m.label}</div>
                        <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">{m.value}</div>
                        <div className="text-xs text-slate-400">{m.sub}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Response SLA */}
              <div className="card p-6 border-l-4 border-[#14B8A6]">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-[#14B8A6]" />
                  <span className="font-semibold text-[#0F172A] text-sm">Our promise</span>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Every quote request receives a response within <strong className="text-[#0F172A]">24 business hours</strong>.
                  Urgent enquiries marked as such are responded to within 4 hours.
                </p>
              </div>

              {/* Location */}
              <div className="card p-6">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-[#2563EB]" />
                  <span className="font-semibold text-[#0F172A] text-sm">Remote-first, worldwide</span>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed">
                  We serve clients across the globe. Remote-first team with video meetings in your timezone.
                </p>
              </div>

              {/* Office hours */}
              <div className="card p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-[#2563EB]" />
                  <span className="font-semibold text-[#0F172A] text-sm">Office hours</span>
                </div>
                <div className="space-y-1.5 text-sm">
                  {[
                    { day: "Mon – Fri", hours: "8:00am – 6:00pm (UTC+3)" },
                    { day: "Saturday", hours: "9:00am – 1:00pm (UTC+3)" },
                    { day: "Sunday", hours: "Emergency only" },
                  ].map(h => (
                    <div key={h.day} className="flex justify-between">
                      <span className="text-slate-400">{h.day}</span>
                      <span className="font-medium text-[#0F172A]">{h.hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <Suspense
                fallback={
                  <div className="card p-6 text-sm text-slate-400">Loading contact form…</div>
                }
              >
                <ContactForm />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
