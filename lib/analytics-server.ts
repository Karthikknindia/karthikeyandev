import { getContext } from "@netlify/functions";
import { isIP } from "node:net";
import { cookies } from "next/headers";
import { websites } from "../data/portfolio";
import { getCatalogApp } from "./app-catalog";
import { ADMIN_COOKIE, TRACKING_COOKIE, verifyToken } from "./admin-auth";
import { getRecord, listRecordKeys, putRecord, REPORT_LIMIT, usesNetlifyStorage } from "./analytics-storage";
import type { AnalyticsEvent, AnalyticsEventType, AnalyticsReport } from "./analytics-types";

export function requestIdentity(request: Request) {
  try {
    const context = getContext();
    return { ip: isIP(context.ip) ? context.ip : "Unknown", country: context.geo?.country?.name || "Unknown", countryCode: context.geo?.country?.code || "", city: context.geo?.city || "Unknown", region: context.geo?.subdivision?.name || "" };
  } catch {
    const netlifyIP = process.env.NETLIFY === "true" ? request.headers.get("x-nf-client-connection-ip") : null;
    return { ip: netlifyIP && isIP(netlifyIP) ? netlifyIP : "Unavailable", country: "Unknown", countryCode: "", city: "Unknown", region: "" };
  }
}

export function deviceInfo(ua: string) {
  return {
    device: /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? "Tablet" : /Mobile|iPhone|Android/i.test(ua) ? "Mobile" : "Desktop",
    browser: /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Other",
    os: /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Other",
  };
}

export function isBot(request: Request) { return /bot|crawler|spider|headless|preview|facebookexternalhit/i.test(request.headers.get("user-agent") || ""); }
export function privacySignal(request: Request) { return request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1"; }

const text = (value: unknown, max = 100) => typeof value === "string" ? value.replace(/[\x00-\x1f\x7f]/g, "").slice(0, max) : "";
const uuid = (value: unknown): value is string => typeof value === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value);
const validPath = async (value: string) => value === "/" || value === "/privacy" || (value.startsWith("/apps/") && Boolean(await getCatalogApp(value.slice(6))));
const hostname = (value: unknown) => { try { const url = new URL(text(value, 500)); return ["https:", "http:"].includes(url.protocol) ? url.hostname : ""; } catch { return ""; } };

export async function recordEvent(request: Request, body: Record<string, unknown>) {
  const jar = await cookies();
  if (await verifyToken(jar.get(ADMIN_COOKIE)?.value, "admin") || privacySignal(request) || isBot(request)) return false;
  const session = await verifyToken(jar.get(TRACKING_COOKIE)?.value, "analytics");
  if (!session || !uuid(session.sub) || !uuid(session.visitorId)) return false;
  const eventPath = text(body.path, 180);
  const type = body.type as AnalyticsEventType;
  if (!uuid(body.id) || !["page_view", "download_click", "outbound_click", "engagement"].includes(type) || !await validPath(eventPath)) throw new Error("Invalid event");
  const appSlug = text(body.appSlug);
  if (type === "download_click" && !await getCatalogApp(appSlug)) throw new Error("Invalid application");
  const destination = hostname(body.destination);
  if (type === "outbound_click" && ![...websites.map(site => new URL(site.url).hostname), "karthikeyanresume.netlify.app"].includes(destination)) return false;
  const referrer = hostname(body.referrer);
  const timestamp = new Date().toISOString();
  const event: AnalyticsEvent = {
    id: body.id, timestamp, type, visitorId: session.visitorId, sessionId: session.sub, path: eventPath,
    appSlug: type === "download_click" ? appSlug : null,
    destination: type === "outbound_click" ? destination : null,
    referrer: referrer && referrer !== new URL(request.url).hostname ? referrer : "Direct / internal",
    campaign: text(body.campaign, 80),
    ...requestIdentity(request), ...deviceInfo(request.headers.get("user-agent") || ""),
    screen: /^\d{2,5}x\d{2,5}$/.test(text(body.screen)) ? text(body.screen) : "Unknown",
    language: text(body.language, 35), timezone: text(body.timezone, 60),
    activeSeconds: type === "engagement" ? Math.min(60, Math.max(0, Number(body.activeSeconds) || 0)) : 0,
    scrollDepth: Math.min(100, Math.max(0, Math.round(Number(body.scrollDepth) || 0))),
  };
  // Duplicate beacons reuse the event ID, so a retry cannot inflate counters.
  return putRecord(`events/${timestamp.slice(0, 10)}/${session.sub}_${body.id}`, event, true);
}

export async function getReport(days: number): Promise<AnalyticsReport> {
  const keys: string[] = [];
  let truncated = false;
  for (let i = 0; i < days; i++) {
    const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const dayKeys = await listRecordKeys(`events/${day}/`);
    if (keys.length + dayKeys.length > REPORT_LIMIT) { truncated = true; keys.push(...dayKeys.slice(0, REPORT_LIMIT - keys.length)); break; }
    keys.push(...dayKeys);
  }
  const events: AnalyticsEvent[] = [];
  for (let i = 0; i < keys.length; i += 25) {
    const batch = await Promise.all(keys.slice(i, i + 25).map(key => getRecord<AnalyticsEvent>(key)));
    for (const event of batch) if (event) events.push(event);
  }
  events.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return { events, days, generatedAt: new Date().toISOString(), truncated, storage: usesNetlifyStorage() ? "Netlify Blobs" : "Local development" };
}
