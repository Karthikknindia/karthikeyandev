"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { MobileAppProject } from "@/data/portfolio";

export function AppScreenPreview({ app }: { app: MobileAppProject }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const shots = app.screenshots;
  const shot = shots[index];

  function move(delta: number) {
    setDirection(Math.sign(delta));
    setIndex(current => (current + delta + shots.length) % shots.length);
  }

  const control = "grid size-11 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:bg-white/15 focus-visible:outline-white";

  return (
    <section aria-label={app.name + " screen preview"} style={{ "--accent": app.theme.accentHex } as CSSProperties}
      className="relative isolate mx-auto w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#0b101a] text-white shadow-xl"
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}>
      <div className="absolute inset-0 -z-10 opacity-25" style={{ background: "radial-gradient(ellipse at 25% 35%, var(--accent), transparent 67%)" }} />
      <div className="flex items-center justify-between px-5 pt-4">
        <h2 className="text-sm font-semibold tracking-wide">Inside {app.name}</h2>
        <span className="font-mono text-xs tabular-nums text-slate-300">{String(index + 1).padStart(2, "0")} / {String(shots.length).padStart(2, "0")}</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_3rem] items-center gap-3 p-4 sm:gap-5 sm:p-5">
        <div className="relative h-[clamp(310px,58svh,490px)] overflow-hidden">
          <motion.div key={shot.src} initial={reduced ? false : { x: direction * 28, opacity: 0.45, scale: 0.965 }}
            animate={{ x: 0, opacity: 1, scale: 1 }} transition={{ duration: reduced ? 0 : 0.3 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.1}
            onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 45) move(info.offset.x < 0 ? 1 : -1); }}
            className="relative h-full touch-pan-y">
            <Image src={shot.src} alt={shot.alt} fill sizes="(max-width:640px) 72vw, 290px" draggable={false} className="object-contain drop-shadow-lg" />
          </motion.div>
        </div>
        <div className="flex flex-col gap-1.5">
          {shots.map((item, i) => (
            <button key={item.src} type="button" aria-label={"Show " + item.caption} aria-pressed={index === i}
              onClick={() => move(i - index)} className="relative grid h-11 w-12 place-items-center rounded-lg bg-black/35 focus-visible:outline-white sm:h-14">
              <Image src={item.src} alt="" width={22} height={46} className="h-[84%] w-auto object-contain" />
              {index === i && <motion.span layoutId={"preview-selection-" + app.slug} transition={{ duration: reduced ? 0 : 0.22 }}
                className="pointer-events-none absolute inset-0 rounded-lg border border-[var(--accent)] shadow-[0_0_12px_color-mix(in_srgb,var(--accent)_30%,transparent)]" />}
            </button>
          ))}
        </div>
      </div>
      <div className="relative flex items-center justify-between gap-3 border-t border-white/10 bg-black/25 px-4 py-3">
        <motion.span aria-hidden="true" animate={{ scaleX: (index + 1) / shots.length }} transition={{ duration: reduced ? 0 : 0.25 }}
          className="absolute inset-x-0 top-0 h-px origin-left bg-[var(--accent)]" />
        <p aria-live="polite" className="text-sm font-medium">{shot.caption}</p>
        <div className="flex gap-1.5">
          <button type="button" aria-label="Previous preview" onClick={() => move(-1)} className={control}><ChevronLeft size={19} /></button>
          <button type="button" aria-label="Next preview" onClick={() => move(1)} className={control}><ChevronRight size={19} /></button>
        </div>
      </div>
    </section>
  );
}
