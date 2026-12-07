"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { MobileAppProject } from "@/data/portfolio";
import { formatBytes, getApkDownloadUrl } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics-client";

interface ApkDownloadModalProps {
  app: MobileAppProject | null;
  onClose: () => void;
}

export function ApkDownloadModal({ app, onClose }: ApkDownloadModalProps) {
  useEffect(() => {
    if (!app) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [app, onClose]);

  return (
    <AnimatePresence>
      {app && <ApkDownloadModalBody key={app.slug} app={app} onClose={onClose} />}
    </AnimatePresence>
  );
}

function ApkDownloadModalBody({
  app,
  onClose,
}: {
  app: MobileAppProject;
  onClose: () => void;
}) {
  const [downloadTriggered, setDownloadTriggered] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  const downloadUrl = getApkDownloadUrl(app.apkPath, app.externalDownloadUrl);

  const copySha = async () => {
    if (!app.sha256) return;
    try {
      await navigator.clipboard.writeText(app.sha256);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    } catch {
      // Ignore clipboard failure.
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2.5 sm:p-6 overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-md"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 20 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="relative z-10 w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-black/10 dark:border-white/12 bg-white dark:bg-zinc-950 p-4 sm:p-7 shadow-2xl my-auto max-h-[90vh] overflow-y-auto"
      >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-black/10 dark:border-white/15 bg-zinc-100 dark:bg-zinc-900 shadow-md">
                  <Image
                    src={app.icon}
                    alt={`${app.name} icon`}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${app.theme.badgeClass}`}
                  >
                    Android APK Release
                  </span>
                  <h2
                    id="apk-modal-title"
                    className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white"
                  >
                    {app.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                    v{app.version} · {formatBytes(app.fileSizeBytes)} ·{" "}
                    {app.minAndroid}+
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close download modal"
                className="rounded-xl p-2 text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Android Notice */}
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/8 p-3.5 text-xs sm:text-sm text-blue-900 dark:text-blue-200">
              <Smartphone className="h-4 w-4 mt-0.5 shrink-0 text-blue-500" />
              <p>
                <strong>Android devices only:</strong> APK installers are built
                for Android phones and tablets ({app.minAndroid} to{" "}
                {app.targetAndroid}). If you are browsing on desktop, transfer
                the downloaded file to your Android device to install.
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-2xl border border-black/8 dark:border-white/8 bg-zinc-50 dark:bg-zinc-900/70 p-3">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Version
                </div>
                <div className="mt-0.5 text-sm font-semibold text-zinc-950 dark:text-white">
                  v{app.version} ({app.versionCode})
                </div>
              </div>
              <div className="rounded-2xl border border-black/8 dark:border-white/8 bg-zinc-50 dark:bg-zinc-900/70 p-3">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  File Size
                </div>
                <div className="mt-0.5 text-sm font-semibold text-zinc-950 dark:text-white">
                  {formatBytes(app.fileSizeBytes)}
                </div>
              </div>
              <div className="rounded-2xl border border-black/8 dark:border-white/8 bg-zinc-50 dark:bg-zinc-900/70 p-3">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Compatibility
                </div>
                <div className="mt-0.5 text-sm font-semibold text-zinc-950 dark:text-white">
                  {app.minAndroid}
                </div>
              </div>
              <div className="rounded-2xl border border-black/8 dark:border-white/8 bg-zinc-50 dark:bg-zinc-900/70 p-3">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Package ID
                </div>
                <div
                  className="mt-0.5 text-xs font-mono font-medium text-zinc-900 dark:text-zinc-200 truncate"
                  title={app.packageName}
                >
                  {app.packageName}
                </div>
              </div>
            </div>

            {/* SHA-256 Checksum */}
            <div className="mt-3 rounded-2xl border border-black/8 dark:border-white/8 bg-zinc-50 dark:bg-zinc-900/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  <FileCheck2 className="h-3.5 w-3.5 text-emerald-500" />
                  SHA-256 Verification Checksum
                </span>
                <button
                  type="button"
                  onClick={copySha}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                  {copiedHash ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy Hash
                    </>
                  )}
                </button>
              </div>
              <p className="mt-1.5 break-all font-mono text-[11px] text-zinc-500 dark:text-zinc-400 select-all">
                {app.sha256}
              </p>
            </div>

            {/* Download Action / Confirmation */}
            <div className="mt-5">
              {downloadUrl ? (
                <div className="space-y-3">
                  <a
                    href={downloadUrl}
                    download={app.apkFileName}
                    onClick={() => {
                      setDownloadTriggered(true);
                      void trackEvent("download_click", { appSlug: app.slug });
                    }}
                    className={`flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm sm:text-base font-semibold transition-all active:scale-[0.99] ${app.theme.buttonClass}`}
                  >
                    <Download className="h-4 w-4" />
                    <span>
                      Download {app.apkFileName} ({formatBytes(app.fileSizeBytes)})
                    </span>
                  </a>

                  {downloadTriggered && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        Download started! Check your browser&apos;s Downloads
                        folder and follow the Android install steps below.
                      </span>
                    </motion.div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 px-6 py-3.5 text-sm font-medium text-zinc-500">
                  Coming Soon — APK build pending upload
                </div>
              )}
            </div>

            {/* Installation Instructions */}
            <div className="mt-6 border-t border-black/8 dark:border-white/8 pt-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-violet-500" />
                How to Install on Android
              </h3>
              <ol className="mt-3 space-y-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 list-decimal pl-5">
                <li>
                  Tap <strong>Download</strong> above to save{" "}
                  <code className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5 text-xs">
                    {app.apkFileName}
                  </code>{" "}
                  to your Android device.
                </li>
                <li>
                  Open the downloaded file from your notification shade or{" "}
                  <strong>Files</strong> app.
                </li>
                <li>
                  If prompted by Android, tap <strong>Settings</strong> and
                  enable <strong>Allow from this source</strong> for your
                  browser or file manager.
                </li>
                <li>
                  Confirm <strong>Install</strong> to finish setting up{" "}
                  {app.name}.
                </li>
              </ol>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/8 p-3 text-xs text-amber-900 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-500" />
                <p>
                  <strong>Security reminder:</strong> Only sideload APK files
                  when you trust the developer. Once installation completes, we
                  recommend turning off{" "}
                  <em>&ldquo;Install unknown apps&rdquo;</em> for your browser
                  in Android Settings.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
  );
}
