"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useMotionTemplate, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Animated numeric counter that smoothly counts up when entering the viewport.
 */
export function AnimatedCounter({
  value,
  durationMs = 900,
}: {
  value: number;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, durationMs, reduceMotion]);

  return <span ref={ref}>{display}</span>;
}

/**
 * Interactive card wrapper with a subtle cursor-tracking radial spotlight glow.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(165, 180, 252, 0.10)",
}: {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const opacity = useMotionValue(0);
  const reduceMotion = useReducedMotion();
  const background = useMotionTemplate`radial-gradient(380px circle at ${x}px ${y}px, ${spotlightColor}, transparent 65%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
    opacity.set(1);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => opacity.set(0)}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn("relative", className)}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity,
          background,
        }}
      />
      {children}
    </motion.div>
  );
}
