"use client";

import { ArrowDownToLine, RefreshCw, Sparkles } from "lucide-react";
import type { MobileAppProject } from "@/data/portfolio";
import { recentRelease } from "@/lib/app-release-notice";
import { useCatalogTimestamp } from "./app-catalog-provider";
import { cn } from "@/lib/utils";

export function AppReleaseBadge({ app, className }: { app: MobileAppProject; className?: string }) {
  const release = recentRelease(app, useCatalogTimestamp());
  if (!release) return null;
  const Icon = release.kind === "update" ? RefreshCw : Sparkles;
  return <span className={cn("release-badge", className)}><Icon size={11} aria-hidden="true" />{release.kind === "update" ? "New version available" : "New app"}<span>v{app.version}</span></span>;
}

export function AppReleaseBanner({ app, onDownload }: { app: MobileAppProject; onDownload: () => void }) {
  const release = recentRelease(app, useCatalogTimestamp());
  if (!app.releaseInfo) return null;
  return <aside className="release-banner" aria-label={`${app.name} release update`}>
    <div className="release-banner-heading"><div>{release ? <AppReleaseBadge app={app} /> : <span className="release-badge"><RefreshCw size={11} /> Latest release</span>}<h2>Version {app.version} is ready to download.</h2><p>Published {app.releaseInfo.publishedAt.slice(0, 10)}{app.releaseInfo.previousVersion ? ` · Replaces v${app.releaseInfo.previousVersion}` : ""}</p></div><button type="button" onClick={onDownload}><ArrowDownToLine size={15} />Get v{app.version}</button></div>
    {app.releaseInfo.notes && <div className="release-notes"><strong>What’s new</strong><p>{app.releaseInfo.notes}</p></div>}
  </aside>;
}
