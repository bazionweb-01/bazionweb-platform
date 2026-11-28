"use client";

// Floating design switcher — lets the owner preview and pick between the five
// public-site designs. Persisted to localStorage + deep-linkable via ?design=N.

import { useEffect, useState } from "react";
import { create } from "zustand";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Palette, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Design id store (shared with the wizard for theming) ────────────────────

interface DesignStore {
  id: number;
  setId: (n: number) => void;
}

export const DESIGN_COUNT = 6;

export const useDesign = create<DesignStore>((set) => ({
  id: 1,
  setId: (n) => {
    if (n < 1 || n > DESIGN_COUNT) return;
    set({ id: n });
    try {
      localStorage.setItem("bz-design", String(n));
    } catch { /* private mode */ }
  },
}));

export const useDesignId = () => useDesign((s) => s.id);

const DESIGNS: { id: number; name: string; desc: string; swatch: string }[] = [
  { id: 1, name: "Atelier", desc: "Editorial serif — Playfair", swatch: "linear-gradient(135deg,#fdfcf9 0%,#c9d4f0 45%,#1B4FC4 100%)" },
  { id: 2, name: "Aurora", desc: "Dark glass premium", swatch: "linear-gradient(135deg,#050B1E 0%,#2FD8F5 55%,#4F8DFD 100%)" },
  { id: 3, name: "Meridian", desc: "Swiss editorial light", swatch: "linear-gradient(135deg,#faf9f6 0%,#e8e4dc 45%,#C8371E 100%)" },
  { id: 4, name: "Pulse", desc: "Bold neo-brutalist", swatch: "linear-gradient(135deg,#FFD43D 0%,#1B4FC4 55%,#111111 100%)" },
  { id: 5, name: "Terminal", desc: "Tech ops console", swatch: "linear-gradient(135deg,#0A0E12 0%,#3DDC97 60%,#2FD8F5 100%)" },
  { id: 6, name: "Legacy", desc: "bazionweb.com clone", swatch: "linear-gradient(135deg,#0F172A 0%,#2563EB 55%,#14B8A6 100%)" },
];

export function DesignSwitcher() {
  const { id, setId } = useDesign();
  const [open, setOpen] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const current = DESIGNS.find((d) => d.id === id) ?? DESIGNS[0];

  // hydrate from localStorage / URL once mounted
  useEffect(() => {
    try {
      const url = new URLSearchParams(window.location.search).get("design");
      const ls = localStorage.getItem("bz-design");
      const n = url ? Number(url) : ls ? Number(ls) : 1;
      if (n >= 1 && n <= DESIGN_COUNT) useDesign.setState({ id: n });
    } catch { /* noop */ }
  }, []);

  return (
    <div data-design-switcher className="pointer-events-none fixed inset-x-0 bottom-3 z-[90] flex justify-center px-3">
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="pointer-events-auto"
          >
            <div className="flex items-center gap-1 rounded-2xl border border-white/15 bg-slate-950/85 p-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl">
              <button
                onClick={() => setExpanded((v) => !v)}
                className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-white/80 transition-colors hover:bg-white/10"
                aria-label="Toggle design names"
              >
                <Palette size={14} className="text-cyan-300" />
                <ChevronDown size={13} className={cn("transition-transform", expanded && "rotate-180")} />
              </button>
              {DESIGNS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setId(d.id)}
                  title={expanded ? undefined : `${d.name} — ${d.desc}`}
                  aria-label={`Design ${d.id}: ${d.name}`}
                  aria-pressed={d.id === id}
                  className={cn(
                    "group flex items-center gap-2 rounded-xl px-2.5 py-1.5 transition-all",
                    d.id === id ? "bg-white/15 text-white" : "text-white/55 hover:bg-white/8 hover:text-white"
                  )}
                >
                  <span
                    className="size-4 rounded-full border border-white/30"
                    style={{ background: d.swatch }}
                  />
                  <span className="text-xs font-semibold tabular-nums">{d.id}</span>
                  <AnimatePresence initial={false}>
                    {(expanded || d.id === id) && (
                      <motion.span
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: "auto", opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        className="overflow-hidden whitespace-nowrap text-xs font-medium"
                      >
                        {expanded ? d.name : current.name}
                        {d.id === id && !expanded ? "" : ""}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              ))}
              <button
                onClick={() => setOpen(false)}
                aria-label="Hide design picker"
                className="ml-0.5 rounded-xl p-1.5 text-white/45 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X size={13} />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.button
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/85 px-4 py-2 text-xs font-semibold text-white shadow-2xl shadow-black/40 backdrop-blur-xl transition-transform hover:scale-105"
          >
            <Palette size={14} className="text-cyan-300" />
            Design {id} · {current.name}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
