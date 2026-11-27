"use client";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; message: string };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const body = (await res.json().catch(() => ({ ok: false, error: "NETWORK", message: "No response from server." }))) as Record<string, unknown>;
  if (!res.ok || body.ok === false) {
    throw new ApiError(
      (body.error as string) ?? "REQUEST_FAILED",
      (body.message as string) ?? "Request failed."
    );
  }
  return body as T;
}

export class ApiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  return request<T>(path);
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: "POST", body: JSON.stringify(body ?? {}) });
}

// ─── Formatting helpers ─────────────────────────────────────────────────────

export function fmtMoney(amount: number | null | undefined, currency: "KES" | "USD" = "KES"): string {
  if (amount === null || amount === undefined) return "—";
  if (currency === "KES") return `KSh ${Math.round(amount).toLocaleString("en-KE")}`;
  return `$${amount.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function fmtDate(d: string | Date | null | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
}

export function fmtDateTime(d: string | Date | null | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-KE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function timeAgo(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const secs = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return fmtDate(d);
}
