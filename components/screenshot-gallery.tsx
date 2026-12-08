import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { AppScreenshot } from "@/data/portfolio";

const control = "grid size-11 shrink-0 place-items-center rounded-full border border-cyan-200/30 bg-slate-900 text-cyan-100 hover:bg-slate-700 focus-visible:outline-cyan-200";

export function ScreenshotGallery({ shots }: { shots: AppScreenshot[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const reduced = useReducedMotion();
  const shot = shots[index];

  function open(position: number) {
    setDirection(0);
    setIndex(position);
    dialog.current?.showModal();
  }

  function move(delta: number) {
    setDirection(delta);
    setIndex(current => (current + delta + shots.length) % shots.length);
  }

  return (
    <section aria-label="Screenshot gallery" className="rounded-3xl border border-cyan-300/25 bg-[radial-gradient(ellipse_at_top_left,#183a4a,#0d1524_48%,#131326)] p-4 text-white sm:p-7">
      <h2 className="mb-5 text-xl font-semibold tracking-tight sm:text-2xl">Screenshot gallery</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {shots.map((item, position) => (
          <motion.button key={item.src} type="button" aria-haspopup="dialog" aria-label={`Enlarge ${item.caption}`}
            onClick={() => open(position)} whileHover={reduced ? undefined : { y: -5 }}
            className="group flex min-w-0 flex-col rounded-2xl border border-cyan-200/20 bg-slate-950/80 p-2 text-left transition-shadow hover:shadow-[0_0_24px_#42d8ff33] focus-visible:outline-cyan-200">
            <span className="relative block aspect-[1080/2290] w-full">
              <Image src={item.src} alt={item.alt} fill sizes="(min-width:1024px) 200px, (min-width:640px) 30vw, 45vw" className="object-contain" />
            </span>
            <span className="flex w-full flex-1 items-center justify-between gap-2 px-1 pt-3 pb-1 text-xs leading-snug text-slate-200">
              {item.caption}<Expand size={14} aria-hidden="true" className="shrink-0 text-cyan-300" />
            </span>
          </motion.button>
        ))}
      </div>
      <dialog ref={dialog} aria-label="Enlarged screenshot" className="fixed inset-0 m-auto max-h-[96dvh] w-[min(94vw,42rem)] overflow-auto rounded-3xl border border-cyan-200/35 bg-[#0b1422] p-0 text-white shadow-[0_0_64px_#56dcff26] backdrop:bg-slate-950/85 backdrop:backdrop-blur-md"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onKeyDown={event => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
          }
        }}>
        <div className="p-3 sm:p-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-sm text-cyan-200">{index + 1} / {shots.length}</span>
            <button type="button" className={control} aria-label="Close screenshot" onClick={() => dialog.current?.close()}><X size={19} /></button>
          </div>
          <motion.div key={shot.src} initial={reduced ? false : { scale: 0.9, opacity: 0.35, x: direction * 40 }}
            animate={{ scale: 1, opacity: 1, x: 0 }} transition={{ duration: reduced ? 0 : 0.28 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.12}
            onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 45) move(info.offset.x < 0 ? 1 : -1); }}
            className="relative h-[min(68dvh,740px)] touch-pan-y">
            <Image src={shot.src} alt={shot.alt} fill sizes="380px" draggable={false} className="object-contain" />
          </motion.div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <button type="button" className={control} aria-label="Previous screenshot" onClick={() => move(-1)}><ArrowLeft size={18} /></button>
            <p aria-live="polite" className="text-center text-sm">{shot.caption}</p>
            <button type="button" className={control} aria-label="Next screenshot" onClick={() => move(1)}><ArrowRight size={18} /></button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
