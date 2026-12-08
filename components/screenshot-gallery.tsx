import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { AppScreenshot } from "@/data/portfolio";

export function ScreenshotGallery({ shots }: { shots: AppScreenshot[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const shot = shots[index];

  function move(delta: number) {
    setDirection(delta);
    setIndex(current => (current + delta + shots.length) % shots.length);
  }

  return (
    <section aria-label="Screenshot gallery" tabIndex={0}
      onKeyDown={event => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      className="overflow-hidden rounded-3xl border border-cyan-300/20 bg-[#080e19] text-white">
      <div className="flex items-center justify-between px-5 py-4 sm:px-8">
        <h2 className="text-xl font-semibold">Screenshot gallery</h2>
        <span className="font-mono text-sm text-cyan-200">{String(index + 1).padStart(2, "0")} / {String(shots.length).padStart(2, "0")}</span>
      </div>
      <div className="relative grid h-[clamp(330px,64svh,680px)] place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_center,#183449_0%,#0a1321_52%,#080e19_85%)]">
        <motion.div key={shot.src}
          initial={reduced ? false : { opacity: 0.3, x: direction * 48 }}
          animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.28 }}
          drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.15}
          onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 45) move(info.offset.x < 0 ? 1 : -1); }}
          className="relative h-[96%] max-w-[90%] aspect-[1080/2290] touch-pan-y">
          <Image src={shot.src} alt={shot.alt} fill sizes="(max-width: 640px) 90vw, 330px" draggable={false} className="object-contain drop-shadow-2xl" />
        </motion.div>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <p aria-live="polite" className="font-medium">{shot.caption}</p>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous screenshot" onClick={() => move(-1)} className="grid size-11 place-items-center rounded-full border border-cyan-200/30 hover:bg-cyan-300/15"><ArrowLeft size={18} /></button>
          <button type="button" aria-label="Next screenshot" onClick={() => move(1)} className="grid size-11 place-items-center rounded-full bg-cyan-200 text-slate-950 hover:bg-cyan-100"><ArrowRight size={18} /></button>
        </div>
      </div>
    </section>
  );
}
