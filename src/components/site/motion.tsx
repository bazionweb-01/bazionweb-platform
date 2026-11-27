"use client";

import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
  animate,
  type HTMLMotionProps,
} from "framer-motion";
import { cn } from "@/lib/utils";

/* ─── Shared easing & reveal ─────────────────────────────────────────────── */

export const BZ_EASE = [0.22, 1, 0.36, 1] as const;

export const riseVariants = {
  hidden: { opacity: 0, y: 26 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.7, ease: BZ_EASE },
  }),
};

export function Reveal({
  children,
  i = 0,
  className,
  once = true,
  ...rest
}: { children: ReactNode; i?: number; once?: boolean } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-60px" }}
      custom={i}
      variants={riseVariants}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/* ─── Section heading ────────────────────────────────────────────────────── */

export function SectionHead({
  kicker,
  title,
  sub,
  align = "left",
  className,
}: {
  kicker: string;
  title: ReactNode;
  sub?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <Reveal className={cn(align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl", className)}>
      <span className="bz-kicker">{kicker}</span>
      <h2 className="bz-display mt-3 text-3xl font-semibold sm:text-4xl">{title}</h2>
      {sub ? <p className="mt-3 leading-relaxed text-muted-foreground">{sub}</p> : null}
    </Reveal>
  );
}

/* ─── Animated counter ───────────────────────────────────────────────────── */

export function CountUp({
  to,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.6,
  className,
}: {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setVal(v),
    });
    return () => controls.stop();
  }, [inView, to, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {val.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

/* ─── Spotlight card (mouse-following glow) ───────────────────────────────── */

export function SpotlightCard({
  children,
  className,
  ...rest
}: { children: ReactNode; className?: string } & HTMLMotionProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div ref={ref} onMouseMove={onMove} className={cn("bz-spotlight bz-card-hover rounded-2xl border bg-card", className)} {...rest}>
      {children}
    </motion.div>
  );
}

/* ─── Mouse-parallax tilt wrapper ─────────────────────────────────────────── */

export function Tilt({ children, className, max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rX = useSpring(useTransform(y, [0, 1], [max, -max]), { stiffness: 120, damping: 18 });
  const rY = useSpring(useTransform(x, [0, 1], [-max, max]), { stiffness: 120, damping: 18 });

  return (
    <motion.div
      ref={ref}
      style={{ rotateX: rX, rotateY: rY, transformStyle: "preserve-3d", perspective: 900 }}
      className={cn("will-change-transform", className)}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        x.set((e.clientX - rect.left) / rect.width);
        y.set((e.clientY - rect.top) / rect.height);
      }}
      onMouseLeave={() => {
        x.set(0.5);
        y.set(0.5);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Infinite marquee ────────────────────────────────────────────────────── */

export function Marquee({
  children,
  reverse = false,
  className,
}: {
  children: ReactNode;
  reverse?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("group relative overflow-hidden", className)}>
      <div
        className={cn(
          "flex w-max items-center gap-4 group-hover:[animation-play-state:paused]",
          reverse ? "bz-marquee-reverse" : "bz-marquee"
        )}
      >
        {children}
        {children}
      </div>
    </div>
  );
}

/* ─── Scroll progress bar (top of viewport) ───────────────────────────────── */

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2.5px] origin-left bg-gradient-to-r from-bz-royal via-bz-azure to-bz-cyan"
    />
  );
}

/* ─── Back to top button ─────────────────────────────────────────────────── */

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <motion.button
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : 12, pointerEvents: show ? "auto" : "none" }}
      transition={{ duration: 0.25 }}
      className="fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-card/80 text-foreground shadow-lg backdrop-blur-md transition-colors hover:border-bz-azure/60 hover:text-bz-azure"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </motion.button>
  );
}

/* ─── Draw-on-view SVG line (sparklines, connectors) ──────────────────────── */

export function Sparkline({
  points,
  className,
  stroke = "currentColor",
  strokeWidth = 2.5,
}: {
  points: number[];
  className?: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-30px" });
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const step = 100 / (points.length - 1);
  const d = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${(idx * step).toFixed(1)} ${(30 - ((p - min) / range) * 26 - 2).toFixed(1)}`)
    .join(" ");

  return (
    <svg ref={ref} viewBox="0 0 100 30" preserveAspectRatio="none" className={className} aria-hidden>
      <motion.path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={inView ? { pathLength: 1 } : {}}
        transition={{ duration: 1.4, ease: "easeInOut" }}
      />
    </svg>
  );
}

/* ─── Animated uptime ring ────────────────────────────────────────────────── */

export function GaugeRing({
  value,
  label,
  size = 118,
}: {
  value: number; // 0..100
  label?: string;
  size?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-30px" });
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div ref={ref} className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="oklch(0.32 0.045 262)" strokeWidth="7" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#bz-gauge)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={inView ? { strokeDashoffset: c * (1 - value / 100) } : {}}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        />
        <defs>
          <linearGradient id="bz-gauge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="oklch(0.66 0.17 256)" />
            <stop offset="60%" stopColor="oklch(0.82 0.12 218)" />
            <stop offset="100%" stopColor="oklch(0.72 0.17 155)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <CountUp to={value} decimals={2} suffix="%" className="bz-display text-xl font-semibold" />
        {label ? <span className="mt-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span> : null}
      </div>
    </div>
  );
}
