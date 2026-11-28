"use client";

import { create } from "zustand";
import { useCallback, useSyncExternalStore } from "react";
import { apiGet, apiPost } from "@/lib/api-client";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string; // PLATFORM_OWNER | PLATFORM_ADMIN | PLATFORM_SUPPORT | CLIENT
  avatarUrl?: string | null;
  sandbox: boolean;
  impersonatedBy?: string | null;
  sessionExpiresAt?: string;
};

export type SessionTenant = {
  id: string;
  slug: string;
  name: string;
  type: string;
  status: string;
  currency: string;
  maintenanceMode: boolean;
  planTier?: string | null;
  domains: { hostname: string; verified: boolean }[];
};

export type SessionMembership = {
  tenantId: string;
  role: string; // OWNER | ADMIN | EDITOR | VIEWER
  tenant: SessionTenant;
};

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string | null;
  createdAt: string;
};

type SessionState = {
  loading: boolean;
  user: SessionUser | null;
  memberships: SessionMembership[];
  notifications: AppNotification[];
  refresh: () => Promise<SessionUser | null>;
  logout: () => Promise<void>;
  exitSandbox: () => Promise<void>;
};

export const useSession = create<SessionState>((set) => ({
  loading: true,
  user: null,
  memberships: [],
  notifications: [],
  refresh: async () => {
    try {
      const res = await apiGet<{
        ok: boolean;
        user: SessionUser | null;
        memberships?: SessionMembership[];
        notifications?: AppNotification[];
      }>("/auth/me");
      const user = res.user ?? null;
      set({
        user,
        memberships: res.memberships ?? [],
        notifications: res.notifications ?? [],
        loading: false,
      });
      return user;
    } catch {
      set({ user: null, memberships: [], notifications: [], loading: false });
      return null;
    }
  },
  logout: async () => {
    try {
      await apiPost("/auth/logout");
    } finally {
      set({ user: null, memberships: [], notifications: [] });
      window.location.hash = "#/";
    }
  },
  exitSandbox: async () => {
    try {
      await apiPost("/auth/exit-sandbox");
    } finally {
      set({ user: null, memberships: [], notifications: [] });
      window.location.hash = "#/login";
    }
  },
}));

// ─── Hash router (single "/" route app) ──────────────────────────────────────
// useSyncExternalStore keeps this hydration-safe: the server snapshot is "#/"
// and the client re-syncs to the real hash after mount without a mismatch.

function subscribeHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getHashSnapshot(): string {
  return window.location.hash || "#/";
}

function getServerHashSnapshot(): string {
  return "#/";
}

export function useHashRoute(): string {
  return useSyncExternalStore(subscribeHash, getHashSnapshot, getServerHashSnapshot);
}

export function navigate(route: string) {
  window.location.hash = route;
}

export function useNavigate() {
  return useCallback((route: string) => {
    window.location.hash = route;
  }, []);
}
