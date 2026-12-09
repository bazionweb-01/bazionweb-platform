// ─── Server-owned request schemas (Master Blueprint §9) ────────────────────
// The single definition of the public/auth-facing request bodies. Route
// handlers validate with these; /api/v1/openapi derives its JSON Schemas from
// the very same zod objects, so the docs can never drift from the code.

import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  businessName: z.string().min(2, "Enter your business or organization name"),
  businessType: z.string().default("SME"),
  country: z.string().default("Kenya"),
});

export const leadSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  company: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  country: z.string().default("Kenya"),
  serviceInterest: z.string().min(2, "Select a service"),
  budgetKes: z.number().optional().nullable(),
  message: z.string().min(10, "Tell us a little more (min 10 characters)"),
  source: z.string().default("web"),
});

export const newsletterSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

export const paySchema = z.object({
  invoiceId: z.string().min(1),
  method: z.enum(["MPESA", "CARD", "BANK_TRANSFER"]),
  phone: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LeadInput = z.infer<typeof leadSchema>;
export type NewsletterInput = z.infer<typeof newsletterSchema>;
export type PayInput = z.infer<typeof paySchema>;
