"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  Lock,
  Monitor,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { MobileAppProject, WebsiteProject } from "@/data/portfolio";
import { cn, formatBytes } from "@/lib/utils";

export function PhoneMockup({
  app,
  className,
}: {
  app: MobileAppProject;
  className?: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);
  const hasScreenshots = app.screenshots.length > 0;

  return (
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      className={cn("relative mx-auto w-full max-w-[270px] sm:max-w-[300px]", className)}
    >
      {/* Ambient Accent Glow */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.25, 0.45, 0.25], scale: [0.98, 1.04, 0.98] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          "absolute -inset-6 rounded-[3rem] bg-gradient-to-br blur-2xl pointer-events-none",
          app.theme.glowClass
        )}
      />

      {/* Device Bezel */}
      <div className="relative rounded-[2.4rem] sm:rounded-[2.6rem] border-[5px] sm:border-[6px] border-zinc-800 bg-zinc-950 p-2 shadow-2xl ring-1 ring-white/15">
        {/* Top Dynamic Pill */}
        <div className="mx-auto mb-2 mt-1 flex h-5 w-24 items-center justify-center rounded-full bg-black border border-white/10">
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-700 mr-2" />
          <span className="h-1.5 w-8 rounded-full bg-zinc-800" />
        </div>

        {/* Screen */}
        <div className="relative aspect-[9/17] w-full overflow-hidden rounded-[1.85rem] sm:rounded-[2rem] bg-zinc-900 border border-white/10">
          {hasScreenshots ? (
            <>
              {!imgLoaded && (
                <div className="absolute inset-0 animate-pulse bg-zinc-800" />
              )}
              <Image
                src={app.screenshots[activeIndex].src}
                alt={app.screenshots[activeIndex].alt}
                fill
                loading="lazy"
                onLoad={() => setImgLoaded(true)}
                className="object-cover"
              />
              {app.screenshots.length > 1 && (
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label="Previous screenshot"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === 0 ? app.screenshots.length - 1 : prev - 1
                      )
                    }
                    className="rounded-full bg-black/60 backdrop-blur-md p-1.5 text-white hover:bg-black/80"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="rounded-full bg-black/60 backdrop-blur-md px-2.5 py-0.5 text-[11px] text-white">
                    {activeIndex + 1} / {app.screenshots.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next screenshot"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === app.screenshots.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="rounded-full bg-black/60 backdrop-blur-md p-1.5 text-white hover:bg-black/80"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Honest interactive spec card when real screenshots are not yet added */
            <div className="flex h-full flex-col justify-between p-4 sm:p-5 text-white bg-gradient-to-b from-zinc-900 via-zinc-950 to-black">
              <div
                aria-hidden="true"
                className={cn(
                  "absolute -top-12 -right-12 h-40 w-40 rounded-full bg-gradient-to-br opacity-35 blur-2xl",
                  app.theme.glowClass
                )}
              />

              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 px-2.5 py-1 text-[10px] font-medium text-zinc-300">
                  <Sparkles className="h-3 w-3 text-cyan-400" />
                  Product Preview
                </span>
                <span className="text-[10px] font-mono text-zinc-400">
                  v{app.version}
                </span>
              </div>

              <div className="relative z-10 my-auto flex flex-col items-center text-center">
                <motion.div
                  whileHover={{ scale: 1.06 }}
                  className="relative h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-3xl border border-white/15 bg-white shadow-xl"
                >
                  <Image
                    src={app.icon}
                    alt={`${app.name} icon`}
                    fill
                    className="object-cover"
                  />
                </motion.div>
                <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-bold tracking-tight">
                  {app.name}
                </h3>
                <p className="mt-1 text-[11px] sm:text-xs text-zinc-400 leading-relaxed">
                  {app.tagline}
                </p>

                <div className="mt-4 w-full space-y-1.5 sm:space-y-2 text-left">
                  {app.features.slice(0, 4).map((feature, idx) => (
                    <motion.div
                      key={feature}
                      initial={{ opacity: 0, x: -8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: 0.1 + idx * 0.07 }}
                      className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-[11px] text-zinc-200"
                    >
                      <Check
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: app.theme.accentHex }}
                      />
                      <span className="truncate">{feature}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="relative z-10 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-center">
                <p className="text-[10px] text-zinc-400">
                  Screenshots coming soon · APK ready (
                  {formatBytes(app.fileSizeBytes)})
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function BrowserMockup({ website }: { website: WebsiteProject }) {
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative rounded-2xl border border-black/10 dark:border-white/12 bg-zinc-100 dark:bg-zinc-900/90 overflow-hidden shadow-xl">
      {/* Browser Chrome */}
      <div className="flex items-center justify-between gap-2 border-b border-black/8 dark:border-white/8 bg-white/80 dark:bg-zinc-950/90 px-3 sm:px-3.5 py-2 sm:py-2.5">
        <div className="hidden min-[380px]:flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
        </div>

        <div className="flex min-w-0 flex-1 max-w-xs items-center justify-center gap-1.5 rounded-lg border border-black/8 dark:border-white/10 bg-zinc-100/80 dark:bg-zinc-900 px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] text-zinc-600 dark:text-zinc-300">
          <Lock className="h-3 w-3 shrink-0 text-emerald-500" />
          <span className="truncate font-mono">{website.displayDomain}</span>
        </div>

        {/* Desktop / Mobile Switch */}
        <div className="flex items-center gap-1 rounded-lg border border-black/8 dark:border-white/10 bg-zinc-100 dark:bg-zinc-900 p-0.5">
          <button
            type="button"
            onClick={() => setViewportMode("desktop")}
            aria-label={`View ${website.name} desktop screenshot`}
            className={cn(
              "rounded-md p-1 transition-colors",
              viewportMode === "desktop"
                ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
            )}
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewportMode("mobile")}
            aria-label={`View ${website.name} mobile screenshot`}
            className={cn(
              "rounded-md p-1 transition-colors",
              viewportMode === "mobile"
                ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
            )}
          >
            <Smartphone className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Screenshot Viewport with Smooth Animated Switch */}
      <div className="relative aspect-[16/10] w-full bg-zinc-950 overflow-hidden">
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-900 animate-pulse">
            <Globe className="h-6 w-6 text-zinc-600" />
          </div>
        )}

        <AnimatePresence mode="wait">
          {viewportMode === "desktop" ? (
            <motion.div
              key="desktop"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className="relative h-full w-full"
            >
              <Image
                src={website.desktopScreenshot}
                alt={`${website.name} live desktop screenshot`}
                fill
                loading="lazy"
                onLoad={() => setLoaded(true)}
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </motion.div>
          ) : (
            <motion.div
              key="mobile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-3 sm:p-4"
            >
              <div className="relative h-full aspect-[9/19] overflow-hidden rounded-2xl border-2 border-zinc-700 shadow-2xl">
                <Image
                  src={website.mobileScreenshot}
                  alt={`${website.name} live mobile screenshot`}
                  fill
                  loading="lazy"
                  onLoad={() => setLoaded(true)}
                  className="object-cover object-top"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
