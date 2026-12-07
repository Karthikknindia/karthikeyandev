"use client";

import Link from "next/link";
import { developerConfig, websites } from "@/data/portfolio";
import { useMobileApps } from "@/components/app-catalog-provider";
import { AnalyticsPreferencesButton } from "@/components/analytics-tracker";

export function Footer() {
  const mobileApps = useMobileApps();
  return (
    <footer className="border-t border-black/8 dark:border-white/8 bg-white/50 dark:bg-zinc-950/60 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="brand-mark flex h-8 w-8 items-center justify-center rounded-lg">k.</span>
              <span className="text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                {developerConfig.brandName}
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Independent software developer & digital product creator building
              thoughtful Android apps and modern web experiences.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-950 dark:text-white">
              Mobile Applications
            </h3>
            <ul className="mt-3 space-y-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              {mobileApps.map((app) => (
                <li key={app.slug}>
                  <Link
                    href={`/apps/${app.slug}`}
                    className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    {app.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-950 dark:text-white">
              Live Websites
            </h3>
            <ul className="mt-3 space-y-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              {websites.map((site) => (
                <li key={site.slug}>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    {site.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-wordmark" aria-hidden="true">karthikeyan.</div>
        <div className="mt-8 pt-6 border-t border-black/8 dark:border-white/8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <p>
            © {new Date().getFullYear()} {developerConfig.name}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4"><Link href="/privacy" className="hover:text-violet-500">Privacy</Link><AnalyticsPreferencesButton /><Link href="/admin" className="hover:text-violet-500">Studio admin</Link></div>
        </div>
      </div>
    </footer>
  );
}
