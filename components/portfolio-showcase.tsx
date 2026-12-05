"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  ExternalLink,
  Filter,
  Globe,
  Search,
  ShieldAlert,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  mobileApps,
  websites,
  type MobileAppProject,
} from "@/data/portfolio";
import { cn, formatBytes } from "@/lib/utils";
import { BrowserMockup } from "@/components/device-mockups";
import { ShareButton } from "@/components/share-button";
import { SpotlightCard } from "@/components/animated-primitives";

interface PortfolioShowcaseProps {
  onSelectDownload: (app: MobileAppProject) => void;
}

type TypeFilter = "all" | "mobile" | "websites";

export function PortfolioShowcase({ onSelectDownload }: PortfolioShowcaseProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  const categories = useMemo(() => {
    const allCats = [
      ...mobileApps.map((a) => a.category),
      ...websites.map((w) => w.category),
    ];
    return ["All", ...Array.from(new Set(allCats))];
  }, []);

  const featuredApp = useMemo(
    () => mobileApps.find((a) => a.featured) || mobileApps[0],
    []
  );

  const filteredApps = useMemo(() => {
    if (typeFilter === "websites") return [];
    const q = searchQuery.trim().toLowerCase();
    return mobileApps.filter((app) => {
      const matchesCat =
        categoryFilter === "All" || app.category === categoryFilter;
      const matchesQuery =
        !q ||
        app.name.toLowerCase().includes(q) ||
        app.tagline.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.shortDescription.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [typeFilter, categoryFilter, searchQuery]);

  const filteredWebsites = useMemo(() => {
    if (typeFilter === "mobile") return [];
    const q = searchQuery.trim().toLowerCase();
    return websites.filter((site) => {
      const matchesCat =
        categoryFilter === "All" || site.category === categoryFilter;
      const matchesQuery =
        !q ||
        site.name.toLowerCase().includes(q) ||
        site.tagline.toLowerCase().includes(q) ||
        site.category.toLowerCase().includes(q) ||
        site.shortDescription.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [typeFilter, categoryFilter, searchQuery]);

  const hasActiveFilters =
    searchQuery.trim() !== "" || typeFilter !== "all" || categoryFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setCategoryFilter("All");
  };

  return (
    <div id="projects-explorer" className="space-y-16 sm:space-y-24 pb-16 sm:pb-24">
      {/* Featured Spotlight + Search & Filter Bar */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Featured Spotlight */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
        >
          <SpotlightCard
            spotlightColor="rgba(139, 92, 246, 0.2)"
            className="overflow-hidden rounded-3xl border border-violet-500/25 bg-white/85 dark:bg-zinc-950/90 p-5 sm:p-8 lg:p-10 shadow-2xl"
          >
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.36, 0.22] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-gradient-to-br from-violet-600/35 via-blue-600/25 to-cyan-400/30 blur-3xl"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white shadow-sm">
                    <Sparkles className="h-3 w-3" />
                    Featured Product
                  </span>
                  <span className="rounded-full border border-black/10 dark:border-white/12 px-3 py-1 text-[11px] sm:text-xs font-medium text-zinc-600 dark:text-zinc-300">
                    App {featuredApp.order} · {featuredApp.category}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-3.5 sm:gap-4">
                  <motion.div
                    whileHover={{ rotate: [0, -3, 3, 0], scale: 1.05 }}
                    transition={{ duration: 0.4 }}
                    className="relative h-14 w-14 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl border border-black/10 dark:border-white/15 bg-white shadow-lg"
                  >
                    <Image
                      src={featuredApp.icon}
                      alt={`${featuredApp.name} icon`}
                      fill
                      className="object-cover"
                    />
                  </motion.div>
                  <div className="min-w-0">
                    <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                      {featuredApp.name}
                    </h2>
                    <p className="mt-0.5 sm:mt-1 text-xs sm:text-base font-medium bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400 bg-clip-text text-transparent">
                      {featuredApp.tagline}
                    </p>
                  </div>
                </div>

                <p className="mt-4 sm:mt-5 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
                  {featuredApp.detailedDescription}
                </p>

                <div className="mt-4 sm:mt-5 flex flex-wrap gap-1.5 sm:gap-2">
                  {featuredApp.features.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-black/8 dark:border-white/10 bg-zinc-50 dark:bg-white/5 px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-medium text-zinc-700 dark:text-zinc-200"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-cyan-500" />
                      <span>{feat}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-3 rounded-2xl border border-black/8 dark:border-white/10 bg-zinc-50/90 dark:bg-zinc-900/75 p-4 sm:p-5">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400">Version</span>
                    <p className="mt-0.5 font-semibold text-zinc-950 dark:text-white">
                      v{featuredApp.version}
                    </p>
                  </div>
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400">APK Size</span>
                    <p className="mt-0.5 font-semibold text-zinc-950 dark:text-white">
                      {formatBytes(featuredApp.fileSizeBytes)}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      Compatibility
                    </span>
                    <p className="mt-0.5 font-semibold text-zinc-950 dark:text-white">
                      {featuredApp.minAndroid} – {featuredApp.targetAndroid}
                    </p>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectDownload(featuredApp)}
                  className={cn(
                    "mt-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all",
                    featuredApp.theme.buttonClass
                  )}
                >
                  <ArrowDownToLine className="h-4 w-4" />
                  <span>Download APK</span>
                </motion.button>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/apps/${featuredApp.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-zinc-950 px-3 py-2.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  >
                    <span>View Details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <ShareButton
                    title={featuredApp.name}
                    text={`${featuredApp.name} — ${featuredApp.tagline}`}
                    path={`/apps/${featuredApp.slug}`}
                    variant="compact"
                  />
                </div>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Search & Filter Controls */}
        <div className="mt-8 sm:mt-10 rounded-2xl border border-black/8 dark:border-white/10 bg-white/75 dark:bg-zinc-900/60 p-3.5 sm:p-5 backdrop-blur-xl">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 sm:gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects by name, feature, or category..."
                aria-label="Search projects"
                className="w-full rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-zinc-950 pl-10 pr-4 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            {/* Type Toggle with Animated Shared Pill */}
            <div
              role="group"
              aria-label="Filter by project type"
              className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto items-center rounded-xl border border-black/10 dark:border-white/12 bg-zinc-100 dark:bg-zinc-950 p-1"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "mobile", label: "Mobile Apps", icon: Smartphone },
                  { id: "websites", label: "Websites", icon: Globe },
                ] as const
              ).map((tab) => {
                const active = typeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTypeFilter(tab.id)}
                    className={cn(
                      "relative inline-flex items-center justify-center gap-1.5 rounded-lg px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap",
                      active
                        ? "text-zinc-950 dark:text-white"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="typeFilterPill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-800 shadow-xs"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      {"icon" in tab && <tab.icon className="h-3.5 w-3.5 hidden min-[400px]:inline" />}
                      <span>{tab.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 mr-1">
              <Filter className="h-3.5 w-3.5" />
              Category:
            </span>
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    "relative rounded-full border px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-medium transition-colors",
                    active
                      ? "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                      : "border-black/8 dark:border-white/10 bg-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                  )}
                >
                  {cat}
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Applications Showcase */}
      {typeFilter !== "websites" && (
        <section id="mobile-apps" className="mx-auto max-w-6xl px-4 sm:px-6 scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="max-w-2xl"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-500">
              Mobile Applications
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Built to Make Life Simpler.
            </h2>
            <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              Explore my collection of mobile applications, designed to solve
              everyday challenges through thoughtful design and powerful
              technology.
            </p>
          </motion.div>

          {filteredApps.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-black/15 dark:border-white/15 p-10 text-center">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No mobile applications match your current search or category filter.
              </p>
            </div>
          ) : (
            <motion.div
              layout
              className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredApps.map((app, index) => (
                  <motion.div
                    layout
                    key={app.slug}
                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.22, delay: index * 0.04 }}
                  >
                    <SpotlightCard
                      spotlightColor={`${app.theme.accentHex}28`}
                      className={cn(
                        "group h-full flex flex-col justify-between overflow-hidden rounded-3xl border border-black/10 dark:border-white/10 bg-white/85 dark:bg-zinc-900/65 p-5 sm:p-7 backdrop-blur-xl transition-shadow duration-300 hover:shadow-2xl",
                        app.theme.borderHoverClass
                      )}
                    >
                      {/* Subtle Corner Gradient */}
                      <div
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-gradient-to-br opacity-15 group-hover:opacity-35 blur-3xl transition-opacity duration-500",
                          app.theme.glowClass
                        )}
                      />

                      <div className="relative z-10">
                        {/* Card Top Bar */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <div className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-2xl border border-black/10 dark:border-white/15 bg-white shadow-md transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1">
                              <Image
                                src={app.icon}
                                alt={`${app.name} application icon`}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-mono font-semibold text-zinc-400">
                                  APP {app.order}
                                </span>
                                <span
                                  className={cn(
                                    "inline-flex max-w-full truncate items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                                    app.theme.badgeClass
                                  )}
                                >
                                  {app.category}
                                </span>
                              </div>
                              <h3 className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-zinc-950 dark:text-white truncate">
                                {app.name}
                              </h3>
                              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
                                {app.tagline}
                              </p>
                            </div>
                          </div>

                          <ShareButton
                            title={app.name}
                            text={`${app.name} — ${app.tagline}`}
                            path={`/apps/${app.slug}`}
                            variant="compact"
                            className="shrink-0"
                          />
                        </div>

                        <p className="mt-4 sm:mt-5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                          {app.shortDescription}
                        </p>

                        {/* Key Features */}
                        <div className="mt-4 sm:mt-5 flex flex-wrap gap-1.5">
                          {app.features.slice(0, 4).map((feature) => (
                            <span
                              key={feature}
                              className="rounded-lg border border-black/8 dark:border-white/8 bg-zinc-50 dark:bg-zinc-950/70 px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-300"
                            >
                              {feature}
                            </span>
                          ))}
                          {app.features.length > 4 && (
                            <span className="rounded-lg px-2 py-1 text-[11px] text-zinc-500">
                              +{app.features.length - 4} more
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Card Footer Metadata & Actions */}
                      <div className="relative z-10 mt-6 pt-4 sm:pt-5 border-t border-black/8 dark:border-white/8">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400">
                          <span>
                            Version <strong className="text-zinc-800 dark:text-zinc-200">v{app.version}</strong>
                          </span>
                          <span>
                            Size <strong className="text-zinc-800 dark:text-zinc-200">{formatBytes(app.fileSizeBytes)}</strong>
                          </span>
                          <span>{app.minAndroid}+</span>
                        </div>

                        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 sm:gap-3">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => onSelectDownload(app)}
                            className={cn(
                              "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all",
                              app.theme.buttonClass
                            )}
                          >
                            <ArrowDownToLine className="h-4 w-4" />
                            <span>Download APK</span>
                          </motion.button>
                          <Link
                            href={`/apps/${app.slug}`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/10 dark:border-white/12 bg-zinc-50 dark:bg-zinc-950/80 px-4 py-2.5 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                          >
                            <span>View Details</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      )}

      {/* Live Websites Showcase */}
      {typeFilter !== "mobile" && (
        <section id="websites" className="mx-auto max-w-6xl px-4 sm:px-6 scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="max-w-2xl"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-500">
              Live Websites
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Ideas Turned Into Live Experiences.
            </h2>
            <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              Explore the websites I have designed, developed, and brought to
              life on the internet.
            </p>
          </motion.div>

          {filteredWebsites.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-black/15 dark:border-white/15 p-10 text-center">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No websites match your current search or category filter.
              </p>
            </div>
          ) : (
            <div className="mt-8 sm:mt-10 space-y-6 sm:space-y-8">
              {filteredWebsites.map((site, idx) => (
                <motion.div
                  key={site.slug}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                >
                  <SpotlightCard
                    spotlightColor={`${site.theme.accentHex}24`}
                    className="group relative overflow-hidden rounded-3xl border border-black/10 dark:border-white/10 bg-white/85 dark:bg-zinc-900/65 p-4 sm:p-8 backdrop-blur-xl shadow-xl"
                  >
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute -top-28 -left-28 h-72 w-72 rounded-full bg-gradient-to-br opacity-15 blur-3xl",
                        site.theme.glowClass
                      )}
                    />

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                      {/* Browser Mockup */}
                      <div
                        className={cn(
                          "lg:col-span-7",
                          idx % 2 === 1 ? "lg:order-2" : ""
                        )}
                      >
                        <BrowserMockup website={site} />
                      </div>

                      {/* Website Content */}
                      <div
                        className={cn(
                          "lg:col-span-5 flex flex-col justify-between",
                          idx % 2 === 1 ? "lg:order-1" : ""
                        )}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={cn(
                                "inline-flex max-w-full truncate items-center rounded-full border px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-semibold",
                                site.theme.badgeClass
                              )}
                            >
                              Website {site.order} · {site.category}
                            </span>
                            <ShareButton
                              title={site.name}
                              text={`${site.name} — ${site.tagline} (${site.url})`}
                              variant="compact"
                            />
                          </div>

                          <div className="mt-4 flex items-center gap-3.5">
                            <div className="relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-xl border border-black/10 dark:border-white/15 bg-zinc-950 p-1.5 shadow-sm">
                              <Image
                                src={site.logo}
                                alt={`${site.name} logo`}
                                fill
                                className="object-contain p-1.5"
                              />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white truncate">
                                {site.name}
                              </h3>
                              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
                                {site.tagline}
                              </p>
                            </div>
                          </div>

                          <p className="mt-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                            {site.detailedDescription}
                          </p>

                          <ul className="mt-4 sm:mt-5 space-y-2">
                            {site.features.map((feat) => (
                              <li
                                key={feat}
                                className="flex items-start gap-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300"
                              >
                                <Check
                                  className="h-4 w-4 mt-0.5 shrink-0"
                                  style={{ color: site.theme.accentHex }}
                                />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>

                          {site.disclaimer && (
                            <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/8 p-3 text-xs text-red-900 dark:text-red-200">
                              <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0 text-red-500" />
                              <span>{site.disclaimer}</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-6 pt-4 sm:pt-5 border-t border-black/8 dark:border-white/8 flex flex-wrap items-center gap-3">
                          <motion.a
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            href={site.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              "inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all",
                              site.theme.buttonClass
                            )}
                          >
                            <span>Visit Live Website</span>
                            <ExternalLink className="h-4 w-4" />
                          </motion.a>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
