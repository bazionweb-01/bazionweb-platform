"use client";

// Catalog loader for public-site designs. Fetches /api/v1/public/catalog once
// and caches the promise at module level so all consumers share a single
// request. Falls back to the bundled catalog (mirrors the DB seed) on any
// failure.

import { useEffect, useState } from "react";
import {
  FALLBACK_OFFERINGS,
  FALLBACK_PLANS,
  type CatalogOffering,
  type CatalogPlan,
} from "@/components/site/designs/data";

export interface Catalog {
  offerings: CatalogOffering[];
  plans: CatalogPlan[];
  loading: boolean;
  live: boolean; // true when data came from the API, false for the bundled fallback
}

interface CatalogResponse {
  ok: boolean;
  offerings?: (Omit<CatalogOffering, "features" | "billingPeriod"> & {
    features: string[] | string;
    billingPeriod: string;
  })[];
  plans?: CatalogPlan[];
}

let cachePromise: Promise<Catalog> | null = null;

function loadCatalog(): Promise<Catalog> {
  if (!cachePromise) {
    cachePromise = fetch("/api/v1/public/catalog")
      .then((r) => {
        if (!r.ok) throw new Error(`catalog ${r.status}`);
        return r.json() as Promise<CatalogResponse>;
      })
      .then((res) => {
        const offerings = (res.offerings ?? []).map((o) => ({
          ...o,
          features: Array.isArray(o.features) ? o.features : JSON.parse(o.features || "[]"),
          billingPeriod: (o.billingPeriod ?? "one-time") as CatalogOffering["billingPeriod"],
        }));
        if (!offerings.length || !res.plans?.length) throw new Error("empty catalog");
        return {
          offerings,
          plans: res.plans ?? [],
          loading: false,
          live: true,
        } satisfies Catalog;
      })
      .catch(() => ({
        offerings: FALLBACK_OFFERINGS,
        plans: FALLBACK_PLANS,
        loading: false,
        live: false,
      }) satisfies Catalog);
  }
  return cachePromise;
}

export function useCatalog(): Catalog {
  const [state, setState] = useState<Catalog>({
    offerings: FALLBACK_OFFERINGS,
    plans: FALLBACK_PLANS,
    loading: true,
    live: false,
  });

  useEffect(() => {
    let cancelled = false;
    loadCatalog().then((cat) => {
      if (!cancelled) setState(cat);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

/** For event handlers / non-hook contexts (still cached). */
export function getCatalog(): Promise<Catalog> {
  return loadCatalog();
}
