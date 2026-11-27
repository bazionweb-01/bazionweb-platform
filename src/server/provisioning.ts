import { db } from "@/lib/db";
import { audit } from "@/server/auth";

// ─── Unified platform module catalog ────────────────────────────────────────
// Consolidated from the platform repo's runtime module policy (11 modules)
// plus the commercial services that BazionWeb sells (CRM, billing, support,
// vault, projects) — now first-class citizens of one unified catalog.

export type ModuleDef = {
  id: string;
  name: string;
  description: string;
  required: boolean; // platform-required, always on
  tenantAssignable: boolean;
  defaultEnabled: boolean;
  group: string;
};

export const MODULE_CATALOG: ModuleDef[] = [
  { id: "platform-identity", name: "Identity & Access", description: "Users, roles, sessions, organizations and sign-in security.", required: true, tenantAssignable: false, defaultEnabled: true, group: "Platform" },
  { id: "audit", name: "Audit Trail", description: "Append-only audit log of every action across the platform.", required: true, tenantAssignable: false, defaultEnabled: true, group: "Platform" },
  { id: "notifications", name: "Notifications", description: "Email and in-app notification delivery with templates.", required: true, tenantAssignable: false, defaultEnabled: true, group: "Platform" },
  { id: "website-content", name: "Site Content (CMS)", description: "Pages, blocks, publishing and rollback for client sites.", required: false, tenantAssignable: true, defaultEnabled: true, group: "Website" },
  { id: "forms-leads", name: "Forms & Enquiries", description: "Public contact forms, enquiry inbox and privacy controls.", required: false, tenantAssignable: true, defaultEnabled: true, group: "Website" },
  { id: "media-storage", name: "Media Library", description: "Image and document storage with optimization and quotas.", required: false, tenantAssignable: true, defaultEnabled: true, group: "Website" },
  { id: "analytics", name: "Analytics", description: "Privacy-aware page views and conversion analytics.", required: false, tenantAssignable: true, defaultEnabled: true, group: "Growth" },
  { id: "contacts-crm", name: "Contacts CRM", description: "Customer records pipeline for enquiries and clients.", required: false, tenantAssignable: true, defaultEnabled: false, group: "Growth" },
  { id: "commerce", name: "Commerce", description: "Products, carts, checkout and orders for client storefronts.", required: false, tenantAssignable: true, defaultEnabled: false, group: "Commerce" },
  { id: "church-ministry", name: "Church Ministry", description: "Members, attendance, giving, events, sermons and groups.", required: false, tenantAssignable: true, defaultEnabled: false, group: "Verticals" },
  { id: "education-ums", name: "Education UMS", description: "Students, programs, admissions, grades and finance.", required: false, tenantAssignable: true, defaultEnabled: false, group: "Verticals" },
  { id: "support-desk", name: "Support Desk", description: "SLA-tracked tickets with priorities and assignment.", required: false, tenantAssignable: true, defaultEnabled: true, group: "Operations" },
  { id: "projects", name: "Project Delivery", description: "Build projects, milestones, tasks and approvals.", required: false, tenantAssignable: true, defaultEnabled: true, group: "Operations" },
  { id: "credential-vault", name: "Credential Vault", description: "AES-256-GCM encrypted credentials with audited reveals.", required: false, tenantAssignable: true, defaultEnabled: true, group: "Operations" },
];

export function moduleDefaultsForTenantType(type: string): string[] {
  const base = MODULE_CATALOG.filter((m) => m.defaultEnabled).map((m) => m.id);
  const vertical: Record<string, string[]> = {
    CHURCH: ["church-ministry"],
    EDUCATION: ["education-ums"],
    ECOMMERCE: ["commerce"],
  };
  return [...new Set([...base, ...(vertical[type] ?? [])])];
}

// ─── Tenant provisioning (self-serve registration) ───────────────────────────

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

export async function createProvisionedTenant(input: {
  name: string;
  type: string;
  ownerName: string;
  contactEmail: string;
  contactPhone?: string;
  country?: string;
  ownerId: string;
  status?: string;
  planTier?: string;
}): Promise<{ tenantId: string; slug: string }> {
  let slug = slugify(input.name) || `org-${Date.now()}`;
  const clash = await db.tenant.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const tenant = await db.tenant.create({
    data: {
      slug,
      name: input.name,
      type: input.type,
      status: input.status ?? "PROVISIONING",
      ownerName: input.ownerName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      country: input.country ?? "Kenya",
      planTier: input.planTier ?? "STARTER",
    },
  });

  await db.tenantMember.create({
    data: { tenantId: tenant.id, userId: input.ownerId, role: "OWNER" },
  });

  await db.tenantDomain.create({
    data: {
      tenantId: tenant.id,
      hostname: `${slug}.preview.bazionweb.com`,
      verified: true,
      status: "ACTIVE",
    },
  });

  await db.moduleEntitlement.createMany({
    data: moduleDefaultsForTenantType(input.type).map((moduleId) => ({
      tenantId: tenant.id,
      moduleId,
      enabled: true,
    })),
  });

  await db.provisioningOperation.create({
    data: {
      tenantId: tenant.id,
      offerCode: "self-serve-registration",
      externalOrder: `REG-${tenant.id.slice(0, 8).toUpperCase()}`,
      status: "CONFIGURING_INSTALLATION",
      currentStep: "configure_installation",
      fingerprint: `fp-${tenant.id.slice(4, 12)}`,
    },
  });

  await audit({
    tenantId: tenant.id,
    actorName: "system",
    action: "tenant.provisioned",
    resourceType: "tenant",
    resourceId: tenant.id,
    description: `Workspace "${tenant.name}" provisioned (${input.type}, ${input.status ?? "PROVISIONING"})`,
  });

  return { tenantId: tenant.id, slug };
}
