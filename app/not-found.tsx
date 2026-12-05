import Link from "next/link";
import { ArrowLeft, Compass, Smartphone } from "lucide-react";
import { mobileApps } from "@/data/portfolio";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[82vh] items-center justify-center px-4 pt-28 pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <div className="relative z-10 mx-auto max-w-lg rounded-3xl border border-black/10 dark:border-white/12 bg-white/85 dark:bg-zinc-900/75 p-8 sm:p-10 text-center backdrop-blur-xl shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-5 text-xs font-mono font-semibold uppercase tracking-[0.2em] text-violet-500">
          Error 404
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          The page or product link you requested doesn&apos;t exist. Head back
          to the studio showcase or jump directly to one of my Android apps.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {mobileApps.map((app) => (
            <Link
              key={app.slug}
              href={`/apps/${app.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 dark:border-white/10 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-violet-500/40 transition-colors"
            >
              <Smartphone className="h-3 w-3 text-violet-500" />
              {app.name}
            </Link>
          ))}
        </div>

        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-zinc-950 dark:bg-white px-6 py-3 text-sm font-semibold text-white dark:text-zinc-950 hover:opacity-90 transition-opacity"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Portfolio</span>
        </Link>
      </div>
    </main>
  );
}
