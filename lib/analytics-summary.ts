import type { AnalyticsEvent } from "./analytics-types";

export function summarizeAnalytics(events: AnalyticsEvent[], days: number, now = Date.now()) {
  const visitors = new Map<string, { id: string; latest: AnalyticsEvent; pageViews: number; downloads: number; sessions: Set<string> }>();
  const sessions = new Map<string, AnalyticsEvent>();
  const pages = new Map<string, { name: string; views: number; visitors: Set<string>; downloads: number; scrollDepth: number }>();
  const downloads = new Map<string, { slug: string; clicks: number; visitors: Set<string>; last: string }>();
  const daysMap = new Map<string, { date: string; views: number; downloads: number; visitors: Set<string> }>();
  for (let i = days - 1; i >= 0; i--) { const date = new Date(now - i * 86400000).toISOString().slice(0, 10); daysMap.set(date, { date, views: 0, downloads: 0, visitors: new Set() }); }
  let pageViews = 0;
  let downloadClicks = 0;
  let outboundClicks = 0;
  let activeSeconds = 0;
  const downloaders = new Set<string>();
  const live = new Set<string>();
  for (const event of events) {
    let visitor = visitors.get(event.visitorId);
    if (!visitor) { visitor = { id: event.visitorId, latest: event, pageViews: 0, downloads: 0, sessions: new Set() }; visitors.set(event.visitorId, visitor); }
    if (event.timestamp > visitor.latest.timestamp) visitor.latest = event;
    visitor.sessions.add(event.sessionId);
    const first = sessions.get(event.sessionId);
    if (!first || event.timestamp < first.timestamp) sessions.set(event.sessionId, event);
    if (now - new Date(event.timestamp).getTime() < 300000) live.add(event.visitorId);
    const day = daysMap.get(event.timestamp.slice(0, 10));
    day?.visitors.add(event.visitorId);
    if (!pages.has(event.path)) pages.set(event.path, { name: event.path, views: 0, visitors: new Set(), downloads: 0, scrollDepth: 0 });
    const page = pages.get(event.path)!;
    page.visitors.add(event.visitorId);
    page.scrollDepth = Math.max(page.scrollDepth, event.scrollDepth);
    if (event.type === "page_view") { pageViews++; visitor.pageViews++; page.views++; if (day) day.views++; }
    if (event.type === "download_click") {
      downloadClicks++; visitor.downloads++; page.downloads++; downloaders.add(event.visitorId); if (day) day.downloads++;
      const slug = event.appSlug!;
      const app = downloads.get(slug) || { slug, clicks: 0, visitors: new Set<string>(), last: event.timestamp };
      app.clicks++; app.visitors.add(event.visitorId); if (event.timestamp > app.last) app.last = event.timestamp; downloads.set(slug, app);
    }
    if (event.type === "outbound_click") outboundClicks++;
    activeSeconds += event.activeSeconds;
  }
  const breakdown = (key: "country" | "device" | "browser" | "os" | "referrer" | "campaign") => {
    const counts = new Map<string, number>();
    for (const first of sessions.values()) { const value = first[key] || (key === "campaign" ? "No campaign" : "Unknown"); counts.set(value, (counts.get(value) || 0) + 1); }
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  };
  return {
    uniqueVisitors: visitors.size, sessions: sessions.size, pageViews, downloadClicks, outboundClicks,
    conversion: visitors.size ? downloaders.size / visitors.size * 100 : 0,
    avgEngagement: sessions.size ? Math.round(activeSeconds / sessions.size) : 0,
    liveVisitors: live.size,
    visitors: [...visitors.values()].sort((a, b) => b.latest.timestamp.localeCompare(a.latest.timestamp)),
    daily: [...daysMap.values()].map(day => ({ ...day, visitors: day.visitors.size })),
    pages: [...pages.values()].sort((a, b) => b.views - a.views),
    downloads: [...downloads.values()].sort((a, b) => b.clicks - a.clicks),
    countries: breakdown("country"), devices: breakdown("device"), browsers: breakdown("browser"), operatingSystems: breakdown("os"), referrers: breakdown("referrer"), campaigns: breakdown("campaign"),
  };
}

export function csvCell(value: unknown) {
  const raw = String(value ?? "");
  const safe = /^[\s]*[=+@-]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}
