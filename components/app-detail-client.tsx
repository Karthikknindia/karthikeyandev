"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  FileCheck2,
  HelpCircle,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";
import { type MobileAppProject } from "@/data/portfolio";
import { useMobileApps } from "@/components/app-catalog-provider";
import { cn, formatBytes } from "@/lib/utils";
import { PhoneMockup } from "@/components/device-mockups";
import { ShareButton } from "@/components/share-button";
import { ApkDownloadModal } from "@/components/apk-download-modal";
import { AppReleaseBanner } from "@/components/app-release-notice";

export function AppDetailClient({ app }: { app: MobileAppProject }) {
  const mobileApps = useMobileApps();
  const [modalOpen, setModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedSha, setCopiedSha] = useState(false);

  const relatedApps = mobileApps.filter((item) => item.slug !== app.slug);

  const copySha = async () => {
    try {
      await navigator.clipboard.writeText(app.sha256);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 2000);
    } catch {
      // Ignore clipboard failure.
    }
  };

  return (
    <>
      <main className="relative overflow-hidden pt-28 sm:pt-36 pb-24">
        {/* Ambient Accent Glow */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[440px] w-[760px] rounded-full bg-gradient-to-br opacity-20 blur-[120px]",
            app.theme.glowClass
          )}
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 space-y-16">
          {/* Breadcrumb */}
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/#mobile-apps"
              className="inline-flex items-center gap-2 rounded-xl border border-black/10 dark:border-white/12 bg-white/75 dark:bg-zinc-900/70 px-3.5 py-2 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Mobile Apps</span>
            </Link>

            <ShareButton
              title={`${app.name} — Android App`}
              text={`${app.name}: ${app.tagline}`}
              path={`/apps/${app.slug}`}
            />
          </div>

          {/* App Store Product Hero */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
                    app.theme.badgeClass
                  )}
                >
                  {app.category}
                </span>
                {app.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-3 py-1 text-xs font-semibold text-white">
                    <Sparkles className="h-3 w-3" />
                    Featured App
                  </span>
                )}
              </div>

              <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                <motion.div
                  whileHover={{ scale: 1.04, rotate: 1 }}
                  className="relative h-20 w-20 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-3xl border border-black/10 dark:border-white/15 bg-white shadow-2xl"
                >
                  <Image
                    src={app.icon}
                    alt={`${app.name} icon`}
                    fill
                    priority
                    className="object-cover"
                  />
                </motion.div>
                <div>
                  <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white">
                    {app.name}
                  </h1>
                  <p className="mt-1.5 sm:mt-2 text-sm sm:text-lg font-medium text-zinc-600 dark:text-zinc-300">
                    {app.tagline}
                  </p>
                </div>
              </div>

              <p className="mt-5 sm:mt-6 text-sm sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {app.detailedDescription}
              </p>

              {/* Primary Download + Specs Strip */}
              <AppReleaseBanner app={app} onDownload={() => setModalOpen(true)} />
              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setModalOpen(true)}
                  className={cn(
                    "inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl px-6 sm:px-7 py-3.5 sm:py-4 text-sm sm:text-base font-semibold transition-all",
                    app.theme.buttonClass
                  )}
                >
                  <ArrowDownToLine className="h-5 w-5" />
                  <span>
                    Download APK ({formatBytes(app.fileSizeBytes)})
                  </span>
                </motion.button>

                <a
                  href="#install-guide"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-black/10 dark:border-white/12 bg-white/80 dark:bg-white/5 px-5 py-3.5 sm:py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  <span>Install & Verify</span>
                </a>
              </div>

              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-black/8 dark:border-white/10 bg-white/80 dark:bg-zinc-900/65 p-3.5">
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Version
                  </div>
                  <div className="mt-1 text-sm font-bold text-zinc-950 dark:text-white">
                    v{app.version} (Build {app.versionCode})
                  </div>
                </div>
                <div className="rounded-2xl border border-black/8 dark:border-white/10 bg-white/80 dark:bg-zinc-900/65 p-3.5">
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    APK File Size
                  </div>
                  <div className="mt-1 text-sm font-bold text-zinc-950 dark:text-white">
                    {formatBytes(app.fileSizeBytes)}
                  </div>
                </div>
                <div className="rounded-2xl border border-black/8 dark:border-white/10 bg-white/80 dark:bg-zinc-900/65 p-3.5">
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Min Android
                  </div>
                  <div className="mt-1 text-sm font-bold text-zinc-950 dark:text-white">
                    {app.minAndroid}
                  </div>
                </div>
                <div className="rounded-2xl border border-black/8 dark:border-white/10 bg-white/80 dark:bg-zinc-900/65 p-3.5">
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Package Name
                  </div>
                  <div
                    className="mt-1 truncate text-xs font-mono font-semibold text-zinc-900 dark:text-zinc-200"
                    title={app.packageName}
                  >
                    {app.packageName}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Phone Device Mockup */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <PhoneMockup app={app} />
            </motion.div>
          </section>

          {/* Screenshot Gallery (shown when screenshots exist) */}
          {app.screenshots.length > 0 && (
            <section className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-zinc-900/60 p-6 sm:p-8">
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Screenshot Gallery
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {app.screenshots.map((shot) => (
                  <figure
                    key={shot.src}
                    className="overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-zinc-950"
                  >
                    <div className="relative aspect-[9/16]">
                      <Image
                        src={shot.src}
                        alt={shot.alt}
                        fill
                        loading="lazy"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="p-3 text-xs text-zinc-300">
                      {shot.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Key Features Showcase */}
          <section className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-zinc-900/60 p-6 sm:p-8 backdrop-blur-xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-500">
              Capabilities
            </span>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Key Features
            </h2>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {app.features.map((feature, idx) => (
                <div
                  key={feature}
                  className="flex items-start gap-3 rounded-2xl border border-black/8 dark:border-white/8 bg-zinc-50/90 dark:bg-zinc-950/75 p-4"
                >
                  <span
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                    style={{ backgroundColor: app.theme.accentHex }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="text-[10px] font-mono text-zinc-400">
                      0{idx + 1}
                    </div>
                    <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                      {feature}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Compatibility, Permissions & Installation Guide */}
          <section
            id="install-guide"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 scroll-mt-24"
          >
            {/* Android Compatibility & Permissions */}
            <div className="lg:col-span-6 rounded-3xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-zinc-900/60 p-6 sm:p-8 backdrop-blur-xl">
              <div className="flex items-center gap-2.5">
                <Lock className="h-5 w-5 text-cyan-500" />
                <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  Compatibility & Permissions
                </h2>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                Inspect the verified Android manifest requirements extracted
                directly from the compiled APK.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-black/8 dark:border-white/8 bg-zinc-50 dark:bg-zinc-950 p-3">
                  <span className="text-zinc-500">Minimum Android</span>
                  <p className="mt-0.5 font-semibold text-zinc-950 dark:text-white">
                    {app.minAndroid}
                  </p>
                </div>
                <div className="rounded-xl border border-black/8 dark:border-white/8 bg-zinc-50 dark:bg-zinc-950 p-3">
                  <span className="text-zinc-500">Target SDK</span>
                  <p className="mt-0.5 font-semibold text-zinc-950 dark:text-white">
                    {app.targetAndroid}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                {app.permissions.map((perm) => (
                  <div
                    key={perm.name}
                    className="rounded-2xl border border-black/8 dark:border-white/8 bg-zinc-50/90 dark:bg-zinc-950/75 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                        {perm.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      {perm.reason}
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] text-zinc-400">
                      {perm.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Installation & Checksum */}
            <div className="lg:col-span-6 rounded-3xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-zinc-900/60 p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <Smartphone className="h-5 w-5 text-violet-500" />
                  <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                    APK Installation Guide
                  </h2>
                </div>
                <p className="mt-2 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                  APK files are built specifically for Android devices.
                </p>

                <ol className="mt-5 space-y-3 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 list-decimal pl-5">
                  <li>
                    Tap <strong>Download APK</strong> above to save{" "}
                    <code className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5 text-xs">
                      {app.apkFileName}
                    </code>
                    .
                  </li>
                  <li>
                    Open the file on your Android device from Notifications or
                    the <strong>Files</strong> app.
                  </li>
                  <li>
                    When prompted, open <strong>Settings</strong> and enable{" "}
                    <strong>Allow from this source</strong> for your trusted
                    browser or file manager.
                  </li>
                  <li>
                    Complete the Android package installer prompt and launch{" "}
                    <strong>{app.name}</strong>.
                  </li>
                </ol>

                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/8 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-500" />
                  <p>
                    Install APK files only when you trust the developer. After
                    installing, disable{" "}
                    <em>&ldquo;Install unknown apps&rdquo;</em> permissions in
                    Android Settings as good security hygiene.
                  </p>
                </div>
              </div>

              {/* SHA-256 Block */}
              <div className="mt-6 rounded-2xl border border-black/8 dark:border-white/10 bg-zinc-50 dark:bg-zinc-950 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    <FileCheck2 className="h-4 w-4 text-emerald-500" />
                    SHA-256 Checksum
                  </span>
                  <button
                    type="button"
                    onClick={copySha}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  >
                    {copiedSha ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2 break-all font-mono text-[11px] text-zinc-500 dark:text-zinc-400 select-all">
                  {app.sha256}
                </p>
              </div>
            </div>
          </section>

          {/* FAQs */}
          <section className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-zinc-900/60 p-6 sm:p-8 backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="h-5 w-5 text-violet-500" />
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="mt-6 space-y-3">
              {app.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.question}
                    className="rounded-2xl border border-black/8 dark:border-white/10 bg-zinc-50/80 dark:bg-zinc-950/75 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 p-4 text-left text-sm sm:text-base font-semibold text-zinc-950 dark:text-white"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-zinc-500 transition-transform",
                          isOpen && "rotate-180"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Related Applications */}
          <section>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                More Mobile Applications
              </h2>
              <Link
                href="/#mobile-apps"
                className="text-sm font-semibold text-violet-500 hover:underline"
              >
                View all →
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedApps.map((item) => (
                <Link
                  key={item.slug}
                  href={`/apps/${item.slug}`}
                  className="group rounded-2xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-zinc-900/65 p-5 hover:border-violet-500/40 transition-all hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-black/10 dark:border-white/15 bg-white">
                      <Image
                        src={item.icon}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-zinc-950 dark:text-white group-hover:text-violet-500 transition-colors">
                        {item.name}
                      </h3>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        v{item.version} · {formatBytes(item.fileSizeBytes)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-300 line-clamp-2">
                    {item.shortDescription}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet-500">
                    Explore app <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <ApkDownloadModal
        app={modalOpen ? app : null}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
