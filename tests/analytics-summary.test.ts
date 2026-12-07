import { strict as assert } from "node:assert";
import { test } from "node:test";
import { csvCell, summarizeAnalytics } from "../lib/analytics-summary.ts";
import type { AnalyticsEvent } from "../lib/analytics-types";

const now = Date.parse("2026-12-07T12:00:00Z");
const event = (overrides: Partial<AnalyticsEvent> = {}): AnalyticsEvent => ({ id: "event", timestamp: "2026-12-07T11:59:00Z", type: "page_view", visitorId: "visitor-1", sessionId: "session-1", path: "/", appSlug: null, destination: null, referrer: "example.com", campaign: "", ip: "192.0.2.1", country: "India", countryCode: "IN", region: "Tamil Nadu", city: "Chennai", device: "Mobile", browser: "Chrome", os: "Android", screen: "390x844", language: "en-IN", timezone: "Asia/Kolkata", activeSeconds: 0, scrollDepth: 0, ...overrides });

test("separates visitors, sessions, views, click counts, and unique conversion", () => {
  const data = [event(), event({ id: "2", path: "/apps/walletbook" }), event({ id: "3", type: "download_click", appSlug: "walletbook" }), event({ id: "4", type: "download_click", appSlug: "walletbook" }), event({ id: "5", visitorId: "visitor-2", sessionId: "session-2" }), event({ id: "6", sessionId: "session-3" }), event({ id: "7", type: "engagement", activeSeconds: 30, scrollDepth: 80 })];
  const summary = summarizeAnalytics(data, 7, now);
  assert.equal(summary.uniqueVisitors, 2);
  assert.equal(summary.sessions, 3);
  assert.equal(summary.pageViews, 4);
  assert.equal(summary.downloadClicks, 2);
  assert.equal(summary.conversion, 50);
  assert.equal(summary.avgEngagement, 10);
  assert.equal(summary.downloads[0].visitors.size, 1);
  assert.equal(summary.daily.length, 7);
  assert.equal(summary.daily.at(-1)?.downloads, 2);
  assert.equal(summary.liveVisitors, 2);
});

test("attributes traffic to the first event per session regardless of input order", () => {
  const summary = summarizeAnalytics([event({ timestamp: "2026-12-07T11:59:00Z", referrer: "Direct / internal" }), event({ timestamp: "2026-12-07T11:50:00Z", referrer: "google.com" })], 1, now);
  assert.deepEqual(summary.referrers, [{ name: "google.com", count: 1 }]);
});

test("handles an empty dataset without fake traffic or invalid percentages", () => {
  const summary = summarizeAnalytics([], 30, now);
  assert.equal(summary.uniqueVisitors, 0);
  assert.equal(summary.conversion, 0);
  assert.equal(summary.avgEngagement, 0);
  assert.equal(summary.daily.length, 30);
  assert.ok(summary.daily.every(day => day.views === 0));
});

test("CSV escaping prevents formulas from visitor-controlled fields", () => {
  assert.equal(csvCell('a,"b"'), '"a,""b"""');
  assert.equal(csvCell("=HYPERLINK(\"bad\")"), '"\'=HYPERLINK(""bad"")"');
  assert.equal(csvCell(" +SUM(1,2)"), '"\' +SUM(1,2)"');
});
