"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { analyticsConsent, setAnalyticsConsent, subscribeConsent, trackEvent } from "@/lib/analytics-client";

export function AnalyticsTracker() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeConsent, analyticsConsent, () => "unknown");
  const lastPage = useRef("");

  useEffect(() => {
    if (consent !== "allowed" || pathname.startsWith("/admin")) { lastPage.current = ""; return; }
    if (lastPage.current !== pathname) { lastPage.current = pathname; void trackEvent("page_view"); }
    let activeStart = document.visibilityState === "visible" && document.hasFocus() ? Date.now() : 0;
    let maxScroll = 0;
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      maxScroll = Math.max(maxScroll, height > 0 ? Math.round(window.scrollY / height * 100) : 100);
    };
    const flush = () => {
      if (!activeStart) return;
      const seconds = Math.min(60, Math.floor((Date.now() - activeStart) / 1000));
      activeStart = Date.now();
      if (seconds > 0) void trackEvent("engagement", { activeSeconds: seconds, scrollDepth: maxScroll });
    };
    const onActivity = () => {
      if (document.visibilityState === "visible" && document.hasFocus()) { if (!activeStart) activeStart = Date.now(); }
      else { flush(); activeStart = 0; }
    };
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || anchor.origin === window.location.origin) return;
      void trackEvent("outbound_click", { destination: anchor.href });
    };
    onScroll();
    const timer = window.setInterval(flush, 30000);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("focus", onActivity);
    window.addEventListener("blur", onActivity);
    document.addEventListener("visibilitychange", onActivity);
    document.addEventListener("click", onClick);
    window.addEventListener("pagehide", flush);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("focus", onActivity);
      window.removeEventListener("blur", onActivity);
      document.removeEventListener("visibilitychange", onActivity);
      document.removeEventListener("click", onClick);
      window.removeEventListener("pagehide", flush);
    };
  }, [consent, pathname]);

  if (pathname.startsWith("/admin") || consent !== "unknown") return null;
  return (
    <aside aria-label="Analytics preferences" className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-40 rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 shadow-2xl">
      <div className="flex items-center gap-2 text-sm font-semibold"><BarChart3 size={16} className="text-violet-500" /> Help improve these experiences</div>
      <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">Allow analytics to measure visits and download clicks, including your IP address, approximate location, and device information. <Link href="/privacy" className="underline underline-offset-2">Privacy details</Link></p>
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={() => setAnalyticsConsent("allowed")} className="studio-button !px-4 !py-2">Allow analytics</button>
        <button type="button" onClick={() => setAnalyticsConsent("denied")} className="rounded-lg border border-black/10 dark:border-white/15 px-4 py-2 text-xs font-medium">No thanks</button>
      </div>
    </aside>
  );
}

export function AnalyticsPreferencesButton() {
  return <button type="button" onClick={() => setAnalyticsConsent("unknown")} className="hover:text-violet-500 transition-colors">Analytics preferences</button>;
}
