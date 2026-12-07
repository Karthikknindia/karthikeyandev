"use client";

import type { AnalyticsEventType } from "./analytics-types";

const CONSENT_KEY = "studio-analytics-consent-v1";
export type AnalyticsConsent = "allowed" | "denied" | "unknown";
let sessionReadyAt = 0;
let sessionPromise: Promise<boolean> | null = null;

export function analyticsConsent(): AnalyticsConsent {
  if (typeof window === "undefined") return "unknown";
  if (navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return "denied";
  try { const value = localStorage.getItem(CONSENT_KEY); return value === "allowed" || value === "denied" ? value : "unknown"; }
  catch { return "denied"; }
}

export function subscribeConsent(callback: () => void) {
  window.addEventListener("studio-consent", callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener("studio-consent", callback); window.removeEventListener("storage", callback); };
}

export function setAnalyticsConsent(value: AnalyticsConsent) {
  try { if (value === "unknown") localStorage.removeItem(CONSENT_KEY); else localStorage.setItem(CONSENT_KEY, value); }
  catch { return; }
  sessionReadyAt = 0;
  window.dispatchEvent(new Event("studio-consent"));
  if (value !== "allowed") void fetch("/api/analytics/session", { method: "DELETE", keepalive: true }).catch(() => {});
}

async function ensureSession() {
  if (analyticsConsent() !== "allowed") return false;
  if (Date.now() - sessionReadyAt < 5 * 60 * 1000) return true;
  if (!sessionPromise) {
    sessionPromise = fetch("/api/analytics/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ consent: true }), keepalive: true })
      .then(async response => response.ok && (await response.json()).tracking === true)
      .then(ready => { if (ready) sessionReadyAt = Date.now(); return ready; })
      .catch(() => false).finally(() => { sessionPromise = null; });
  }
  return sessionPromise;
}

export async function trackEvent(type: AnalyticsEventType, details: Record<string, string | number> = {}) {
  try {
    if (analyticsConsent() !== "allowed" || window.location.pathname.startsWith("/admin")) return;
    if (!await ensureSession() || analyticsConsent() !== "allowed") return;
    const params = new URLSearchParams(window.location.search);
    const payload = {
      id: crypto.randomUUID(), type, path: window.location.pathname,
      referrer: document.referrer,
      campaign: [params.get("utm_source"), params.get("utm_medium"), params.get("utm_campaign")].filter(Boolean).join(" / ").slice(0, 80),
      screen: `${window.innerWidth}x${window.innerHeight}`,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...details,
    };
    await fetch("/api/analytics/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true });
  } catch { /* Analytics must never interrupt navigation or downloads. */ }
}
