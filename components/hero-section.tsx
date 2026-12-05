"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowRight,
  CheckCircle2,
  Globe,
  Layers,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  developerConfig,
  getPortfolioStats,
  mobileApps,
  websites,
  type MobileAppProject,
} from "@/data/portfolio";
import { cn, formatBytes } from "@/lib/utils";
import { AnimatedCounter, SpotlightCard } from "@/components/animated-primitives";

interface HeroSectionProps {
  onSelectDownload: (app: MobileAppProject) => void;
}

export function HeroSection({ onSelectDownload }: HeroSectionProps) {
  const stats = getPortfolioStats();
  const [activePreviewSlug, setActivePreviewSlug] = useState(mobileApps[0].slug);
  const activeApp =
    mobileApps.find((a) => a.slug === activePreviewSlug) || mobileApps[0];

  const statItems = [
    {
      label: "Mobile Applications",
      numeric: stats.mobileAppCount,
      suffix: "",
      icon: Smartphone,
      accent: "text-violet-500",
    },
    {
      label: "Live Websites",
      numeric: stats.websiteCount,
      suffix: "",
      icon: Globe,
      accent: "text-cyan-500",
    },
    {
      label: "Total Projects",
      numeric: stats.totalProjects,
      suffix: "",
      icon: Layers,
      accent: "text-blue-500",
    },
    {
      label: "Android APKs Ready",
      numeric: stats.readyApkCount,
      suffix: ` / ${stats.mobileAppCount}`,
      icon: CheckCircle2,
      accent: "text-emerald-500",
    },
  ];

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-24 sm:pt-32 lg:pt-36 pb-14 sm:pb-24"
    >
      {/* Subtle Ambient Animated Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.65, 0.9, 0.65],
          x: ["-50%", "-48%", "-52%", "-50%"],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] sm:h-[540px] w-[95vw] max-w-[880px] rounded-full bg-gradient-to-tr from-violet-600/22 via-blue-600/18 to-cyan-500/22 blur-[110px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="inline-flex max-w-full items-center gap-2 rounded-full border border-black/10 dark:border-white/12 bg-white/80 dark:bg-white/5 px-3 sm:px-3.5 py-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-zinc-700 dark:text-zinc-300 backdrop-blur-md"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
              <span className="leading-snug">{developerConfig.eyebrow}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-5 sm:mt-6 text-[1.95rem] leading-[1.12] sm:text-5xl lg:text-[3.55rem] font-bold tracking-tight text-zinc-950 dark:text-white"
            >
              I Build Digital Experiences That Make{" "}
              <span className="bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400 bg-clip-text text-transparent">
                Everyday Life Better.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-4 sm:mt-6 max-w-2xl text-sm sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed"
            >
              {developerConfig.heroDescription}
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3"
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/#projects-explorer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 px-6 py-3.5 text-sm sm:text-base font-semibold shadow-lg shadow-black/10 dark:shadow-white/5 hover:opacity-90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <span>Explore My Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/#mobile-apps"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-black/12 dark:border-white/15 bg-white/80 dark:bg-white/5 px-6 py-3.5 text-sm sm:text-base font-semibold text-zinc-900 dark:text-white backdrop-blur-md hover:bg-black/5 dark:hover:bg-white/10 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <ArrowDownToLine className="h-4 w-4 text-violet-500" />
                  <span>Download My Apps</span>
                </Link>
              </motion.div>
            </motion.div>

            {/* Dynamic Portfolio Statistics */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="mt-8 sm:mt-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3"
            >
              {statItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-black/8 dark:border-white/10 bg-white/75 dark:bg-zinc-900/60 p-3 sm:p-3.5 backdrop-blur-md hover:border-violet-500/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                        <AnimatedCounter value={item.numeric} />
                        {item.suffix}
                      </span>
                      <Icon className={cn("h-4 w-4 shrink-0", item.accent)} />
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>

          {/* Right Animated Product Studio Composition */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="lg:col-span-5"
          >
            <SpotlightCard
              spotlightColor="rgba(99, 102, 241, 0.18)"
              className="rounded-3xl border border-black/10 dark:border-white/12 bg-white/75 dark:bg-zinc-900/70 p-4 sm:p-6 backdrop-blur-xl shadow-2xl"
            >
              <motion.div
                aria-hidden="true"
                animate={{ opacity: [0.18, 0.34, 0.18] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className={cn(
                  "absolute -inset-px rounded-3xl bg-gradient-to-br blur-xl pointer-events-none",
                  activeApp.theme.glowClass
                )}
              />

              {/* Top Interactive App Switcher Dock */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/8 dark:border-white/8">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                  Product Switcher
                </span>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {mobileApps.map((app, i) => {
                    const selected = app.slug === activeApp.slug;
                    return (
                      <motion.button
                        key={app.slug}
                        type="button"
                        onClick={() => setActivePreviewSlug(app.slug)}
                        aria-label={`Preview ${app.name}`}
                        title={app.name}
                        whileHover={{ y: -2, scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        animate={
                          selected
                            ? { y: [0, -2.5, 0] }
                            : { y: 0 }
                        }
                        transition={
                          selected
                            ? { duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.1 }
                            : { duration: 0.2 }
                        }
                        className={cn(
                          "relative h-8 w-8 sm:h-9 sm:w-9 overflow-hidden rounded-xl border transition-shadow",
                          selected
                            ? "border-violet-500 ring-2 ring-violet-500/35 shadow-md"
                            : "border-black/10 dark:border-white/15 opacity-70 hover:opacity-100"
                        )}
                      >
                        <Image
                          src={app.icon}
                          alt={app.name}
                          fill
                          className="object-cover"
                        />
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Active Mobile Showcase Card with Smooth Crossfade */}
              <div className="relative z-10 mt-4 sm:mt-5 rounded-2xl border border-black/8 dark:border-white/10 bg-zinc-50/90 dark:bg-zinc-950/90 p-4 sm:p-5 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeApp.slug}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                  >
                    <div className="flex items-start gap-3.5 sm:gap-4">
                      <div className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-2xl border border-black/10 dark:border-white/15 bg-white shadow-md">
                        <Image
                          src={activeApp.icon}
                          alt={`${activeApp.name} icon`}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "inline-flex max-w-full truncate items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            activeApp.theme.badgeClass
                          )}
                        >
                          {activeApp.category}
                        </span>
                        <h2 className="mt-1 text-base sm:text-lg font-bold text-zinc-950 dark:text-white truncate">
                          {activeApp.name}
                        </h2>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                          {activeApp.tagline}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-2">
                      {activeApp.shortDescription}
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {activeApp.features.slice(0, 3).map((feat) => (
                        <span
                          key={feat}
                          className="rounded-lg border border-black/8 dark:border-white/10 bg-white dark:bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-700 dark:text-zinc-300"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 sm:mt-5 flex items-center gap-2.5">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onSelectDownload(activeApp)}
                        className={cn(
                          "flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs font-semibold transition-all",
                          activeApp.theme.buttonClass
                        )}
                      >
                        <ArrowDownToLine className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          APK · {formatBytes(activeApp.fileSizeBytes)}
                        </span>
                      </motion.button>
                      <Link
                        href={`/apps/${activeApp.slug}`}
                        className="inline-flex items-center justify-center rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                      >
                        Details
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Live Websites Mini Strip */}
              <div className="relative z-10 mt-4">
                <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  <span>Live Web Experiences</span>
                  <Link
                    href="/#websites"
                    className="text-violet-500 hover:underline"
                  >
                    View both →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {websites.map((site, idx) => (
                    <a
                      key={site.slug}
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "group flex items-center gap-2.5 rounded-xl border border-black/8 dark:border-white/10 bg-white/80 dark:bg-zinc-950/75 p-2.5 hover:border-cyan-500/40 transition-colors",
                        websites.length % 2 === 1 && idx === websites.length - 1
                          ? "sm:col-span-2"
                          : ""
                      )}
                    >
                      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-zinc-900 border border-white/10">
                        <Image
                          src={site.logo}
                          alt={site.name}
                          fill
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-cyan-500 transition-colors">
                          {site.name}
                        </div>
                        <div className="truncate text-[10px] font-mono text-zinc-500">
                          {site.displayDomain}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
