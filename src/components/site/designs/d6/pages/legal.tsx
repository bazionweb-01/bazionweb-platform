"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Design 6 — LEGAL PAGES (legacy src/app/(public)/legal/{terms,privacy,sla,
// cookies,dpa}/page.tsx, exact port of all five documents).
// Adaptations: internal /legal/* anchors → D6Link (SPA routing); mailto and
// external http anchors stay plain <a>; unknown slug → NotFoundPage.
// ─────────────────────────────────────────────────────────────────────────────

import { D6Link as Link } from "../router";
import { Breadcrumbs } from "../ui";
import { NotFoundPage } from "./not-found";

// ─── Terms of Service ───────────────────────────────────────────────────────

const TERMS_LAST_UPDATED = "November 3, 2026";
const TERMS_EFFECTIVE_DATE = "November 3, 2026";

function TermsDoc() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="bg-[#0F172A] pt-32 pb-16">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Terms of Service" }]} />
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Legal & Agreement</span>
          <h1 className="text-4xl font-bold text-white mb-3">Terms of Service</h1>
          <p className="text-slate-400 text-sm">
            Last updated: {TERMS_LAST_UPDATED} · Effective: {TERMS_EFFECTIVE_DATE}
          </p>
        </div>
      </div>

      <div className="container-default max-w-3xl py-16">
        <div className="prose prose-slate max-w-none">
          <div className="card p-8 md:p-10 space-y-8">

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">1. Agreement to Terms</h2>
              <p className="text-slate-600 leading-relaxed">
                By accessing, subscribing to, or provisioning services through BazionWeb (&ldquo;Company&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;), you enter into a legally binding contract governed by these Terms of Service, our <Link href="/legal/privacy" className="text-[#2563EB] underline">Privacy Policy</Link>, <Link href="/legal/dpa" className="text-[#2563EB] underline">Data Processing Agreement (DPA)</Link>, and <Link href="/legal/sla" className="text-[#2563EB] underline">Service Level Agreement (SLA)</Link> under the laws of Kenya.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">2. Description of Managed Hosting Services</h2>
              <p className="text-slate-600 leading-relaxed mb-3">
                BazionWeb provides managed website and cloud hosting infrastructure, automated application deployments (Next.js, Node.js, Laravel, Python, Docker Compose), database services, SSL termination, and disaster recovery backups.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Specific technical resource allocations, server specifications, and support tiers are defined in your active subscription package.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">3. Resource Allocation & Container Limits</h2>
              <p className="text-slate-600 leading-relaxed mb-3">
                To guarantee high platform performance and protect multi-tenant integrity (&ldquo;noisy neighbor&rdquo; prevention):
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
                <li><strong>Cgroups v2 Resource Quotas:</strong> Each workload operates under strict CPU core and RAM allocations (e.g. 0.5 vCPU / 512 MB for Starter; 1.0 vCPU / 1024 MB for Business).</li>
                <li><strong>Out-of-Memory (OOM) Protection:</strong> Containers exceeding designated memory thresholds will trigger container restarts. Sustained excessive CPU consumption will be throttled.</li>
                <li><strong>Storage Use:</strong> Storage must be dedicated strictly to application code, active database records, and direct media assets. File-sharing repositories or personal streaming archives are strictly prohibited.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">4. Acceptable Use Policy (AUP)</h2>
              <p className="text-slate-600 leading-relaxed mb-2">You agree NOT to host, deploy, or facilitate:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
                <li>Malware, viruses, trojans, ransomware, phishing, or botnet command-and-control operations;</li>
                <li>Proof-of-work cryptocurrency mining or distributed hash computation;</li>
                <li>Unsolicited commercial bulk email (spam) or unauthenticated mail relay exploits;</li>
                <li>Copyright-infringing media, unlicensed software (warez), or illegal torrent trackers;</li>
                <li>Network disruption attacks, port scanning, or attempts at container breakout and host privilege escalation.</li>
              </ul>
              <p className="text-rose-600 text-xs font-semibold mt-2">
                Violation of the AUP results in immediate service suspension and termination without refund.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">5. Billing, Payments & Suspension</h2>
              <p className="text-slate-600 leading-relaxed mb-3">
                Hosting subscriptions are billed monthly or annually in advance in Kenyan Shillings (KES) for East African accounts and US Dollars (USD) for international clients. We accept Safaricom M-PESA, card payments via Paystack, and direct wire transfers.
              </p>
              <p className="text-slate-600 leading-relaxed text-sm">
                A seven (7) day grace period follows overdue invoices. On day 8, unpaid accounts are automatically suspended. If an account remains unpaid for thirty (30) days, the hosted container, database, and snapshots are permanently deprovisioned and deleted.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">6. Service Level Agreement (SLA)</h2>
              <p className="text-slate-600 leading-relaxed">
                We guarantee a 99.9% monthly uptime target for managed cloud infrastructure, excluding scheduled maintenance announced 48 hours in advance. Unplanned downtime qualifies for invoice credits (10% to 50% of monthly hosting fees) as specified in our <Link href="/legal/sla" className="text-[#2563EB] underline">SLA</Link>, which constitutes the sole remedy for downtime.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">7. Data Protection & International Transfers</h2>
              <p className="text-slate-600 leading-relaxed">
                BazionWeb operates in compliance with the Kenya Data Protection Act, 2019, acting in dual capacity as a Data Controller and Data Processor. By using our hosting services, you consent to our processing of personal data under our <Link href="/legal/privacy" className="text-[#2563EB] underline">Privacy Policy</Link> and <Link href="/legal/dpa" className="text-[#2563EB] underline">DPA</Link>, including international transfers to certified European and US data centers under Sections 48 and 49 of the Kenya Data Protection Act, 2019.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">8. Limitation of Liability</h2>
              <p className="text-slate-600 leading-relaxed">
                To the maximum extent permitted by Kenyan law, BazionWeb&apos;s aggregate liability for all claims arising out of or related to our services shall not exceed the total fees paid by you in the three (3) months preceding the claim. We are not liable for indirect, consequential, or punitive damages, including loss of business, data, or profits.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">9. Termination & Data Export</h2>
              <p className="text-slate-600 leading-relaxed">
                Either party may terminate services with thirty (30) days written notice. Upon termination, we provide a 30-day data export period for you to retrieve database dumps and file assets. On day 31, all data is permanently and irrevocably deleted.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">10. Governing Law</h2>
              <p className="text-slate-600 leading-relaxed">
                These terms are governed by the laws of Kenya. Any disputes shall first be resolved through good-faith negotiation, then mediation under the Nairobi Centre for International Arbitration (NCIA), and ultimately the competent courts of Nairobi, Kenya.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">11. Contact</h2>
              <p className="text-slate-600 leading-relaxed text-sm">
                Legal & Compliance: <a href="mailto:legal@bazionweb.com" className="text-[#2563EB]">legal@bazionweb.com</a><br />
                General Support: <a href="mailto:support@bazionweb.com" className="text-[#2563EB]">support@bazionweb.com</a>
              </p>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Privacy Policy ──────────────────────────────────────────────────────────

const PRIVACY_LAST_UPDATED = "November 3, 2026";

function PrivacyDoc() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="bg-[#0F172A] pt-32 pb-16">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Privacy Policy" }]} />
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Legal & Compliance</span>
          <h1 className="text-4xl font-bold text-white mb-3">Privacy Policy</h1>
          <p className="text-slate-400 text-sm">
            Last updated: {PRIVACY_LAST_UPDATED} · Compliant with Kenya Data Protection Act (2019) & GDPR (EU 2016/679)
          </p>
        </div>
      </div>

      <div className="container-default max-w-3xl py-16">
        <div className="card p-8 md:p-10 space-y-8 prose prose-slate max-w-none">

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">1. Who We Are & Our Regulatory Roles</h2>
            <p className="text-slate-600 leading-relaxed mb-3">
              BazionWeb (&ldquo;Company&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;), registered in Nairobi, Kenya, provides managed web hosting, cloud infrastructure, and application lifecycle platforms.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li>
                <strong>Data Controller:</strong> For personal data collected via bazionweb.com, the customer portal, client registrations, and Safaricom M-PESA billing records, BazionWeb determines the purpose and means of processing.
              </li>
              <li>
                <strong>Data Processor:</strong> When you deploy websites, databases, or container workloads on our servers, you act as the Data Controller, and BazionWeb acts as the Data Processor under our <Link href="/legal/dpa" className="text-[#2563EB] underline">Data Processing Agreement (DPA)</Link>.
              </li>
            </ul>
            <p className="text-slate-600 text-sm mt-3">
              Data Protection Contact: <a href="mailto:privacy@bazionweb.com" className="text-[#2563EB]">privacy@bazionweb.com</a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">2. Personal Data We Collect</h2>
            <div className="overflow-x-auto not-prose">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-700">Category</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-700">Specific Data</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-700">Statutory Basis (Kenya DPA Sec 30)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ["Account Identity", "Full name, email address, phone number, company name", "Performance of Contract"],
                    ["Payment & Billing", "M-PESA phone number, M-PESA Receipt ID, CheckoutRequestID, card tokens, tax invoices", "Performance of Contract / Legal Obligation"],
                    ["Authentication", "Salted scrypt password hashes, MFA tokens, API authorization keys", "Performance of Contract"],
                    ["Security & Telemetry", "IP address, HTTP request headers, Traefik edge routing logs, firewall fail2ban events", "Legitimate Interest (Cybersecurity)"],
                    ["Customer Support", "Helpdesk tickets, incident logs, diagnostics", "Performance of Contract"],
                    ["Client Workloads", "Databases, uploads, container environments hosted on behalf of clients", "Data Processing Agreement (Processor capacity)"],
                  ].map(([cat, data, basis]) => (
                    <tr key={cat}>
                      <td className="px-4 py-3 font-medium text-slate-800">{cat}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{data}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          {basis}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">3. Technical & Organizational Security Measures</h2>
            <p className="text-slate-600 leading-relaxed mb-3">
              In accordance with Section 41 of the Kenya Data Protection Act and Article 32 of GDPR, we maintain robust defense-in-depth safeguards:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 not-prose">
              {[
                ["Container Isolation", "Strict Linux cgroups v2 resource limits and unprivileged container users (UID 1001)"],
                ["Encryption in Transit", "Enforced TLS 1.3 / 1.2 with HSTS for all public routing and API communications"],
                ["Encrypted Off-Site Backups", "Automated hourly/daily snapshots encrypted with client-side AES-256 via Restic"],
                ["Access Security", "Hardware MFA and SSH key authentication required; zero direct root password access"],
                ["Network Segmentation", "Isolated Docker bridge networks preventing inter-tenant cross-talk"],
                ["Data Masking", "Customer MSISDN mobile numbers masked (+254 7****1234) in non-essential audit logs"],
              ].map(([title, desc]) => (
                <div key={title} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div className="text-sm font-bold text-slate-900 mb-1">{title}</div>
                  <div className="text-xs text-slate-600 leading-relaxed">{desc}</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">4. International Transfers & Sub-Processors</h2>
            <p className="text-slate-600 leading-relaxed mb-3">
              Pursuant to Sections 48 and 49 of the Kenya Data Protection Act, 2019, transfers outside Kenya are governed by adequate data protection frameworks, Standard Contractual Clauses (SCCs), and strong encryption:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li><strong>Leaseweb B.V. (Netherlands/Germany):</strong> VPS worker nodes & compute infrastructure (EU GDPR Adequacy).</li>
              <li><strong>Hetzner Online GmbH (Germany):</strong> Secondary compute and failover capacity (EU GDPR Adequacy).</li>
              <li><strong>Backblaze Inc. (USA):</strong> Off-site disaster recovery storage (AES-256 client-encrypted snapshots prior to upload).</li>
              <li><strong>Cloudflare Inc. (Global Edge):</strong> Edge proxy, DDoS mitigation, and DNS security.</li>
              <li><strong>Safaricom PLC (Kenya):</strong> In-country M-PESA mobile billing gateway.</li>
              <li><strong>Paystack Payments (Kenya/Nigeria):</strong> PCI-DSS Level 1 certified payment processing.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">5. Data Retention & Destruction Schedule</h2>
            <p className="text-slate-600 leading-relaxed">
              We retain personal data strictly for as long as necessary:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li><strong>Active Client Accounts:</strong> Retained for contract duration plus 7 years for Kenya Revenue Authority (KRA) tax compliance.</li>
              <li><strong>Cancelled / Terminated Hosting Workloads:</strong> Retained in a dormant state for 30 calendar days to allow full data export, after which all volumes, databases, and snapshots are permanently and irrevocably shredded.</li>
              <li><strong>Server & Access Logs:</strong> Retained for 12 months for security and fraud auditing, then automatically purged.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">6. Your Statutory Rights (Section 26, Kenya DPA)</h2>
            <p className="text-slate-600 leading-relaxed mb-3">
              You possess enforceable rights regarding your personal information:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li><strong>Right to be informed:</strong> Clear disclosure of all collection and processing activities.</li>
              <li><strong>Right of access:</strong> Obtain confirmation and copies of personal data held about you.</li>
              <li><strong>Right to rectification:</strong> Correct inaccurate or incomplete records without delay.</li>
              <li><strong>Right to erasure:</strong> Request deletion where statutory retention grounds no longer apply.</li>
              <li><strong>Right to object or restrict processing:</strong> Restrict processing or opt-out of marketing.</li>
              <li><strong>Right to data portability:</strong> Receive your data in a structured, machine-readable format.</li>
            </ul>
            <p className="text-slate-600 text-sm mt-3">
              To exercise your statutory rights, email <a href="mailto:privacy@bazionweb.com" className="text-[#2563EB]">privacy@bazionweb.com</a>. We fulfill requests within thirty (30) days without charge.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">7. Mandatory 72-Hour Breach Notification</h2>
            <p className="text-slate-600 leading-relaxed">
              In accordance with Section 43 of the Kenya Data Protection Act, in the event of an unauthorized security breach affecting personal data, BazionWeb will notify the Office of the Data Protection Commissioner (ODPC) within seventy-two (72) hours of confirmation, and promptly notify affected customers in writing with remedial actions and impact mitigation details.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">8. Regulatory Contacts & Complaints</h2>
            <p className="text-slate-600 leading-relaxed">
              If you have concerns regarding our data handling, please contact our Data Protection Team at <a href="mailto:privacy@bazionweb.com" className="text-[#2563EB]">privacy@bazionweb.com</a>.
            </p>
            <p className="text-slate-600 leading-relaxed mt-2 text-sm">
              You also have the statutory right to file a complaint directly with the national regulator:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1 not-prose mt-2">
              <div className="font-bold text-slate-900">Office of the Data Protection Commissioner (ODPC) Kenya</div>
              <div>Britam Tower, 12th Floor, Hospital Road, Upper Hill, Nairobi</div>
              <div>P.O. Box 30920 - 00100, Nairobi, Kenya</div>
              <div>Email: <a href="mailto:complaints@odpc.go.ke" className="text-[#2563EB]">complaints@odpc.go.ke</a> | Website: <a href="https://www.odpc.go.ke" target="_blank" rel="noopener noreferrer" className="text-[#2563EB]">www.odpc.go.ke</a></div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}

// ─── Service Level Agreement ────────────────────────────────────────────────

function SlaDoc() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="bg-[#0F172A] pt-32 pb-16">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Service Level Agreement" }]} />
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Legal</span>
          <h1 className="text-4xl font-bold text-white mb-3">Service Level Agreement</h1>
          <p className="text-slate-400 text-sm">Version 1.0 · Effective June 1, 2025 · Applies to all active subscriptions</p>
        </div>
      </div>

      <div className="container-default max-w-3xl py-16 space-y-8">
        <div className="card p-8 md:p-10 space-y-8">

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-4">1. Uptime Guarantee by Plan</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-[#0F172A] text-white">
                    <th className="text-left px-4 py-3 font-semibold">Plan</th>
                    <th className="text-left px-4 py-3 font-semibold">Monthly Uptime SLA</th>
                    <th className="text-left px-4 py-3 font-semibold">Max Downtime/mo</th>
                    <th className="text-left px-4 py-3 font-semibold">Service Credit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ["Starter", "99.9%", "43.8 minutes", "5% of monthly fee"],
                    ["Growth", "99.95%", "21.9 minutes", "10% of monthly fee"],
                    ["Business", "99.95%", "21.9 minutes", "15% of monthly fee"],
                    ["Enterprise", "99.99%", "4.3 minutes", "25% of monthly fee"],
                  ].map(([plan, sla, downtime, credit]) => (
                    <tr key={plan} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-[#0F172A]">{plan}</td>
                      <td className="px-4 py-3 font-mono text-[#22C55E]">{sla}</td>
                      <td className="px-4 py-3 text-slate-600">{downtime}</td>
                      <td className="px-4 py-3 text-slate-600">{credit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-4">2. Support Response Times</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-[#0F172A] text-white">
                    <th className="text-left px-4 py-3 font-semibold">Priority</th>
                    <th className="text-left px-4 py-3 font-semibold">Definition</th>
                    <th className="text-left px-4 py-3 font-semibold">Starter</th>
                    <th className="text-left px-4 py-3 font-semibold">Growth</th>
                    <th className="text-left px-4 py-3 font-semibold">Business</th>
                    <th className="text-left px-4 py-3 font-semibold">Enterprise</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ["P1 — Critical", "Site completely down or payment processing broken", "1 hour", "30 min", "15 min", "5 min"],
                    ["P2 — High", "Major feature broken; significant user impact", "4 hours", "2 hours", "1 hour", "30 min"],
                    ["P3 — Normal", "Minor feature broken; workaround available", "1 business day", "4 hours", "4 hours", "2 hours"],
                    ["P4 — Low", "Cosmetic issue; enhancement; general question", "2 business days", "1 business day", "8 hours", "4 hours"],
                  ].map(([priority, def, s, g, b, e]) => (
                    <tr key={priority} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-[#0F172A] whitespace-nowrap">{priority}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs max-w-[200px]">{def}</td>
                      <td className="px-4 py-3 text-slate-600">{s}</td>
                      <td className="px-4 py-3 text-slate-600">{g}</td>
                      <td className="px-4 py-3 text-slate-600">{b}</td>
                      <td className="px-4 py-3 text-slate-600">{e}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">3. Exclusions</h2>
            <p className="text-slate-600 mb-3">The SLA does not apply during:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li>Scheduled maintenance (notified ≥72 hours in advance)</li>
              <li>Emergency security patches (notified as soon as practicable)</li>
              <li>Force majeure events (natural disasters, war, major internet backbone failures)</li>
              <li>Downtime caused by client actions, third-party integrations, or content</li>
              <li>DNS propagation periods during initial setup or domain transfers</li>
              <li>Cloudflare or upstream provider outages beyond our control</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">4. How Service Credits Work</h2>
            <p className="text-slate-600 leading-relaxed">
              Credits are applied automatically to your next invoice — you do not need to request them. Our monitoring system (Uptime Kuma) calculates downtime and triggers credit calculation at month-end. Credits are capped per plan percentage and are the sole remedy for uptime failures. Credits are non-refundable as cash.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">5. Monitoring & Measurement</h2>
            <p className="text-slate-600 leading-relaxed">
              Uptime is measured by Uptime Kuma checking your site at 60-second intervals from our monitoring server. A site is considered &ldquo;down&rdquo; when three consecutive checks fail with a non-2xx/3xx response. Status is visible at <a href="https://status.bazionweb.com" className="text-[#2563EB]">status.bazionweb.com</a>.
            </p>
          </section>

        </div>
      </div>
    </div>
  );
}

// ─── Cookie Policy ───────────────────────────────────────────────────────────

function CookiesDoc() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="bg-[#0F172A] pt-32 pb-16">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Cookie Policy" }]} />
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Legal</span>
          <h1 className="text-4xl font-bold text-white mb-3">Cookie Policy</h1>
          <p className="text-slate-400 text-sm">Last updated: June 1, 2025</p>
        </div>
      </div>
      <div className="container-default max-w-3xl py-16">
        <div className="card p-8 md:p-10 space-y-8">
          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">What Cookies We Use</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-4 py-2 font-semibold text-slate-700">Cookie</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-700">Type</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-700">Purpose</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-700">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ["bw_session", "Strictly Necessary", "Portal authentication session", "24 hours"],
                    ["bw_csrf", "Strictly Necessary", "CSRF protection token", "Session"],
                    ["ph_distinct_id", "Analytics (Opt-in)", "PostHog user analytics", "1 year"],
                    ["ph_session", "Analytics (Opt-in)", "PostHog session tracking", "30 min"],
                    ["cf_clearance", "Strictly Necessary", "Cloudflare bot protection", "30 min"],
                  ].map(([name, type, purpose, duration]) => (
                    <tr key={name}>
                      <td className="px-4 py-3 font-mono text-xs text-[#2563EB]">{name}</td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs ${type.includes("Strictly") ? "badge-blue" : "badge-yellow"}`}>
                          {type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{purpose}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">Your Choices</h2>
            <p className="text-slate-600 leading-relaxed">
              Strictly necessary cookies cannot be disabled as they are required for the portal to function. You can opt out of analytics cookies via our cookie consent banner or by contacting <a href="mailto:privacy@bazionweb.com" className="text-[#2563EB]">privacy@bazionweb.com</a>. Disabling analytics cookies does not affect your service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">Third-Party Cookies</h2>
            <p className="text-slate-600 leading-relaxed">
              We use Cloudflare for security and CDN. Their cookies (cf_clearance) are strictly necessary and governed by Cloudflare&apos;s privacy policy. We do not use advertising or social media tracking cookies.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

// ─── Data Processing Agreement ───────────────────────────────────────────────

const DPA_LAST_UPDATED = "November 3, 2026";

function DpaDoc() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="bg-[#0F172A] pt-32 pb-16">
        <div className="container-default max-w-3xl">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Data Processing Agreement" }]} />
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#14B8A6] mb-4">Legal & Compliance</span>
          <h1 className="text-4xl font-bold text-white mb-3">Data Processing Agreement</h1>
          <p className="text-slate-400 text-sm">
            Version 2.0 · Effective: {DPA_LAST_UPDATED} · Kenya DPA 2019 (Sec. 30) & GDPR (Art. 28) Compliant
          </p>
        </div>
      </div>

      <div className="container-default max-w-3xl py-16">
        <div className="card p-8 md:p-10 space-y-8 prose prose-slate max-w-none">

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 not-prose">
            <p className="text-sm text-[#1E40AF] font-medium leading-relaxed">
              This Data Processing Agreement (&ldquo;DPA&rdquo;) forms an integral part of the BazionWeb Service Agreement. It governs all processing of personal data by BazionWeb (as Data Processor) on behalf of our clients (as Data Controllers) within our managed hosting and cloud deployment infrastructure.
            </p>
          </div>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">1. Parties & Capacities</h2>
            <p className="text-slate-600 leading-relaxed">
              <strong>Data Controller:</strong> The Client, as identified in the Service Order or customer portal account.<br />
              <strong>Data Processor:</strong> BazionWeb, registered in Nairobi, Kenya (acting in dual capacity as Data Controller and Data Processor under the Kenya Data Protection Act 2019).<br />
              This DPA supplements the Hosting Terms of Service and supersedes any conflicting terms regarding personal data processing.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">2. Subject Matter & Processing Scope</h2>
            <p className="text-slate-600 leading-relaxed mb-3">
              BazionWeb processes personal data solely to provide, operate, and maintain the contracted hosting and deployment services, including:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li>Hosting customer databases (PostgreSQL, MariaDB) and Docker application workloads;</li>
              <li>Performing automated, client-side encrypted off-site backups via Restic to Backblaze B2;</li>
              <li>Managing edge proxy routing, domain SSL termination, and DDoS mitigation via Traefik and Cloudflare;</li>
              <li>Collecting server health and error telemetry for performance and uptime guarantees;</li>
              <li>Executing customer-directed application deployments, rollbacks, and software upgrades.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">3. Processor Obligations (Kenya DPA Sec. 30)</h2>
            <p className="text-slate-600 leading-relaxed mb-2">BazionWeb covenants and agrees to:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li><strong>Documented Instructions:</strong> Process personal data strictly on documented instructions from the Controller;</li>
              <li><strong>Confidentiality:</strong> Ensure all engineers and staff authorized to access systems are bound by written non-disclosure obligations;</li>
              <li><strong>Security Measures:</strong> Implement technical and organizational security controls pursuant to Section 41 of the Kenya DPA (cgroups v2 container isolation, TLS 1.3, AES-256 backup encryption);</li>
              <li><strong>Sub-Processor Governance:</strong> Engage only vetted sub-processors under binding written agreements;</li>
              <li><strong>Data Subject Assistance:</strong> Provide technical tooling to enable the Controller to fulfill data subject requests under Section 26 of the Act (Access, Rectification, Erasure, Portability);</li>
              <li><strong>Breach Notification:</strong> Notify the Controller in writing within <strong>forty-eight (48) hours</strong> of confirming any personal data breach affecting hosted workloads;</li>
              <li><strong>Return and Deletion:</strong> Provide a 30-day export window upon service cancellation, followed by permanent, irreversible deletion of all container volumes and databases;</li>
              <li><strong>Audits & Records:</strong> Maintain processing records and make available all information necessary to demonstrate compliance.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">4. Technical & Organizational Safeguards (Kenya DPA Sec. 41)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 not-prose">
              {[
                ["Container Isolation", "Independent Linux namespaces, cgroups v2 resource quotas, non-root user execution"],
                ["Encryption at Rest", "AES-256 encryption applied to off-site database and filesystem backup snapshots"],
                ["Encryption in Transit", "Strict TLS 1.3 / 1.2 with HSTS across all public and internal communications"],
                ["Privileged Access", "SSH key authentication, hardware MFA, and strict IP whitelisting for infrastructure nodes"],
                ["Automated DR", "Hourly/daily encrypted snapshots to independent S3 storage targeting RPO ≤ 15 min"],
                ["Network Defense", "Isolated Docker bridge networks, UFW DOCKER-USER firewall rules, and Fail2ban"],
              ].map(([measure, detail]) => (
                <div key={measure} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="font-semibold text-[#0F172A] text-sm mb-1">{measure}</div>
                  <div className="text-xs text-slate-600">{detail}</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">5. Sub-Processors & International Transfers</h2>
            <p className="text-slate-600 leading-relaxed mb-3">
              The Controller authorizes the following infrastructure sub-processors in accordance with Sections 48 and 49 of the Kenya Data Protection Act, 2019:
            </p>
            <div className="overflow-x-auto not-prose">
              <table className="min-w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">Sub-Processor</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">Jurisdiction</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">Role</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">Transfer Safeguards</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ["Leaseweb B.V.", "Netherlands / Germany", "Primary VPS worker compute nodes", "EU GDPR Adequacy / Binding DPA"],
                    ["Hetzner Online GmbH", "Germany (EU)", "Secondary compute & failover", "EU GDPR Adequacy / Binding DPA"],
                    ["Backblaze Inc.", "California, USA", "S3 encrypted off-site backup storage", "Client-side AES-256 + SCCs"],
                    ["Cloudflare Inc.", "Global Edge / USA", "Authoritative DNS, Edge WAF & CDN", "Standard Contractual Clauses (SCCs)"],
                    ["Safaricom PLC", "Nairobi, Kenya", "M-PESA mobile billing gateway", "In-Country (Kenya)"],
                  ].map(([sp, jur, role, safe]) => (
                    <tr key={sp}>
                      <td className="px-3 py-2 font-medium text-slate-800">{sp}</td>
                      <td className="px-3 py-2 text-slate-600">{jur}</td>
                      <td className="px-3 py-2 text-slate-600">{role}</td>
                      <td className="px-3 py-2 text-slate-500">{safe}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-slate-500 text-xs mt-3">
              BazionWeb provides thirty (30) days advance notice for any intended changes to sub-processors.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">6. Requesting a Countersigned DPA</h2>
            <p className="text-slate-600 leading-relaxed">
              Corporate clients, financial institutions, and organizations requiring an individually executed and countersigned copy of this DPA for statutory compliance may email <a href="mailto:legal@bazionweb.com" className="text-[#2563EB]">legal@bazionweb.com</a>. Countersigned agreements are processed within three (3) business days.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3">7. Governing Law</h2>
            <p className="text-slate-600 leading-relaxed">
              This DPA is governed by the laws of Kenya. Disputes shall be resolved under the jurisdiction of the competent courts of Nairobi, Kenya, without limiting the right of any party to petition the Office of the Data Protection Commissioner (ODPC).
            </p>
          </section>

        </div>
      </div>
    </div>
  );
}

// ─── Dispatcher ───────────────────────────────────────────────────────────────

export function LegalPage({ slug }: { slug: string }) {
  switch (slug) {
    case "terms":
      return <TermsDoc />;
    case "privacy":
      return <PrivacyDoc />;
    case "sla":
      return <SlaDoc />;
    case "cookies":
      return <CookiesDoc />;
    case "dpa":
      return <DpaDoc />;
    default:
      return <NotFoundPage />;
  }
}
